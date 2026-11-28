import { test, expect } from '@playwright/test'

const CARRINHO_URL = '/carrinho'
const STORAGE_KEY = 'compra:cupom'

test.describe('Carrinho — Cupom', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(CARRINHO_URL)
    await page.waitForSelector('[aria-label="Resumo do pedido"]')
  })

  test('apply valid coupon shows discount and total', async ({ page }) => {
    const input = page.getByRole('textbox', { name: /código de cupom/i })
    await input.fill('DESCONTO10')
    await page.getByRole('button', { name: /^aplicar$/i }).click()

    await expect(page.getByTestId('summary-desconto')).toHaveText('0.05 ETH')
    await expect(page.getByTestId('summary-total')).toHaveText('0.451 ETH')
    await expect(page.getByRole('button', { name: /remover/i })).toBeVisible()
  })

  test('apply invalid coupon shows Cupom inválido', async ({ page }) => {
    await page.getByRole('textbox', { name: /código de cupom/i }).fill('INVALIDO')
    await page.getByRole('button', { name: /^aplicar$/i }).click()

    await expect(page.getByRole('alert')).toHaveText('Cupom inválido')
    await expect(page.getByTestId('summary-desconto')).toHaveText('0 ETH')
    await expect(page.getByRole('textbox')).toHaveValue('INVALIDO')
  })

  test('apply expired coupon shows Cupom expirado', async ({ page }) => {
    await page.getByRole('textbox', { name: /código de cupom/i }).fill('EXPIRADO')
    await page.getByRole('button', { name: /^aplicar$/i }).click()

    await expect(page.getByRole('alert')).toHaveText('Cupom expirado')
    await expect(page.getByRole('alert')).not.toHaveText('Cupom inválido')
  })

  test('remove coupon clears discount and resets total', async ({ page }) => {
    await page.getByRole('textbox', { name: /código de cupom/i }).fill('DESCONTO10')
    await page.getByRole('button', { name: /^aplicar$/i }).click()
    await expect(page.getByTestId('summary-desconto')).toHaveText('0.05 ETH')

    await page.getByRole('button', { name: /remover/i }).click()

    await expect(page.getByTestId('summary-desconto')).toHaveText('0 ETH')
    await expect(page.getByTestId('summary-total')).toHaveText('0.501 ETH')
    await expect(page.getByRole('textbox', { name: /código de cupom/i })).toBeVisible()
  })

  test('coupon persists and is restored on page reload', async ({ page }) => {
    await page.getByRole('textbox', { name: /código de cupom/i }).fill('DESCONTO10')
    await page.getByRole('button', { name: /^aplicar$/i }).click()
    await expect(page.getByTestId('summary-desconto')).toHaveText('0.05 ETH')

    await page.reload()
    await page.waitForSelector('[aria-label="Resumo do pedido"]')

    await expect(page.getByRole('button', { name: /remover/i })).toBeVisible()
    await expect(page.getByTestId('summary-desconto')).toHaveText('0.05 ETH')
  })

  test('persisted invalid coupon on reload', async ({ page }) => {
    await page.evaluate((key) => {
      localStorage.setItem(key, 'INVALIDO')
    }, STORAGE_KEY)

    await page.reload()
    await page.waitForSelector('[aria-label="Resumo do pedido"]')

    await expect(page.getByRole('alert')).toBeVisible()
    await expect(page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY)).resolves.toBeNull()
  })

  test('coupon active and discount recalculated on cart change', async ({ page }) => {
    await page.getByRole('textbox', { name: /código de cupom/i }).fill('DESCONTO10')
    await page.getByRole('button', { name: /^aplicar$/i }).click()
    await expect(page.getByTestId('summary-desconto')).toHaveText('0.05 ETH')

    // Switch MSW to a 2-item response so the recalculated values are distinct from the current ones
    await page.evaluate(() => (window as any).__mswUseDiscount20?.())

    await page.evaluate(() => {
      window.dispatchEvent(new CustomEvent('cart:updated'))
    })

    // Coupon must remain applied (CUPM-19 AC 1) and the summary must show recalculated values (CUPM-20 AC 2)
    await expect(page.getByRole('button', { name: /remover/i })).toBeVisible()
    await expect(page.getByTestId('summary-desconto')).toHaveText('0.1 ETH')
  })

  test('removal failure preserves applied coupon', async ({ page }) => {
    await page.getByRole('textbox', { name: /código de cupom/i }).fill('DESCONTO10')
    await page.getByRole('button', { name: /^aplicar$/i }).click()
    await expect(page.getByRole('button', { name: /remover/i })).toBeVisible()

    // page.route does not intercept MSW (service worker) requests.
    // Override the MSW handler directly to simulate a network failure.
    await page.evaluate(() => (window as any).__mswFailCotacao?.())

    await page.getByRole('button', { name: /remover/i }).click()

    await expect(page.getByRole('alert')).toBeVisible()
    await expect(page.getByRole('button', { name: /remover/i })).toBeVisible()
  })
})
