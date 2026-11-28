import { http, HttpResponse } from 'msw'
import type { CotacaoResponse } from '@/compra/types/cotacao'

const BASE_RESPONSE: CotacaoResponse = {
  subtotal: '0.5',
  desconto: '0',
  taxaDeRede: '0.001',
  total: '0.501',
  cupom: null,
}

export const cotacaoHandlers = [
  http.get('/api/cotacao', ({ request }) => {
    const url = new URL(request.url)
    const cupom = url.searchParams.get('cupom')

    if (!cupom) {
      return HttpResponse.json(BASE_RESPONSE)
    }

    if (cupom === 'DESCONTO10') {
      return HttpResponse.json({
        subtotal: '0.5',
        desconto: '0.05',
        taxaDeRede: '0.001',
        total: '0.451',
        cupom: { code: 'DESCONTO10', percentual: 10 },
      } satisfies CotacaoResponse)
    }

    if (cupom === 'INVALIDO') {
      return HttpResponse.json({ tipo: 'invalido' }, { status: 422 })
    }

    if (cupom === 'EXPIRADO') {
      return HttpResponse.json({ tipo: 'expirado' }, { status: 422 })
    }

    return HttpResponse.json({ tipo: 'invalido' }, { status: 422 })
  }),
]
