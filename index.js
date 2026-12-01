'use strict';

const soDigitos = (v) => String(v ?? '').replace(/\D/g, '');
const soAlfanum = (v) => String(v ?? '').toUpperCase().replace(/[^0-9A-Z]/g, '');
const todosIguais = (s) => /^(.)\1*$/.test(s);
// Só aceita os caracteres esperados de cada campo: letras ou símbolos estranhos invalidam em vez de serem descartados.
const soCom = (v, re) => re.test(String(v ?? ''));
const MASCARA_NUM = /^[\d.\-\s]*$/;
const MASCARA_CNPJ = /^[0-9A-Za-z.\-\/\s]*$/;
const MASCARA_TEL = /^[\d\s()+\-.]*$/;

// ---------- CPF ----------
function dvCpf(base) {
  let soma = 0;
  for (let i = 0; i < base.length; i++) soma += Number(base[i]) * (base.length + 1 - i);
  const r = (soma * 10) % 11;
  return r === 10 ? 0 : r;
}

function validarCpf(valor) {
  if (!soCom(valor, MASCARA_NUM)) return false;
  const cpf = soDigitos(valor);
  if (cpf.length !== 11 || todosIguais(cpf)) return false;
  const d1 = dvCpf(cpf.slice(0, 9));
  const d2 = dvCpf(cpf.slice(0, 9) + d1);
  return cpf.endsWith(`${d1}${d2}`);
}

function formatarCpf(valor) {
  if (!soCom(valor, MASCARA_NUM)) return null;
  const cpf = soDigitos(valor);
  if (cpf.length !== 11) return null;
  return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
}

// ---------- CNPJ (numérico e alfanumérico) ----------
// A partir de 2026 o CNPJ pode ter letras nas 12 primeiras posições.
// Cada caractere vale (código ASCII - 48); os 2 dígitos verificadores continuam numéricos.
const valorChar = (c) => c.charCodeAt(0) - 48;
const PESOS1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
const PESOS2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

function dvCnpj(base, pesos) {
  const soma = [...base].reduce((acc, c, i) => acc + valorChar(c) * pesos[i], 0);
  const r = soma % 11;
  return r < 2 ? 0 : 11 - r;
}

function validarCnpj(valor) {
  if (!soCom(valor, MASCARA_CNPJ)) return false;
  const cnpj = soAlfanum(valor);
  if (!/^[0-9A-Z]{12}\d{2}$/.test(cnpj) || todosIguais(cnpj)) return false;
  const d1 = dvCnpj(cnpj.slice(0, 12), PESOS1);
  const d2 = dvCnpj(cnpj.slice(0, 12) + d1, PESOS2);
  return cnpj.endsWith(`${d1}${d2}`);
}

function formatarCnpj(valor) {
  if (!soCom(valor, MASCARA_CNPJ)) return null;
  const cnpj = soAlfanum(valor);
  if (cnpj.length !== 14) return null;
  return cnpj.replace(/^(.{2})(.{3})(.{3})(.{4})(.{2})$/, '$1.$2.$3/$4-$5');
}

// ---------- CEP ----------
function validarCep(valor) {
  if (!soCom(valor, MASCARA_NUM)) return false;
  const cep = soDigitos(valor);
  return cep.length === 8 && !todosIguais(cep);
}

function formatarCep(valor) {
  if (!soCom(valor, MASCARA_NUM)) return null;
  const cep = soDigitos(valor);
  return cep.length === 8 ? cep.replace(/(\d{5})(\d{3})/, '$1-$2') : null;
}

// ---------- Telefone ----------
// Aceita fixo (10 dígitos) e celular (11 dígitos, começando com 9), com ou sem +55.
function limparTelefone(valor) {
  let t = soDigitos(valor);
  if ((t.length === 12 || t.length === 13) && t.startsWith('55')) t = t.slice(2);
  return t;
}

function validarTelefone(valor) {
  if (!soCom(valor, MASCARA_TEL)) return false;
  const t = limparTelefone(valor);
  if (!/^[1-9]{2}/.test(t)) return false;
  if (t.length === 11) return t[2] === '9';
  if (t.length === 10) return /[2-5]/.test(t[2]);
  return false;
}

function formatarTelefone(valor) {
  const t = limparTelefone(valor);
  if (!validarTelefone(t)) return null;
  return t.length === 11
    ? t.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3')
    : t.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
}

// ---------- PIS / PASEP / NIS ----------
// 11 dígitos; o último é o verificador: pesos 3,2,9,8,7,6,5,4,3,2, módulo 11 (resto 0 ou 1 → 0).
const PESOS_PIS = [3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

function validarPis(valor) {
  if (!soCom(valor, MASCARA_NUM)) return false;
  const pis = soDigitos(valor);
  if (pis.length !== 11 || todosIguais(pis)) return false;
  const r = PESOS_PIS.reduce((acc, p, i) => acc + Number(pis[i]) * p, 0) % 11;
  return Number(pis[10]) === (r < 2 ? 0 : 11 - r);
}

function formatarPis(valor) {
  if (!soCom(valor, MASCARA_NUM)) return null;
  const pis = soDigitos(valor);
  return pis.length === 11 ? pis.replace(/(\d{3})(\d{5})(\d{2})(\d)/, '$1.$2.$3-$4') : null;
}

module.exports = {
  validarPis, formatarPis,
  validarCpf, formatarCpf,
  validarCnpj, formatarCnpj,
  validarCep, formatarCep,
  validarTelefone, formatarTelefone,
};
