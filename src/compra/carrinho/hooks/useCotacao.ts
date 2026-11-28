import { useQuery } from '@tanstack/react-query'
import { cotacaoApi } from '@/compra/api/cotacao'
import type { CotacaoErro, CotacaoResponse } from '@/compra/types/cotacao'

export const COTACAO_QUERY_KEY = ['cotacao'] as const

export function useCotacao(couponCode: string | null, cartItemCount: number) {
  return useQuery<CotacaoResponse, CotacaoErro | Error>({
    queryKey: [...COTACAO_QUERY_KEY, couponCode],
    queryFn: () => cotacaoApi(couponCode),
    enabled: cartItemCount > 0,
  })
}
