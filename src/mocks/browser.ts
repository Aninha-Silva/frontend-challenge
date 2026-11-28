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
}
