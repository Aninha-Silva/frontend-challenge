import { AxiosError } from 'axios'
import api from '@/lib/axios'
import type { CotacaoErro, CotacaoResponse } from '@/compra/types/cotacao'

export async function cotacaoApi(couponCode: string | null): Promise<CotacaoResponse> {
  const params = couponCode ? { cupom: couponCode } : {}
  try {
    const response = await api.get<CotacaoResponse>('/cotacao', { params })
    return response.data
  } catch (error) {
    if (error instanceof AxiosError && error.response) {
      const data = error.response.data as { tipo?: string }
      if (data.tipo === 'invalido' || data.tipo === 'expirado') {
        const cotacaoErro: CotacaoErro = { tipo: data.tipo }
        throw cotacaoErro
      }
    }
    throw error
  }
}
