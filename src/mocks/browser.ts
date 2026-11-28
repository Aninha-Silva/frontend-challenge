import { setupWorker } from 'msw/browser'
import { http, HttpResponse } from 'msw'
import { handlers } from './handlers/index'

export const worker = setupWorker(...handlers)

if (import.meta.env.DEV && typeof window !== 'undefined') {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ;(window as any).__mswFailCotacao = () => {
    worker.use(http.get('/api/cotacao', () => HttpResponse.error()))
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ;(window as any).__mswResetHandlers = () => worker.resetHandlers()
  // Simulates a 2-item cart: subtotal doubles and DESCONTO10 produces a different discount
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ;(window as any).__mswUseDiscount20 = () => {
    worker.use(
      http.get('/api/cotacao', ({ request }) => {
        const cupom = new URL(request.url).searchParams.get('cupom')
        if (cupom === 'DESCONTO10') {
          return HttpResponse.json({
            subtotal: '1.0',
            desconto: '0.1',
            taxaDeRede: '0.001',
            total: '0.901',
            cupom: { code: 'DESCONTO10', percentual: 10 },
          })
        }
        return HttpResponse.json({ subtotal: '1.0', desconto: '0', taxaDeRede: '0.001', total: '1.001', cupom: null })
      }),
    )
  }
}
