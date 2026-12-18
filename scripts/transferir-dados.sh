#!/usr/bin/env bash
# Copia os dados de um banco para outro já migrado (`npm run db:migrate`), na troca de host
# ou de conta do Supabase. Passo a passo em docs/implantacao.md.
#
# Uso: scripts/transferir-dados.sh <url_origem> <url_destino>
#
# - auth: só users e identities (o login). Sessões não vão: cada um entra de novo.
# - public: tudo. O destino é esvaziado antes, porque a origem é a fonte da verdade
#   (inclusive dos cadastros que a migration 0003_dados_iniciais já tinha inserido).
set -euo pipefail

if [ $# -ne 2 ]; then
  echo "Uso: $0 <url_origem> <url_destino>" >&2
  exit 1
fi

ORIGEM="$1"
DESTINO="$2"
TABELAS_AUTH=(-t auth.users -t auth.identities)

tabelas_public() {
  psql "$1" -Atc "select string_agg(format('%I.%I', schemaname, tablename), ', ')
                  from pg_tables where schemaname = 'public'"
}

# Uma conexão por banco: tabela|linhas, em ordem.
contagens() {
  psql "$1" -Atc "select format('%I.%I', schemaname, tablename) || '|' ||
                         (xpath('/row/c/text()', query_to_xml(
                           format('select count(*) as c from %I.%I', schemaname, tablename),
                           false, true, '')))[1]::text
                  from pg_tables
                  where schemaname = 'public' or (schemaname = 'auth' and tablename = 'users')
                  order by 1"
}

restaurar() {
  psql "$DESTINO" -v ON_ERROR_STOP=1 -q -o /dev/null
}

echo "Esvaziando o destino..."
psql "$DESTINO" -v ON_ERROR_STOP=1 -qc "truncate $(tabelas_public "$DESTINO") cascade"
psql "$DESTINO" -v ON_ERROR_STOP=1 -qc "delete from auth.identities; delete from auth.users"

echo "Copiando auth (users, identities)..."
pg_dump "$ORIGEM" --data-only --column-inserts "${TABELAS_AUTH[@]}" | restaurar

echo "Copiando public..."
pg_dump "$ORIGEM" --data-only --column-inserts --schema=public | restaurar

echo "Conferindo contagens (tabela | origem | destino):"
join -t '|' <(contagens "$ORIGEM") <(contagens "$DESTINO") | column -t -s '|'

if ! diff -q <(contagens "$ORIGEM") <(contagens "$DESTINO") >/dev/null; then
  echo "ATENÇÃO: contagens diferentes entre origem e destino." >&2
  exit 1
fi
echo "Dados transferidos."
