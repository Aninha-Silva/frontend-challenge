import { useCupom } from '@/compra/carrinho/hooks/useCupom'
import { useCotacao } from '@/compra/carrinho/hooks/useCotacao'
import { CupomInput } from '@/compra/carrinho/components/CupomInput'
import type { CotacaoErro } from '@/compra/types/cotacao'

const CART_ITEM_COUNT = 1

export function CarrinhoPage() {
  const { couponCode, setCouponCode } = useCupom()
  const { data, error, isLoading } = useCotacao(couponCode, CART_ITEM_COUNT)

  function handleApply(code: string) {
    setCouponCode(code)
  }

  function handleRemove() {
    setCouponCode(null)
  }

  return (
    <main>
      <h1>Carrinho</h1>

      <CupomInput
        couponCode={couponCode}
        isLoading={isLoading}
        error={error as CotacaoErro | Error | null}
        onApply={handleApply}
        onRemove={handleRemove}
      />

      <section aria-label="Resumo do pedido">
        <dl>
          <dt>Subtotal</dt>
          <dd>{data?.subtotal ?? '—'} ETH</dd>

          <dt>Desconto</dt>
          <dd data-testid="summary-desconto">{data?.desconto ?? '0'} ETH</dd>

          <dt>Taxa de rede</dt>
          <dd>{data?.taxaDeRede ?? '—'} ETH</dd>

          <dt>Total</dt>
          <dd data-testid="summary-total">{data?.total ?? '—'} ETH</dd>
        </dl>
      </section>
    </main>
  )
}
