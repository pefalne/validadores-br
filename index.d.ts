export function validarCpf(valor: string | number): boolean;
export function formatarCpf(valor: string | number): string | null;
export function validarCnpj(valor: string): boolean;
export function formatarCnpj(valor: string): string | null;
export function validarCep(valor: string | number): boolean;
export function formatarCep(valor: string | number): string | null;
export function validarTelefone(valor: string | number): boolean;
export function formatarTelefone(valor: string | number): string | null;
export function validarPis(valor: string | number): boolean;
export function formatarPis(valor: string | number): string | null;
export function validarPlaca(valor: string): boolean;
export function formatarPlaca(valor: string): string | null;
export function tipoPlaca(valor: string): 'antiga' | 'mercosul' | null;
export function placaParaMercosul(valor: string): string | null;
export function validarChaveAcesso(valor: string): boolean;
export function formatarChaveAcesso(valor: string): string | null;
export interface ChaveAcesso {
  uf: string; anoMes: string; documento: string; modelo: string; serie: string;
  numero: string; tipoEmissao: string; codigoNumerico: string; dv: string;
}
export function decomporChaveAcesso(valor: string): ChaveAcesso | null;
export function validarTituloEleitor(valor: string | number): boolean;
export function formatarTituloEleitor(valor: string | number): string | null;
export function ufTituloEleitor(valor: string | number): string | null;
export function validarRenavam(valor: string | number): boolean;
export function normalizarRenavam(valor: string | number): string | null;
