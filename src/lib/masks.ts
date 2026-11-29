/** Máscaras e limites de campos de formulário (pt-BR). Cada função recebe o texto digitado e devolve o valor formatado. */

export const UFS = ['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'] as const

const digits = (v: string) => v.replace(/\D/g, '')

export const mask = {
  /** 00000-000 */
  cep: (v: string) => digits(v).slice(0, 8).replace(/^(\d{5})(\d)/, '$1-$2'),
  /** letras (com acento), espaço, apóstrofo, hífen e ponto; sem espaços duplicados */
  name: (v: string, max = 80) => v.replace(/[^\p{L}\s'.-]/gu, '').replace(/\s{2,}/g, ' ').trimStart().slice(0, max),
  email: (v: string) => v.replace(/\s/g, '').toLowerCase().slice(0, 120),
  /** número do endereço: dígitos com letra opcional (ex.: 120A) ou "S/N" */
  houseNumber: (v: string) => (/^s/i.test(v) ? 'S/N' : v.toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/^(\d{1,6}[A-Z]?).*/, '$1').slice(0, 7)),
  text: (v: string, max: number) => v.replace(/\s{2,}/g, ' ').trimStart().slice(0, max),
}

export const isEmail = (v: string) => /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(v)
export const isCep = (v: string) => digits(v).length === 8
