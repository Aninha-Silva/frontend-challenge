import { AxiosError } from 'axios'
import { cotacaoApi } from '../cotacao'
import type { CotacaoErro } from '../../types/cotacao'

vi.mock('@/lib/axios', () => ({
  default: { get: vi.fn() },
}))

import api from '@/lib/axios'
const mockGet = vi.mocked(api.get)

const baseResponse = {
  subtotal: '0.5',
  desconto: '0',
  taxaDeRede: '0.001',
  total: '0.501',
  cupom: null,
}

function makeAxiosError(data: unknown, status = 422) {
  return new AxiosError('Request failed', String(status), undefined, null, {
    status,
    data,
    statusText: 'Unprocessable Entity',
    headers: {},
    config: { headers: {} } as never,
  })
}

describe('cotacaoApi', () => {
  beforeEach(() => {
    mockGet.mockResolvedValue({ data: baseResponse })
  })

  it('calls GET /cotacao without cupom param when couponCode is null', async () => {
    await cotacaoApi(null)
    expect(mockGet).toHaveBeenCalledWith('/cotacao', { params: {} })
  })

  it('calls GET /cotacao with cupom param when couponCode is provided', async () => {
    await cotacaoApi('DESCONTO10')
    expect(mockGet).toHaveBeenCalledWith('/cotacao', { params: { cupom: 'DESCONTO10' } })
  })

  it('returns desconto as string without numeric conversion', async () => {
    mockGet.mockResolvedValue({
      data: { ...baseResponse, desconto: '0.05', total: '0.45' },
    })
    const result = await cotacaoApi('DESCONTO10')
    expect(result.desconto).toBe('0.05')
    expect(typeof result.desconto).toBe('string')
  })

  it('throws CotacaoErro with tipo invalido when API returns 422 with tipo invalido', async () => {
    mockGet.mockRejectedValue(makeAxiosError({ tipo: 'invalido' }))
    await expect(cotacaoApi('INVALIDO')).rejects.toMatchObject<CotacaoErro>({
      tipo: 'invalido',
    })
  })

  it('throws CotacaoErro with tipo expirado when API returns 422 with tipo expirado', async () => {
    mockGet.mockRejectedValue(makeAxiosError({ tipo: 'expirado' }))
    await expect(cotacaoApi('EXPIRADO')).rejects.toMatchObject<CotacaoErro>({
      tipo: 'expirado',
    })
  })
})
