#!/usr/bin/env bash
# Copia os dados de um banco para outro já migrado (`npm run db:migrate`): troca de host
# ou de conta do Supabase, ou trazer os dados da produção para o dev. Passo a passo em
# docs/implantacao.md.
#
# Uso: scripts/transferir-dados.sh [--sem-usuarios] <url_origem> <url_destino>
#
# - public: as tabelas que existem nos dois bancos. As que só o destino tem (um módulo
#   ainda não aplicado na origem) ficam como estão. As copiadas são esvaziadas antes,
#   porque a origem é a fonte da verdade (inclusive dos cadastros da 0003_dados_iniciais).
# - auth: users e identities (o login). Sessões não vão: cada um entra de novo.
# - --sem-usuarios: copia só os cadastros (clientes, documentos...). auth e profiles do
#   destino ficam como estão, e cada um entra com o usuário que já tinha nele.
# - Tudo numa transação: se algo falhar, o destino continua como estava.
set -euo pipefail
export LC_ALL=C

SEM_USUARIOS=false
if [ "${1:-}" = "--sem-usuarios" ]; then
  SEM_USUARIOS=true
  shift
fi
if [ $# -ne 2 ]; then
  echo "Uso: $0 [--sem-usuarios] <url_origem> <url_destino>" >&2
  exit 1
fi

ORIGEM="$1"
DESTINO="$2"

tabelas_public() {
  psql "$1" -Atc "select format('%I.%I', schemaname, tablename) from pg_tables
                  where schemaname = 'public'" | sort
}

TABELAS=$(comm -12 <(tabelas_public "$ORIGEM") <(tabelas_public "$DESTINO"))
if $SEM_USUARIOS; then
  TABELAS=$(grep -vx 'public.profiles' <<<"$TABELAS")
fi
CONFERIDAS=$(paste -sd, - <<<"$TABELAS")
$SEM_USUARIOS || CONFERIDAS+=",auth.users"

# Uma conexão por banco: tabela|linhas, em ordem.
contagens() {
  psql "$1" -Atc "select t || '|' || (xpath('/row/c/text()', query_to_xml(
                           format('select count(*) as c from %s', t), false, true, '')))[1]::text
                  from unnest(string_to_array('$CONFERIDAS', ',')) t
                  order by 1"
}

# O dump vai inteiro para um arquivo antes de tocar no destino: um pg_dump que cai no meio
# não pode virar uma cópia parcial gravada.
DUMP=$(mktemp)
trap 'rm -f "$DUMP"' EXIT

echo "Lendo a origem..."
{
  echo "truncate $(paste -sd, - <<<"$TABELAS") cascade;"
  if ! $SEM_USUARIOS; then
    echo "delete from auth.identities; delete from auth.users;"
    pg_dump "$ORIGEM" --data-only --column-inserts -t auth.users -t auth.identities
  fi
  pg_dump "$ORIGEM" --data-only --column-inserts $(sed 's/^/-t /' <<<"$TABELAS")
} >"$DUMP"

echo "Gravando no destino..."
psql "$DESTINO" -v ON_ERROR_STOP=1 --single-transaction -q -o /dev/null -f "$DUMP"

echo "Conferindo contagens (tabela | origem | destino):"
join -t '|' <(contagens "$ORIGEM") <(contagens "$DESTINO") | column -t -s '|'

if ! diff -q <(contagens "$ORIGEM") <(contagens "$DESTINO") >/dev/null; then
  echo "ATENÇÃO: contagens diferentes entre origem e destino." >&2
  exit 1
fi
echo "Dados transferidos."
