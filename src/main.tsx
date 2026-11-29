import React from 'react'
import ReactDOM from 'react-dom/client'
import {
  RouterProvider,
  createRouter,
  createRootRoute,
  createRoute,
  redirect,
  Outlet,
} from '@tanstack/react-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { CarrinhoPage } from './compra/carrinho/CarrinhoPage'
import './index.css'

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
})

const rootRoute = createRootRoute({ component: Outlet })

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  beforeLoad: () => { throw redirect({ to: '/carrinho' }) },
})

const carrinhoRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/carrinho',
  component: CarrinhoPage,
})

const routeTree = rootRoute.addChildren([indexRoute, carrinhoRoute])
const router = createRouter({ routeTree })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

async function prepare() {
  if (import.meta.env.DEV || import.meta.env.VITE_MSW === 'true') {
    const { worker } = await import('./mocks/browser')
    return worker.start({ onUnhandledRequest: 'bypass' })
  }
}

prepare().then(() => {
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </React.StrictMode>,
  )
})
