import { useState, useEffect, useRef } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useCupom } from '@/compra/carrinho/hooks/useCupom'
import { useCotacao, COTACAO_QUERY_KEY } from '@/compra/carrinho/hooks/useCotacao'
import { CupomInput } from '@/compra/carrinho/components/CupomInput'
import type { CotacaoErro, CotacaoResponse } from '@/compra/types/cotacao'

const CART_ITEM_COUNT = 1

export function CarrinhoPage() {
  const { couponCode, setCouponCode } = useCupom()
  const queryClient = useQueryClient()

  // On cart change (triggered by cart mutations), invalidate cotacao so it re-fetches with
  // the current coupon code and the server recalculates with the updated cart (CUPM-19/20)
  useEffect(() => {
    function onCartUpdate() {
      queryClient.invalidateQueries({ queryKey: COTACAO_QUERY_KEY })
    }
    window.addEventListener('cart:updated', onCartUpdate)
    return () => window.removeEventListener('cart:updated', onCartUpdate)
  }, [queryClient])

  // Read localStorage directly so queryCode is correct on the first render (before useCupom's effect)
  const [queryCode, setQueryCode] = useState<string | null>(() => localStorage.getItem('compra:cupom'))

  const { data, error, isFetching } = useCotacao(queryCode, CART_ITEM_COUNT)

  // Retain the last successful response so the summary stays visible while a coupon
  // validation fails (invalid/expired error leaves data undefined for the new query key).
  const lastGoodData = useRef<CotacaoResponse | undefined>(undefined)
  if (data) lastGoodData.current = data
  const displayData = data ?? lastGoodData.current

  // When cotacao responds without error, confirm the pending action.
  // isFetching (not isLoading) ensures we wait for the in-flight fetch even when cached data exists,
  // preventing premature removal confirmation when the refetch is aborted.
  useEffect(() => {
    if (isFetching || error) return
    if (data?.cupom?.code && queryCode && !couponCode) {
      // Apply confirmed: persist the coupon code
      setCouponCode(queryCode)
    } else if (!data?.cupom && queryCode === null && couponCode !== null) {
      // Remove confirmed: clear the coupon code
      setCouponCode(null)
    }
  }, [isFetching, error, data, queryCode, couponCode, setCouponCode])

  // When cotacao returns a CotacaoErro: clear localStorage so stale code is not persisted
  useEffect(() => {
    if (error && 'tipo' in error && couponCode !== null) {
      setCouponCode(null)
    }
  }, [error, couponCode, setCouponCode])

  function handleApply(code: string) {
    setQueryCode(code)
  }

  function handleRemove() {
    setQueryCode(null)
  }

  return (
    <main>
      <h1>Carrinho</h1>

      <CupomInput
        couponCode={couponCode}
        isLoading={isFetching}
        error={error as CotacaoErro | Error | null}
        onApply={handleApply}
        onRemove={handleRemove}
      />

      <section aria-label="Resumo do pedido">
        <dl>
          <dt>Subtotal</dt>
          <dd data-testid="summary-subtotal">{displayData?.subtotal ?? '—'} ETH</dd>

          <dt>Desconto</dt>
          <dd data-testid="summary-desconto">{displayData?.desconto ?? '0'} ETH</dd>

          <dt>Taxa de rede</dt>
          <dd data-testid="summary-taxaDeRede">{displayData?.taxaDeRede ?? '—'} ETH</dd>

          <dt>Total</dt>
          <dd data-testid="summary-total">{displayData?.total ?? '—'} ETH</dd>
        </dl>
      </section>
    </main>
  )
}
