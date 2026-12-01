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
