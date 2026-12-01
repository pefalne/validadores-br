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

// ---------- Placa de veículo ----------
// Antiga: AAA9999. Mercosul (Resolução CONTRAN nº 969/2022): AAA9A99.
// Na troca da antiga pela Mercosul só o 5º caractere muda: 0→A, 1→B ... 9→J.
const MASCARA_PLACA = /^[0-9A-Za-z\-\s]*$/;
const RE_ANTIGA = /^[A-Z]{3}\d{4}$/;
const RE_MERCOSUL = /^[A-Z]{3}\d[A-Z]\d{2}$/;

function limparPlaca(valor) {
  if (!soCom(valor, MASCARA_PLACA)) return '';
  return soAlfanum(valor);
}

function tipoPlaca(valor) {
  const p = limparPlaca(valor);
  if (RE_ANTIGA.test(p)) return 'antiga';
  if (RE_MERCOSUL.test(p)) return 'mercosul';
  return null;
}

function validarPlaca(valor) {
  return tipoPlaca(valor) !== null;
}

function formatarPlaca(valor) {
  const p = limparPlaca(valor);
  if (RE_ANTIGA.test(p)) return `${p.slice(0, 3)}-${p.slice(3)}`;
  if (RE_MERCOSUL.test(p)) return p;
  return null;
}

function placaParaMercosul(valor) {
  const p = limparPlaca(valor);
  if (RE_MERCOSUL.test(p)) return p;
  if (!RE_ANTIGA.test(p)) return null;
  return p.slice(0, 4) + String.fromCharCode(65 + Number(p[4])) + p.slice(5);
}

// ---------- Chave de acesso (NF-e, NFC-e, CT-e) ----------
// 44 dígitos (MOC 7.00, Anexo I): cUF(2) AAMM(4) CNPJ/CPF(14) modelo(2) série(3) número(9)
// tpEmis(1) código numérico(8) DV(1). DV: módulo 11 com pesos 2 a 9 da direita para a
// esquerda sobre os 43 primeiros dígitos; resto 0 ou 1 → 0, senão 11 - resto.
const MASCARA_CHAVE = /^[\d.\s\-]*$/;
const UFS_IBGE = new Set(['11', '12', '13', '14', '15', '16', '17', '21', '22', '23', '24', '25', '26', '27',
  '28', '29', '31', '32', '33', '35', '41', '42', '43', '50', '51', '52', '53']);

function dvChave(base) {
  let soma = 0;
  let peso = 2;
  for (let i = base.length - 1; i >= 0; i--) {
    soma += Number(base[i]) * peso;
    peso = peso === 9 ? 2 : peso + 1;
  }
  const r = soma % 11;
  return r < 2 ? 0 : 11 - r;
}

function validarChaveAcesso(valor) {
  if (!soCom(valor, MASCARA_CHAVE)) return false;
  const c = soDigitos(valor);
  if (c.length !== 44 || !UFS_IBGE.has(c.slice(0, 2))) return false;
  const mes = Number(c.slice(4, 6));
  if (mes < 1 || mes > 12) return false;
  return Number(c[43]) === dvChave(c.slice(0, 43));
}

function formatarChaveAcesso(valor) {
  if (!soCom(valor, MASCARA_CHAVE)) return null;
  const c = soDigitos(valor);
  return c.length === 44 ? c.match(/.{4}/g).join(' ') : null;
}

function decomporChaveAcesso(valor) {
  if (!validarChaveAcesso(valor)) return null;
  const c = soDigitos(valor);
  return {
    uf: c.slice(0, 2),
    anoMes: `20${c.slice(2, 4)}-${c.slice(4, 6)}`,
    documento: c.slice(6, 20), // CNPJ, ou CPF com 3 zeros à esquerda
    modelo: c.slice(20, 22), // 55 NF-e, 65 NFC-e, 57 CT-e, 67 CT-e OS
    serie: c.slice(22, 25),
    numero: c.slice(25, 34),
    tipoEmissao: c.slice(34, 35),
    codigoNumerico: c.slice(35, 43),
    dv: c.slice(43),
  };
}

// ---------- Título de eleitor ----------
// Estrutura oficial (Res. TSE nº 23.659/2021, art. 36, parágrafo único): 8 dígitos sequenciais,
// 2 do código da UF (01 SP ... 28 exterior) e 2 dígitos verificadores em "módulo 11"
// (o 1º sobre o sequencial; o 2º sobre a UF seguida do 1º DV).
// A norma não traz os pesos: seguimos a referência da comunidade (brazilian-utils):
// DV1 pesos 2..9; DV2 pesos 7, 8, 9; resto 10 vira 0; em SP (01) e MG (02) resto 0 vira 1.
const UFS_TITULO = ['SP', 'MG', 'RJ', 'RS', 'BA', 'PR', 'CE', 'PE', 'SC', 'GO', 'MA', 'PB', 'PA', 'ES', 'PI',
  'RN', 'AL', 'MT', 'MS', 'DF', 'SE', 'AM', 'RO', 'AC', 'AP', 'RR', 'TO', 'ZZ'];

function dvTitulo(soma, uf) {
  const r = soma % 11;
  if (r === 10) return 0;
  if (r === 0 && (uf === '01' || uf === '02')) return 1;
  return r;
}

function limparTitulo(valor) {
  if (!soCom(valor, MASCARA_NUM)) return null;
  const t = soDigitos(valor);
  if (t.length < 4 || t.length > 12) return null;
  return t.padStart(12, '0'); // zeros à esquerda são desprezados na emissão
}

function validarTituloEleitor(valor) {
  const t = limparTitulo(valor);
  if (!t || todosIguais(t)) return false;
  const seq = t.slice(0, 8);
  const uf = t.slice(8, 10);
  if (Number(uf) < 1 || Number(uf) > 28) return false;
  const d1 = dvTitulo([...seq].reduce((acc, c, i) => acc + Number(c) * (i + 2), 0), uf);
  const d2 = dvTitulo(Number(uf[0]) * 7 + Number(uf[1]) * 8 + d1 * 9, uf);
  return t.endsWith(`${d1}${d2}`);
}

function formatarTituloEleitor(valor) {
  const t = limparTitulo(valor);
  return t ? t.replace(/(\d{4})(\d{4})(\d{4})/, '$1 $2 $3') : null;
}

function ufTituloEleitor(valor) {
  if (!validarTituloEleitor(valor)) return null;
  return UFS_TITULO[Number(limparTitulo(valor).slice(8, 10)) - 1];
}

// ---------- RENAVAM ----------
// Portaria DENATRAN nº 27/2013: 10 dígitos + 1 verificador em "módulo 11"; os RENAVAM antigos
// de 9 dígitos são completados com zeros à esquerda. A portaria não traz os pesos: seguimos a
// regra usada pelas bibliotecas de referência (pesos 3,2,9,8,7,6,5,4,3,2; DV = soma×10 mod 11; 10 vira 0).
const PESOS_RENAVAM = [3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

function limparRenavam(valor) {
  if (!soCom(valor, MASCARA_NUM)) return null;
  const r = soDigitos(valor);
  if (r.length !== 9 && r.length !== 11) return null;
  return r.padStart(11, '0');
}

function validarRenavam(valor) {
  const r = limparRenavam(valor);
  if (!r || todosIguais(r)) return false;
  const soma = PESOS_RENAVAM.reduce((acc, p, i) => acc + Number(r[i]) * p, 0);
  const dv = (soma * 10) % 11;
  return Number(r[10]) === (dv === 10 ? 0 : dv);
}

function normalizarRenavam(valor) {
  return validarRenavam(valor) ? limparRenavam(valor) : null;
}

module.exports = {
  validarPis, formatarPis,
  validarCpf, formatarCpf,
  validarCnpj, formatarCnpj,
  validarCep, formatarCep,
  validarTelefone, formatarTelefone,
  validarPlaca, formatarPlaca, tipoPlaca, placaParaMercosul,
  validarChaveAcesso, formatarChaveAcesso, decomporChaveAcesso,
  validarTituloEleitor, formatarTituloEleitor, ufTituloEleitor,
  validarRenavam, normalizarRenavam,
};
