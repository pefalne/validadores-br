# validadores-br

Valida e formata documentos e contatos brasileiros, sem dependências:

- **CPF**
- **CNPJ**, inclusive o **alfanumérico** (letras nas 12 primeiras posições, em vigor a partir de 2026)
- **CEP**
- **Telefone** fixo e celular, com ou sem `+55`
- **PIS/PASEP/NIS**

## Instalação

O pacote está no GitHub Packages. Crie um `.npmrc` no projeto:

```
@pefalne:registry=https://npm.pkg.github.com
```

E instale:

```
npm install @pefalne/validadores-br
```

## Uso

```js
const { validarCpf, formatarCnpj, validarTelefone } = require('@pefalne/validadores-br');

validarCpf('529.982.247-25');          // true
formatarCnpj('12abc34501de35');        // '12.ABC.345/01DE-35'
validarTelefone('+55 81 99999-1234');  // true
```

| Função | Retorno |
|---|---|
| `validarCpf`, `validarCnpj`, `validarCep`, `validarTelefone`, `validarPis` | `true` ou `false` |
| `formatarCpf`, `formatarCnpj`, `formatarCep`, `formatarTelefone`, `formatarPis` | texto formatado, ou `null` se o tamanho não bate |

## Como o CNPJ alfanumérico é calculado

Cada caractere das 12 primeiras posições vale o seu código ASCII menos 48 (`0`–`9` continuam valendo 0–9, `A` vale 17, `B` 18...). Os dois dígitos verificadores continuam numéricos e usam os mesmos pesos do CNPJ antigo (módulo 11). O exemplo oficial `12.ABC.345/01DE-35` é validado nos testes.

Letras ou símbolos fora da máscara tornam o valor inválido (não são descartados em silêncio).

## Testes

```
npm test
```

## Licença

MIT
