# cupom-no-carrinho proofs

**HEAD**: 3375caa
**Tree**: clean
**Shell**: /bin/sh
**Result**: 22 pass, 0 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `run unit / ✓ useCotacao > triggers new query when coupon code changes` | pass |
| C2 | `run unit / ✓ CarrinhoPage > displays discount and total from useCotacao data in summary` | pass |
| C3 | `run unit / ✓ CupomInput > shows remove control when coupon is applied` | pass |
| C4 | `run unit / ✓ cotacaoApi > returns desconto as string without numeric conversion` | pass |
| C5 | `run unit / ✓ CupomInput > shows "Cupom inválido" for tipo invalido error` | pass |
| C6 | `run unit / ✓ CupomInput > preserves submitted code in input on invalid error` | pass |
| C7 | `run unit / ✓ CupomInput > shows "Cupom expirado" for tipo expirado error` | pass |
| C8 | `run unit / ✓ CupomInput > preserves submitted code in input on expired error` | pass |
| C9 | `run unit / ✓ useCupom > setCouponCode(null) clears the coupon code` | pass |
| C10 | `run unit / ✓ CarrinhoPage > shows total without discount when coupon is removed` | pass |
| C11 | `run unit / ✓ CupomInput > disables input and shows loading on apply while validating` | pass |
| C12 | `run unit / ✓ CupomInput > shows loading on remove control while removing` | pass |
| C13 | `run unit / ✓ useCotacao > exposes error without tipo on network failure` | pass |
| C14 | `run unit / ✓ CupomInput > shows generic error and allows retry on network failure` | pass |
| C15 | `npx playwright test tests/carrinho-cupom.spec.ts -g "removal failure preserves applied coupon"` | pass |
| C16 | `run unit / ✓ useCupom > persists coupon code to storage on set` | pass |
| C17 | `run unit / ✓ useCupom > restores coupon code from storage on mount` | pass |
| C18 | `npx playwright test tests/carrinho-cupom.spec.ts -g "persisted invalid coupon on reload"` | pass |
| C19 | `npx playwright test tests/carrinho-cupom.spec.ts -g "coupon active and discount recalculated on cart change"` | pass |
| C20 | `npx playwright test tests/carrinho-cupom.spec.ts -g "coupon active and discount recalculated on cart change"` | pass |
| Build | `npx tsc --noEmit` | pass |
| Build | `npx eslint src` | pass |

## Output

`Run unit` - exit 0

```
 ✓ src/compra/carrinho/components/__tests__/CupomInput.test.tsx > CupomInput > calls onRemove when remove control is activated
 ✓ src/compra/api/__tests__/cotacao.test.ts > cotacaoApi > calls GET /cotacao without cupom param when couponCode is null
 ✓ src/compra/api/__tests__/cotacao.test.ts > cotacaoApi > calls GET /cotacao with cupom param when couponCode is provided
 ✓ src/compra/api/__tests__/cotacao.test.ts > cotacaoApi > returns desconto as string without numeric conversion
 ✓ src/compra/api/__tests__/cotacao.test.ts > cotacaoApi > throws CotacaoErro with tipo invalido when API returns 422 with tipo invalido
 ✓ src/compra/api/__tests__/cotacao.test.ts > cotacaoApi > throws CotacaoErro with tipo expirado when API returns 422 with tipo expirado
 ✓ src/compra/carrinho/hooks/__tests__/useCupom.test.ts > useCupom > restores coupon code from storage on mount
 ✓ src/compra/carrinho/hooks/__tests__/useCupom.test.ts > useCupom > persists coupon code to storage on set
 ✓ src/compra/carrinho/hooks/__tests__/useCupom.test.ts > useCupom > setCouponCode(null) clears the coupon code
 ✓ src/compra/carrinho/hooks/__tests__/useCupom.test.ts > useCupom > returns null couponCode when storage is empty on mount

 Test Files  5 passed (5)
      Tests  31 passed (31)
   Start at  17:55:03
   Duration  6.81s (transform 286ms, setup 1.01s, collect 2.12s, tests 1.43s, environment 7.95s, prepare 1.26s)
```

`npx playwright test tests/carrinho-cupom.spec.ts -g "removal failure preserves applied coupon"` - exit 0

```
Running 1 test using 1 worker

[1/1] [chromium] › tests/carrinho-cupom.spec.ts:92:3 › Carrinho — Cupom › removal failure preserves applied coupon
  1 passed (6.9s)
```

`npx playwright test tests/carrinho-cupom.spec.ts -g "persisted invalid coupon on reload"` - exit 0

```
Running 1 test using 1 worker

[1/1] [chromium] › tests/carrinho-cupom.spec.ts:63:3 › Carrinho — Cupom › persisted invalid coupon on reload
  1 passed (6.0s)
```

`npx playwright test tests/carrinho-cupom.spec.ts -g "coupon active and discount recalculated on cart change"` - exit 0

```
Running 1 test using 1 worker

[1/1] [chromium] › tests/carrinho-cupom.spec.ts:75:3 › Carrinho — Cupom › coupon active and discount recalculated on cart change
  1 passed (5.6s)
```
