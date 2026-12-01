'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const v = require('../index.js');

test('CPF', () => {
  assert.equal(v.validarCpf('529.982.247-25'), true);
  assert.equal(v.validarCpf('52998224725'), true);
  assert.equal(v.validarCpf('529.982.247-24'), false);
  assert.equal(v.validarCpf('111.111.111-11'), false);
  assert.equal(v.validarCpf('123'), false);
  assert.equal(v.formatarCpf('52998224725'), '529.982.247-25');
  assert.equal(v.formatarCpf('123'), null);
});

test('CNPJ numérico', () => {
  assert.equal(v.validarCnpj('11.222.333/0001-81'), true);
  assert.equal(v.validarCnpj('11222333000181'), true);
  assert.equal(v.validarCnpj('11.222.333/0001-82'), false);
  assert.equal(v.validarCnpj('00.000.000/0000-00'), false);
  assert.equal(v.formatarCnpj('11222333000181'), '11.222.333/0001-81');
});

test('CNPJ alfanumérico (2026)', () => {
  assert.equal(v.validarCnpj('12.ABC.345/01DE-35'), true);
  assert.equal(v.validarCnpj('12abc34501de35'), true);
  assert.equal(v.validarCnpj('12.ABC.345/01DE-36'), false);
  assert.equal(v.validarCnpj('12.ABC.345/01DE-3A'), false);
  assert.equal(v.formatarCnpj('12abc34501de35'), '12.ABC.345/01DE-35');
});

test('CEP', () => {
  assert.equal(v.validarCep('55002-000'), true);
  assert.equal(v.validarCep('5500'), false);
  assert.equal(v.validarCep('00000-000'), false);
  assert.equal(v.formatarCep('55002000'), '55002-000');
});

test('Telefone', () => {
  assert.equal(v.validarTelefone('(81) 99999-1234'), true);
  assert.equal(v.validarTelefone('+55 81 99999-1234'), true);
  assert.equal(v.validarTelefone('(81) 3333-1234'), true);
  assert.equal(v.validarTelefone('(81) 89999-1234'), false);
  assert.equal(v.validarTelefone('(01) 99999-1234'), false);
  assert.equal(v.formatarTelefone('5581999991234'), '(81) 99999-1234');
  assert.equal(v.formatarTelefone('8133331234'), '(81) 3333-1234');
});

test('recusa letras e símbolos estranhos (não descarta em silêncio)', () => {
  assert.equal(v.validarCpf('529a982b247c25'), false);
  assert.equal(v.validarCpf('529.982.247-25'), true);
  assert.equal(v.validarCep('55002x000'), false);
  assert.equal(v.validarTelefone('(81) 9999A-1234'), false);
  assert.equal(v.validarCnpj('12.ABC.345/01DE-35'), true);
  assert.equal(v.validarCnpj('12.ABC.345/01DE-35#'), false);
  assert.equal(v.formatarCpf('529a982b247c25'), null);
});

test('PIS/PASEP/NIS', () => {
  for (const ok of ['71282677380', '23795126955', '50012973803', '27890141144', '268.27649.96-0', '613.01862.91-7']) {
    assert.equal(v.validarPis(ok), true, ok);
  }
  for (const ruim of ['268.27649.96-2', '613.01862.91-4', '111.11111.11-1', '', '0613.01862.91-4', '13.01862.91-4', null, '712a82677380']) {
    assert.equal(v.validarPis(ruim), false, String(ruim));
  }
  assert.equal(v.formatarPis('71282677380'), '712.82677.38-0');
  assert.equal(v.formatarPis('123'), null);
});

test('Placa antiga e Mercosul', () => {
  const { validarPlaca, formatarPlaca, tipoPlaca, placaParaMercosul } = require('..');
  assert.equal(validarPlaca('ABC-1234'), true);
  assert.equal(validarPlaca('abc1234'), true);
  assert.equal(validarPlaca('BRA2E19'), true);
  assert.equal(validarPlaca('bra 2e19'), true);
  assert.equal(validarPlaca('AB1234'), false);
  assert.equal(validarPlaca('ABC12345'), false);
  assert.equal(validarPlaca('ABCD123'), false);
  assert.equal(validarPlaca('ABC1D2E'), false);
  assert.equal(validarPlaca('ABC#1234'), false);
  assert.equal(tipoPlaca('ABC-1234'), 'antiga');
  assert.equal(tipoPlaca('BRA2E19'), 'mercosul');
  assert.equal(tipoPlaca('xyz'), null);
  assert.equal(formatarPlaca('abc1234'), 'ABC-1234');
  assert.equal(formatarPlaca('bra-2e19'), 'BRA2E19');
  assert.equal(formatarPlaca('123'), null);
  // 5º caractere: 0→A ... 9→J
  assert.equal(placaParaMercosul('ABC-1034'), 'ABC1A34');
  assert.equal(placaParaMercosul('ABC-1934'), 'ABC1J34');
  assert.equal(placaParaMercosul('XYZ-0000'), 'XYZ0A00');
  assert.equal(placaParaMercosul('BRA2E19'), 'BRA2E19');
  assert.equal(placaParaMercosul('nada'), null);
});

test('Chave de acesso NF-e / NFC-e / CT-e', () => {
  const { validarChaveAcesso, formatarChaveAcesso, decomporChaveAcesso } = require('..');
  // Chave de exemplo (DV 5 conferido pela regra do MOC)
  const chave = '52060433009911002506550120000007800267301615';
  assert.equal(validarChaveAcesso(chave), true);
  assert.equal(validarChaveAcesso('5206 0433 0099 1100 2506 5501 2000 0007 8002 6730 1615'), true);
  assert.equal(validarChaveAcesso(chave.slice(0, 43) + '4'), false); // DV errado
  assert.equal(validarChaveAcesso(chave.slice(0, 43)), false); // 43 dígitos
  assert.equal(validarChaveAcesso('99' + chave.slice(2)), false); // UF inexistente
  assert.equal(validarChaveAcesso('5206A433009911002506550120000007800267301615'), false);
  assert.equal(formatarChaveAcesso(chave), '5206 0433 0099 1100 2506 5501 2000 0007 8002 6730 1615');
  assert.equal(formatarChaveAcesso('123'), null);
  assert.deepEqual(decomporChaveAcesso(chave), {
    uf: '52', anoMes: '2006-04', documento: '33009911002506', modelo: '55', serie: '012',
    numero: '000000780', tipoEmissao: '0', codigoNumerico: '26730161', dv: '5',
  });
  assert.equal(decomporChaveAcesso(chave.slice(0, 43) + '4'), null);
});

test('Chave de acesso: resto 0 ou 1 vira DV 0', () => {
  const { validarChaveAcesso } = require('..');
  // procura bases cujo resto seja 0 e 1 e confere que só o DV 0 é aceito
  const base = '3526120000000000015501000000001100000000';
  let achou = 0;
  for (let n = 0; n < 2000 && achou < 2; n++) {
    const b = base + String(n).padStart(3, '0');
    let soma = 0, peso = 2;
    for (let i = b.length - 1; i >= 0; i--) { soma += Number(b[i]) * peso; peso = peso === 9 ? 2 : peso + 1; }
    if (soma % 11 < 2) {
      achou++;
      assert.equal(validarChaveAcesso(b + '0'), true);
      assert.equal(validarChaveAcesso(b + '1'), false);
    }
  }
  assert.equal(achou, 2);
});

test('Título de eleitor', () => {
  const { validarTituloEleitor, formatarTituloEleitor, ufTituloEleitor } = require('..');
  for (const ok of ['102385010671', '1023 8501 0671', '004356870906', '743650641660']) assert.equal(validarTituloEleitor(ok), true, ok);
  assert.equal(validarTituloEleitor('4356870906'), true); // zeros à esquerda desprezados
  for (const ruim of ['102385010672', '123456789012', '000000000000', '102385012971', '1023A8501067', '1234567880191']) {
    assert.equal(validarTituloEleitor(ruim), false, ruim);
  }
  assert.equal(formatarTituloEleitor('102385010671'), '1023 8501 0671');
  assert.equal(ufTituloEleitor('004356870906'), 'SC'); // UF 09
  assert.equal(ufTituloEleitor('102385010671'), 'PR'); // UF 06
  assert.equal(ufTituloEleitor('102385010672'), null);
});

test('Título de eleitor: SP/MG trocam resto 0 por 1', () => {
  const { validarTituloEleitor } = require('..');
  // procura sequenciais com resto 0 no DV1 e confere a regra em SP (01) e em outra UF (03)
  const dv2 = (uf, d1) => { const r = (Number(uf[0]) * 7 + Number(uf[1]) * 8 + d1 * 9) % 11; return r === 10 ? 0 : (r === 0 && (uf === '01' || uf === '02') ? 1 : r); };
  let achou = false;
  for (let n = 1; n < 5000 && !achou; n++) {
    const seq = String(n).padStart(8, '0');
    const soma = [...seq].reduce((a, c, i) => a + Number(c) * (i + 2), 0);
    if (soma % 11 === 0) {
      achou = true;
      assert.equal(validarTituloEleitor(seq + '01' + 1 + dv2('01', 1)), true);
      assert.equal(validarTituloEleitor(seq + '01' + 0 + dv2('01', 0)), false);
      assert.equal(validarTituloEleitor(seq + '03' + 0 + dv2('03', 0)), true);
    }
  }
  assert.equal(achou, true);
});

test('RENAVAM', () => {
  const { validarRenavam, normalizarRenavam } = require('..');
  for (const ok of ['60390908553', '00639884962', '639884962']) assert.equal(validarRenavam(ok), true, ok);
  for (const ruim of ['60390908554', '00000000000', '1234567890', '6039090855A', '603909085531']) assert.equal(validarRenavam(ruim), false, ruim);
  assert.equal(normalizarRenavam('639884962'), '00639884962');
  assert.equal(normalizarRenavam('60390908554'), null);
});
