export interface CotacaoResponse {
  subtotal: string
  desconto: string
  taxaDeRede: string
  total: string
  cupom: {
    code: string
    percentual: number
  } | null
}

export interface CotacaoErro {
  tipo: 'invalido' | 'expirado'
}
