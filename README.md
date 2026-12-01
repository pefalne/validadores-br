# validadores-br

Valida e formata documentos e contatos brasileiros, sem dependências:

[![CI](https://img.shields.io/github/actions/workflow/status/pefalne/validadores-br/ci.yml?branch=main&label=CI)](https://github.com/pefalne/validadores-br/actions/workflows/ci.yml) [![CodeQL](https://img.shields.io/github/actions/workflow/status/pefalne/validadores-br/codeql.yml?branch=main&label=CodeQL)](https://github.com/pefalne/validadores-br/actions/workflows/codeql.yml) [![Versão](https://img.shields.io/github/v/release/pefalne/validadores-br?label=vers%C3%A3o&color=FFD60A)](https://github.com/pefalne/validadores-br/releases) ![Dependências](https://img.shields.io/badge/depend%C3%AAncias-0-brightgreen) [![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-blue)](LICENSE)

![Exemplos do validadores-br](docs/exemplos.png)

- **CPF**
- **CNPJ**, inclusive o **alfanumérico** (letras nas 12 primeiras posições, em vigor a partir de 2026)
- **CEP**
- **Telefone** fixo e celular, com ou sem `+55`
- **PIS/PASEP/NIS**
- **Placa de veículo**, antiga (`ABC-1234`) e Mercosul (`BRA2E19`), com conversão da antiga para a Mercosul
- **Chave de acesso** de NF-e, NFC-e e CT-e (44 dígitos)
- **Título de eleitor** (12 dígitos, com a UF de origem)
- **RENAVAM** (11 dígitos, aceita o antigo de 9)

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
| `validarPlaca`, `validarChaveAcesso` | `true` ou `false` |
| `formatarPlaca` | `'ABC-1234'` (antiga) ou `'BRA2E19'` (Mercosul), ou `null` |
| `tipoPlaca` | `'antiga'`, `'mercosul'` ou `null` |
| `placaParaMercosul` | a placa no padrão Mercosul, ou `null` |
| `formatarChaveAcesso` | a chave em grupos de 4 dígitos, como no DANFE, ou `null` |
| `validarTituloEleitor`, `validarRenavam` | `true` ou `false` |
| `formatarTituloEleitor` | `'1023 8501 0671'`, ou `null` |
| `ufTituloEleitor` | sigla da UF de origem (`'PR'`, `'ZZ'` para exterior), ou `null` |
| `normalizarRenavam` | RENAVAM com 11 dígitos (completa o antigo de 9 com zeros), ou `null` |
| `decomporChaveAcesso` | objeto com `uf`, `anoMes`, `documento`, `modelo`, `serie`, `numero`, `tipoEmissao`, `codigoNumerico` e `dv`, ou `null` |

## Como o CNPJ alfanumérico é calculado

Cada caractere das 12 primeiras posições vale o seu código ASCII menos 48 (`0`–`9` continuam valendo 0–9, `A` vale 17, `B` 18...). Os dois dígitos verificadores continuam numéricos e usam os mesmos pesos do CNPJ antigo (módulo 11). O exemplo oficial `12.ABC.345/01DE-35` é validado nos testes.

Letras ou símbolos fora da máscara tornam o valor inválido (não são descartados em silêncio).

## Placa: antiga x Mercosul

O padrão Mercosul (Resolução CONTRAN nº 969/2022) tem 3 letras, 1 número, 1 letra e 2 números. Na troca da placa antiga pela Mercosul só o 5º caractere muda: `0` vira `A`, `1` vira `B` e assim por diante até `9` → `J`.

```js
placaParaMercosul('ABC-1034'); // 'ABC1A34'
```

## Chave de acesso

Segue o Manual de Orientação do Contribuinte (MOC 7.00, Anexo I): 44 dígitos, com o dígito verificador em módulo 11 (pesos 2 a 9 da direita para a esquerda; resto 0 ou 1 vira 0). Também confere se o código da UF existe na tabela do IBGE e se o mês vai de 01 a 12. Os testes usam uma chave de exemplo (`5206 0433 0099 1100 2506 5501 2000 0007 8002 6730 1615`) e conferem o caso do resto 0 ou 1.

## Título de eleitor e RENAVAM: o que é oficial e o que não é

- **Título de eleitor:** a estrutura vem da Resolução TSE nº 23.659/2021 (art. 36, parágrafo único): 8 dígitos sequenciais, 2 do código da UF (01 SP até 28 exterior) e 2 dígitos verificadores "com base no módulo 11". A resolução **não traz os pesos**. Usamos a referência da comunidade (a mesma do brazilian-utils): pesos 2 a 9 no 1º dígito, 7, 8 e 9 no 2º, resto 10 vira 0 e, em SP e MG, resto 0 vira 1.
- **RENAVAM:** a Portaria DENATRAN nº 27/2013 define 10 dígitos + 1 verificador "calculado através do módulo 11". Os pesos (3, 2, 9, 8, 7, 6, 5, 4, 3, 2) e o cálculo `soma × 10 mod 11` também vêm das bibliotecas de referência, não de um documento público oficial. O RENAVAM antigo, de 9 dígitos, é aceito com zeros à esquerda.

Se você tiver um documento oficial com os pesos, abra uma issue com o link.

## Testes

```
npm test
```

## Licença

MIT
