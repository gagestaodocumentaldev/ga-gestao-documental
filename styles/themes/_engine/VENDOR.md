# Motor SASS do PrimeReact — código vendorizado

Não editar nada desta pasta. Toda a customização da marca vive em `styles/themes/_brand/`
e nas entradas `styles/themes/ga-*.scss`.

| | |
|---|---|
| Origem | https://github.com/primefaces/primereact-sass-theme |
| Branch | `main` |
| Commit | `0b17cdc8d1a5c89b2e7cf65b8431b85996385a41` |
| Versão | 10.8.5 (compatível com `primereact` 10.9.8) |
| Licença | MIT (ver `LICENSE`) |

## O que foi copiado

| Caminho aqui | Caminho na origem |
|---|---|
| `theme-base/` | `theme-base/` |
| `lara-light/_variables.scss` | `themes/lara/lara-light/_variables.scss` |
| `lara-light/_extensions.scss` | `themes/lara/lara-light/_extensions.scss` |
| `lara-dark/_variables.scss` | `themes/lara/lara-dark/_variables.scss` |
| `lara-dark/_extensions.scss` | `themes/lara/lara-dark/_extensions.scss` |

Os `fonts/*.woff2` (Inter) das pastas de cor não foram copiados — o projeto usa Montserrat,
carregada via `next/font/google` em `app/layout.tsx`.

## Como atualizar

```bash
SHA=<novo-sha>
curl -sL "https://codeload.github.com/primefaces/primereact-sass-theme/tar.gz/$SHA" | tar -xz
# copiar theme-base/ e os quatro arquivos da tabela acima por cima desta pasta
```

Depois conferir se `_variables.scss` ganhou variáveis novas que a marca precise sobrescrever
(tudo lá é `!default`, então as entradas `ga-*.scss` continuam mandando).
