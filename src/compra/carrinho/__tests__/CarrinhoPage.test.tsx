import { render, screen, act } from '@testing-library/react'
import { CarrinhoPage } from '../CarrinhoPage'
import type { CotacaoResponse, CotacaoErro } from '../../types/cotacao'

const mockInvalidateQueries = vi.fn()

vi.mock('@tanstack/react-query', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-query')>()
  return { ...actual, useQueryClient: vi.fn(() => ({ invalidateQueries: mockInvalidateQueries })) }
})

vi.mock('../../carrinho/hooks/useCupom', () => ({
  useCupom: vi.fn(() => ({ couponCode: null, setCouponCode: vi.fn() })),
}))

vi.mock('../../carrinho/hooks/useCotacao', () => ({
  useCotacao: vi.fn(() => ({
    data: undefined,
    error: null,
    isFetching: false,
    isError: false,
  })),
  COTACAO_QUERY_KEY: ['cotacao'],
}))

import { useCupom } from '../../carrinho/hooks/useCupom'
import { useCotacao } from '../../carrinho/hooks/useCotacao'
const mockUseCupom = vi.mocked(useCupom)
const mockUseCotacao = vi.mocked(useCotacao)

const baseData: CotacaoResponse = {
  subtotal: '0.5',
  desconto: '0',
  taxaDeRede: '0.001',
  total: '0.501',
  cupom: null,
}

describe('CarrinhoPage', () => {
  it('displays discount and total from useCotacao data in summary', () => {
    mockUseCotacao.mockReturnValue({
      data: { ...baseData, desconto: '0.05', total: '0.451', cupom: { code: 'DESCONTO10', percentual: 10 } },
      error: null,
      isFetching: false,
      isError: false,
    } as ReturnType<typeof useCotacao>)
    render(<CarrinhoPage />)
    expect(screen.getByTestId('summary-desconto')).toHaveTextContent('0.05 ETH')
    expect(screen.getByTestId('summary-total')).toHaveTextContent('0.451 ETH')
  })

  it('shows total without discount when coupon is removed', () => {
    mockUseCotacao.mockReturnValue({
      data: baseData,
      error: null,
      isFetching: false,
      isError: false,
    } as ReturnType<typeof useCotacao>)
    render(<CarrinhoPage />)
    expect(screen.getByTestId('summary-desconto')).toHaveTextContent('0 ETH')
    expect(screen.getByTestId('summary-total')).toHaveTextContent('0.501 ETH')
  })

  it('passes persisted couponCode to useCotacao on mount', () => {
    localStorage.setItem('compra:cupom', 'DESCONTO10')
    mockUseCupom.mockReturnValue({
      couponCode: 'DESCONTO10',
      setCouponCode: vi.fn(),
    })
    render(<CarrinhoPage />)
    expect(mockUseCotacao).toHaveBeenCalledWith('DESCONTO10', expect.any(Number))
  })

  it('preserves cotacao values when coupon validation fails', () => {
    // First render with successful base data (no coupon)
    mockUseCotacao.mockReturnValue({
      data: baseData,
      error: null,
      isFetching: false,
      isError: false,
    } as ReturnType<typeof useCotacao>)
    const { rerender } = render(<CarrinhoPage />)

    // Simulate coupon validation failure: data becomes undefined, error is set
    mockUseCotacao.mockReturnValue({
      data: undefined,
      error: { tipo: 'invalido' } as CotacaoErro,
      isFetching: false,
      isError: true,
    } as ReturnType<typeof useCotacao>)
    rerender(<CarrinhoPage />)

    // Summary must keep the previous values — no '—' and no stale discount
    expect(screen.getByTestId('summary-desconto')).toHaveTextContent('0 ETH')
    expect(screen.getByTestId('summary-total')).toHaveTextContent('0.501 ETH')
  })

  // BDD-03: cupom aplicado — desconto recalculado sobre preço revalidado pela cotação
  it('[BDD-03] exibe subtotal, desconto, taxa de rede e total revalidados quando cupom está aplicado', () => {
    mockUseCotacao.mockReturnValue({
      data: {
        subtotal: '1.20',
        desconto: '0.12',
        taxaDeRede: '0.001',
        total: '1.081',
        cupom: { code: 'DESCONTO10', percentual: 10 },
      },
      error: null,
      isFetching: false,
      isError: false,
    } as ReturnType<typeof useCotacao>)
    render(<CarrinhoPage />)
    expect(screen.getByTestId('summary-subtotal')).toHaveTextContent('1.20 ETH')
    expect(screen.getByTestId('summary-desconto')).toHaveTextContent('0.12 ETH')
    expect(screen.getByTestId('summary-taxaDeRede')).toHaveTextContent('0.001 ETH')
    expect(screen.getByTestId('summary-total')).toHaveTextContent('1.081 ETH')
  })

  it('invalidates cotacao query when cart:updated event fires', () => {
    render(<CarrinhoPage />)
    act(() => {
      window.dispatchEvent(new CustomEvent('cart:updated'))
    })
    expect(mockInvalidateQueries).toHaveBeenCalledWith({ queryKey: ['cotacao'] })
  })
})
