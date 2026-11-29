import { renderHook, waitFor, act } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import React from 'react'
import { useCotacao, COTACAO_QUERY_KEY } from '../useCotacao'
import type { CotacaoResponse, CotacaoErro } from '../../../types/cotacao'

vi.mock('../../../api/cotacao', () => ({
  cotacaoApi: vi.fn(),
}))

import { cotacaoApi } from '../../../api/cotacao'
const mockCotacaoApi = vi.mocked(cotacaoApi)

function makeWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return ({ children }: { children: React.ReactNode }) =>
    React.createElement(QueryClientProvider, { client: queryClient }, children)
}

const baseData: CotacaoResponse = {
  subtotal: '0.5',
  desconto: '0',
  taxaDeRede: '0.001',
  total: '0.501',
  cupom: null,
}

describe('useCotacao', () => {
  beforeEach(() => {
    mockCotacaoApi.mockResolvedValue(baseData)
  })

  it('is disabled and makes no API call when cartItemCount is 0', async () => {
    renderHook(() => useCotacao(null, 0), { wrapper: makeWrapper() })
    await new Promise((r) => setTimeout(r, 50))
    expect(mockCotacaoApi).not.toHaveBeenCalled()
  })

  it('fetches cotacao when cartItemCount is greater than 0', async () => {
    const { result } = renderHook(() => useCotacao(null, 1), {
      wrapper: makeWrapper(),
    })
    await waitFor(() => expect(result.current.data).toBeDefined())
    expect(result.current.data).toEqual(baseData)
  })

  it('triggers new query when coupon code changes', async () => {
    let couponCode: string | null = null
    const { result, rerender } = renderHook(
      ({ code }: { code: string | null }) => useCotacao(code, 1),
      { wrapper: makeWrapper(), initialProps: { code: null as string | null } },
    )
    await waitFor(() => expect(result.current.data).toBeDefined())
    expect(mockCotacaoApi).toHaveBeenCalledWith(null)

    mockCotacaoApi.mockResolvedValue({
      ...baseData,
      desconto: '0.05',
      total: '0.45',
      cupom: { code: 'DESCONTO10', percentual: 10 },
    })

    couponCode = 'DESCONTO10'
    rerender({ code: couponCode })
    await waitFor(() => expect(result.current.data?.desconto).toBe('0.05'))
    expect(mockCotacaoApi).toHaveBeenCalledWith('DESCONTO10')
  })

  it('exposes isLoading true while fetching', async () => {
    mockCotacaoApi.mockReturnValue(new Promise(() => {}))
    const { result } = renderHook(() => useCotacao(null, 1), {
      wrapper: makeWrapper(),
    })
    expect(result.current.isLoading).toBe(true)
  })

  it('exposes CotacaoErro when API throws CotacaoErro with tipo invalido', async () => {
    const cotacaoErro: CotacaoErro = { tipo: 'invalido' }
    mockCotacaoApi.mockRejectedValue(cotacaoErro)
    const { result } = renderHook(() => useCotacao('INVALIDO', 1), {
      wrapper: makeWrapper(),
    })
    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(result.current.error).toMatchObject({ tipo: 'invalido' })
  })

  it('exposes error without tipo on network failure', async () => {
    const networkError = new Error('Network Error')
    mockCotacaoApi.mockRejectedValue(networkError)
    const { result } = renderHook(() => useCotacao(null, 1), {
      wrapper: makeWrapper(),
    })
    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(result.current.error).toBeInstanceOf(Error)
    expect((result.current.error as CotacaoErro).tipo).toBeUndefined()
  })

  it('registers query under COTACAO_QUERY_KEY so invalidation reaches the hook', async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    })
    const wrapper = ({ children }: { children: React.ReactNode }) =>
      React.createElement(QueryClientProvider, { client: queryClient }, children)

    const { result } = renderHook(() => useCotacao(null, 1), { wrapper })
    await waitFor(() => expect(result.current.data).toBeDefined())

    const callsBefore = mockCotacaoApi.mock.calls.length
    await act(async () => {
      await queryClient.invalidateQueries({ queryKey: COTACAO_QUERY_KEY })
    })
    await waitFor(() =>
      expect(mockCotacaoApi.mock.calls.length).toBeGreaterThan(callsBefore)
    )
  })
})
