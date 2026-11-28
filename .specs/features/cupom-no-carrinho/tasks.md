# Cupom no Carrinho — Tasks

## Execution Protocol (MANDATORY -- do not skip)

Implement these tasks with the `tlc-spec-driven` skill: **activate it by name and follow its Execute flow and Critical Rules.** Do not search for skill files by filesystem path. The skill is the source of truth for the full flow (per-task cycle, sub-agent delegation, the walk, check_proofs, the Verifier and the screens sub-agent).

**If the skill cannot be activated, STOP and tell the user - do not proceed without it.**

---

**Design**: `.specs/features/cupom-no-carrinho/design.md`
**Status**: Approved
**Approved**: 2026-11-28 - user: "Aprovo o tasks.md revisado. Os 2 warnings de T1 e T5 estão compreendidos e são aceitáveis. Pode registrar a aprovação e avançar para Execute, respeitando as decisões aprovadas na Specify e na Design. Não transforme propostas técnicas em contratos definitivos sem verificar a estrutura real do projeto e o contrato REST."
**Build**: `npx tsc --noEmit; npx eslint src`
**Run unit**: `npx vitest run src/compra --reporter=verbose`

---

## Test Coverage Matrix

> Generated from codebase, project guidelines, and spec — confirm before Execute. Guidelines found: none — strong defaults applied. Projeto greenfield: nenhum `package.json`, config de testes ou workflow de CI encontrado. Todos os comandos são propostas baseadas na stack obrigatória do README (Vite/Vitest para unit, Playwright para E2E). Confirmar antes de Execute.

| Code Layer | Required Test Type | Coverage Expectation | Location Pattern | Run Command |
| ---------- | ------------------ | -------------------- | ---------------- | ----------- |
| Types / Schema (`cotacao.ts`) | none | — (build gate only) | `src/compra/types/*.ts` | build gate only |
| API Function (`cotacao.ts`) | unit | All branches; 1:1 to spec ACs (CUPM-01, CUPM-04, CUPM-13); all error paths: invalido, expirado, network failure | `src/compra/api/__tests__/cotacao.test.ts` | `npx vitest run src/compra --reporter=verbose` |
| Hook: `useCupom` | unit | All branches; 1:1 to spec ACs (CUPM-16, CUPM-17, CUPM-18 parcial); persistence: set, clear, restore on mount | `src/compra/carrinho/hooks/__tests__/useCupom.test.ts` | `npx vitest run src/compra --reporter=verbose` |
| Hook: `useCotacao` | unit | All branches; 1:1 to spec ACs (CUPM-01, CUPM-09, CUPM-11, CUPM-12, CUPM-13, CUPM-15, CUPM-19); disabled when cartItemCount = 0 (AD-001) | `src/compra/carrinho/hooks/__tests__/useCotacao.test.ts` | `npx vitest run src/compra --reporter=verbose` |
| MSW handler (cotação) | none | — (infraestrutura de mock; exercido via E2E) | `src/mocks/handlers/cotacao.ts` | build gate only |
| Component: `CupomInput` | unit | All 7 UI states do design; rendering por props; callbacks onApply/onRemove; CUPM-03, CUPM-05 a CUPM-12, CUPM-14 | `src/compra/carrinho/components/__tests__/CupomInput.test.tsx` | `npx vitest run src/compra --reporter=verbose` |
| Component: `CarrinhoPage` | unit | Wiring smoke: couponCode flui para useCotacao; discount/total de data fluem para o resumo (CUPM-02, CUPM-10) | `src/compra/carrinho/__tests__/CarrinhoPage.test.tsx` | `npx vitest run src/compra --reporter=verbose` |
| E2E flow: cart + coupon | e2e | Happy path (CUPM-01 a CUPM-03); error paths (CUPM-05 a CUPM-08); removal (CUPM-09, CUPM-10); removal failure (CUPM-15); persistence reload (CUPM-16 a CUPM-18); recalculation (CUPM-19, CUPM-20) | `tests/carrinho-cupom.spec.ts` | `npx playwright test tests/carrinho-cupom.spec.ts` |

## Gate Check Commands

> Generated from codebase — confirm before Execute. Commands are proposals (greenfield project).

| Gate Level | When to Use | Command |
| ---------- | ----------- | ------- |
| Quick | After tasks with unit tests only | `npx vitest run src/compra --reporter=verbose` |
| Full | After tasks with E2E tests | `npx vitest run src/compra --reporter=verbose && npx playwright test tests/carrinho-cupom.spec.ts` |
| Build | After phase completion or config/entity-only tasks | `npx tsc --noEmit; npx eslint src` |

---

## Execution Plan

8 tarefas, 4 fases, execução sequencial inline (8 <= ~8, sem sub-agentes de batch).

```
Phase 1: T1 -> T2 -> T3
Phase 2: T4 -> T5 -> T6
Phase 3: T7
Phase 4: T8
```

Cada fase completa antes da seguinte iniciar. Tarefas dentro de uma fase executam em ordem.

---

## Task Breakdown

### Phase 1: Foundation — Types, API, Persistence Hook

Estabelece os contratos de tipo e os dois módulos-folha antes que qualquer coisa dependa deles.

```
T1 -> T2 -> T3
```

### T1: Create cotação type contracts

**What**: Define e exporta as interfaces `CotacaoResponse` e `CotacaoErro`.
**Where**: `src/compra/types/cotacao.ts`
**Depends on**: None
**Reuses**: Nenhum — primeiro arquivo em `src/compra/types/`
**Requirement**: CUPM-04, CUPM-05, CUPM-07

**Done when**:

- [x] `CotacaoResponse` exportada com `subtotal`, `desconto`, `taxaDeRede`, `total` como `string`; `cupom: { code: string; percentual: number } | null`
- [x] `CotacaoErro` exportada com campo discriminador que permite distinguir cupom inexistente de cupom expirado — `tipo: 'invalido' | 'expirado'`
- [x] Sem erros TypeScript: `npx tsc --noEmit`

**Tests**: none
**Gate**: build

---

### T2: Create cotacaoApi transport function

**What**: Implementa `cotacaoApi(couponCode: string | null): Promise<CotacaoResponse>` via Axios; mapeia resposta de erro com discriminador para `CotacaoErro`.
**Where**: `src/compra/api/cotacao.ts`
**Depends on**: T1
**Reuses**: instância Axios do projeto — criar `src/lib/axios.ts` se não existir
**Requirement**: CUPM-01, CUPM-04, CUPM-13

**Done when**:

- [ ] `cotacaoApi(null)` chama a API sem parâmetro de cupom
- [ ] `cotacaoApi("DESCONTO10")` passa o código para a API
- [ ] Retorna `CotacaoResponse` com valores monetários como `string` — zero `parseFloat` ou `Number()` em campos de valor (CUPM-04)
- [ ] Mapeia resposta de erro com discriminador de cupom inexistente para `CotacaoErro` — **[proposta]** quando erro carrega `tipo: 'invalido'`; forma exata a confirmar com o contrato REST
- [ ] Mapeia resposta de erro com discriminador de cupom expirado para `CotacaoErro` — **[proposta]** quando erro carrega `tipo: 'expirado'`; forma exata a confirmar com o contrato REST
- [ ] Re-lança erros de rede/desconhecidos como `Error` sem discriminador de cupom (CUPM-13)
- [ ] Gate passa: `npx vitest run src/compra --reporter=verbose` (testes em `src/compra/api/__tests__/cotacao.test.ts`)
- [ ] Test count: 5 testes passam

**Tests**: unit
**Gate**: quick

---

### T3: Create useCupom persistence hook

**What**: Implementa `useCupom()` que gerencia `couponCode` com persistência no mecanismo de armazenamento do projeto — **[proposta]** localStorage com chave `'compra:cupom'`; mecanismo final a alinhar com a estratégia global de persistência do carrinho antes de Execute.
**Where**: `src/compra/carrinho/hooks/useCupom.ts`
**Depends on**: T2
**Reuses**: React `useState`, `useEffect`
**Requirement**: CUPM-16, CUPM-17, CUPM-18 (parcial — lado do hook: limpeza explícita via `setCouponCode(null)`)

> Nota: a dependência em T2 é de **ordenação de execução** apenas — `useCupom` usa exclusivamente React e o mecanismo de armazenamento, sem importar `cotacaoApi`.

**Done when**:

- [ ] Retorna `{ couponCode: string | null; setCouponCode: (code: string | null) => void }`
- [ ] Lê o mecanismo de armazenamento na montagem e restaura `couponCode` se presente (CUPM-17) — **[proposta]** `localStorage.getItem('compra:cupom')`
- [ ] `setCouponCode(code)` persiste `couponCode` no armazenamento e atualiza o estado (CUPM-16)
- [ ] `setCouponCode(null)` limpa `couponCode` do armazenamento e define estado como null (CUPM-18 parcial)
- [ ] Gate passa: `npx vitest run src/compra --reporter=verbose` (testes em `src/compra/carrinho/hooks/__tests__/useCupom.test.ts`)
- [ ] Test count: 4 testes passam

**Tests**: unit
**Gate**: quick

---

### Phase 2: Query Layer + Mock + UI Component

Constrói o hook de cotação, o handler MSW e o componente de UI. Todos dependem dos tipos de Phase 1.

```
T4 -> T5 -> T6
```

> T4 (`useCotacao`) tem dependência real em T1 (tipos) e T2 (`cotacaoApi`), disponíveis via encadeamento de fases. T5 e T6 necessitam apenas de T1 (tipos), mas são sequenciados após T4 para ordenação de execução.

### T4: Create useCotacao query hook

**What**: Implementa `useCotacao(couponCode, cartItemCount)` via TanStack Query `useQuery`; exporta `COTACAO_QUERY_KEY` para invalidação por mutations do carrinho.
**Where**: `src/compra/carrinho/hooks/useCotacao.ts`
**Depends on**: T3
**Reuses**: TanStack Query `useQuery`; `cotacaoApi` de T2; tipos de T1
**Requirement**: CUPM-01, CUPM-09, CUPM-11, CUPM-12, CUPM-13, CUPM-15, CUPM-19

> Nota: a dependência em T3 é de **ordenação de fase** (início de Phase 2 após Phase 1 completa). Dependências de código reais: T1 (tipos), T2 (`cotacaoApi`).

**Done when**:

- [ ] `useQuery({ queryKey: ['cotacao', couponCode], queryFn: () => cotacaoApi(couponCode), enabled: cartItemCount > 0 })` — AD-001
- [ ] Exporta `export const COTACAO_QUERY_KEY = ['cotacao'] as const`
- [ ] Hook desabilitado (`enabled: false`) quando `cartItemCount === 0` — nenhuma chamada à API
- [ ] Query key `['cotacao', couponCode]` muda quando `couponCode` muda, disparando re-fetch (CUPM-01, CUPM-09, CUPM-19)
- [ ] `isLoading` exposto corretamente para estados de carregamento (CUPM-11, CUPM-12)
- [ ] `error` exposto com forma `CotacaoErro` em erro de cupom; com `Error` genérico em falha de rede (CUPM-13)
- [ ] Gate passa: `npx vitest run src/compra --reporter=verbose` (testes em `src/compra/carrinho/hooks/__tests__/useCotacao.test.ts`)
- [ ] Test count: 7 testes passam

**Tests**: unit
**Gate**: quick

---

### T5: Create MSW handler for cotação

**What**: Implementa handler MSW para o endpoint de cotação com 5 cenários determinísticos: base, DESCONTO10, invalido, expirado, falha de rede.
**Where**: `src/mocks/handlers/cotacao.ts`
**Depends on**: T4
**Reuses**: MSW handler API; tipos `CotacaoResponse` e `CotacaoErro` de T1
**Requirement**: CUPM-01, CUPM-05, CUPM-07, CUPM-13

> Nota: a dependência em T4 é de **ordenação de execução** apenas — o handler importa apenas de T1 (tipos).

**Done when**:

- [ ] Handler intercepta o endpoint de cotação
- [ ] Sem parâmetro `cupom` → retorna `CotacaoResponse` com `desconto: "0"`, `cupom: null`
- [ ] `cupom=DESCONTO10` → retorna `desconto: "0.05"`, `total: "0.45"`, `cupom: { code: "DESCONTO10", percentual: 10 }` (CENARIOS-CUPOM.feature)
- [ ] `cupom=INVALIDO` → retorna resposta de erro com discriminador de cupom inexistente — **[proposta]** `tipo: 'invalido'`; forma exata a confirmar com o contrato REST
- [ ] `cupom=EXPIRADO` → retorna resposta de erro com discriminador de cupom expirado — **[proposta]** `tipo: 'expirado'`; forma exata a confirmar com o contrato REST
- [ ] Handler registrado na lista de handlers MSW do projeto
- [ ] Sem erros TypeScript: `npx tsc --noEmit`

**Tests**: none
**Gate**: build

---

### T6: Create CupomInput UI component

**What**: Implementa `CupomInput` componente controlado com todos os 7 estados de UI do design — input+aplicar, validando, aplicado+remover, removendo, erro inválido, erro expirado, erro de rede.
**Where**: `src/compra/carrinho/components/CupomInput.tsx`
**Depends on**: T5
**Reuses**: shadcn/ui `Input`, `Button`, `Badge`; Tailwind CSS; tipo `CotacaoErro` de T1
**Requirement**: CUPM-03, CUPM-05, CUPM-06, CUPM-07, CUPM-08, CUPM-11, CUPM-12, CUPM-13, CUPM-14

> Nota: a dependência em T5 é de **ordenação de execução** apenas — `CupomInput` importa somente o tipo `CotacaoErro` de T1.

**Done when**:

- [ ] Props: `couponCode: string | null`, `isLoading: boolean`, `error: CotacaoErro | Error | null`, `onApply: (code: string) => void`, `onRemove: () => void`
- [ ] Estado local `inputValue: string` controlado independentemente de `couponCode`
- [ ] Todos os 7 estados da tabela de UI do design renderizam corretamente pelas props
- [ ] `onApply` chamado com `inputValue` no submit; `onRemove` chamado na ativação do controle remover
- [ ] `inputValue` preservado em erro — não limpo quando `error` sinaliza cupom inválido ou expirado (CUPM-06, CUPM-08) — **[proposta]** lógica baseada em campo discriminador `tipo`; forma exata a confirmar com o contrato REST
- [ ] Gate passa: `npx vitest run src/compra --reporter=verbose` (testes em `src/compra/carrinho/components/__tests__/CupomInput.test.tsx`)
- [ ] Test count: 11 testes passam

**Tests**: unit
**Gate**: quick

---

### Phase 3: Page Wiring

Monta os hooks e o componente em `CarrinhoPage`, habilitando o fluxo completo e os testes E2E.

```
T7
```

### T7: Create CarrinhoPage wiring component

**What**: Implementa `CarrinhoPage` que monta `useCupom` e `useCotacao`, renderiza `CupomInput` e exibe o resumo de cotação (subtotal, desconto, taxaDeRede, total) a partir de `useCotacao.data`.
**Where**: `src/compra/carrinho/CarrinhoPage.tsx`
**Depends on**: T6
**Reuses**: `useCupom` de T3; `useCotacao` de T4; `CupomInput` de T6; TanStack Router para a rota `/carrinho`
**Requirement**: CUPM-02, CUPM-10, CUPM-11, CUPM-12

> Nota: a dependência em T6 é de encadeamento de fase. Dependências de código reais: T3 (`useCupom`), T4 (`useCotacao`), T6 (`CupomInput`).

**Done when**:

- [ ] Monta `useCupom()` e `useCotacao(couponCode, cartItemCount)`; passa `couponCode`, `isLoading`, `error`, `onApply`, `onRemove` como props para `CupomInput`
- [ ] Exibe `useCotacao.data.desconto` e `useCotacao.data.total` em seção de resumo com rótulo ETH (CUPM-02)
- [ ] Exibe total sem desconto quando `couponCode` é null e cotação retorna `desconto: "0"` (CUPM-10)
- [ ] Rota `/carrinho` acessível para os testes E2E
- [ ] Gate passa: `npx vitest run src/compra --reporter=verbose` (testes em `src/compra/carrinho/__tests__/CarrinhoPage.test.tsx`)
- [ ] Test count: 3 testes passam

**Tests**: unit
**Gate**: quick

---

### Phase 4: E2E Integration Tests

Valida o fluxo completo do usuário no browser com MSW ativo.

```
T8
```

### T8: Create Playwright E2E tests for cart coupon flow

**What**: Implementa 8 cenários Playwright cobrindo o fluxo completo de cupom no carrinho, usando handlers MSW para respostas determinísticas.
**Where**: `tests/carrinho-cupom.spec.ts`
**Depends on**: T7
**Reuses**: Playwright test API; handlers MSW de T5; `CarrinhoPage` de T7
**Requirement**: CUPM-01 a CUPM-03, CUPM-05 a CUPM-10, CUPM-15 a CUPM-20

> Nota: a dependência em T7 é de encadeamento de fase. Dependências de código reais: T5 (MSW handler) e T7 (`CarrinhoPage`).

**Done when**:

- [ ] Cenário 1 "apply valid coupon shows discount and total": submit "DESCONTO10", assert desconto "0.05 ETH" e total "0.45 ETH" (CUPM-01, CUPM-02, CUPM-03)
- [ ] Cenário 2 "apply invalid coupon shows Cupom inválido": submit "INVALIDO", assert "Cupom inválido", sem desconto (CUPM-05, CUPM-06)
- [ ] Cenário 3 "apply expired coupon shows Cupom expirado": submit "EXPIRADO", assert "Cupom expirado", mensagem distinta de inválido (CUPM-07, CUPM-08)
- [ ] Cenário 4 "remove coupon clears discount and resets total": aplicar → remover → assert sem desconto, total volta a "0.5 ETH" (CUPM-09, CUPM-10)
- [ ] Cenário 5 "coupon persists and is restored on page reload": aplicar → reload → assert cupom e desconto restaurados (CUPM-16, CUPM-17)
- [ ] Cenário 6 "persisted invalid coupon on reload": escrever código expirado em localStorage → reload → assert mensagem de erro e código removido (CUPM-18)
- [ ] Cenário 7 "coupon active and discount recalculated on cart change": aplicar cupom → alterar quantidade → assert cupom ativo e desconto recalculado (CUPM-19, CUPM-20)
- [ ] Cenário 8 "removal failure preserves applied coupon": MSW retorna erro na remoção → assert mensagem de erro e cupom ainda exibido (CUPM-15)
- [ ] Gate passa: `npx vitest run src/compra --reporter=verbose && npx playwright test tests/carrinho-cupom.spec.ts`
- [ ] Test count: 8 cenários passam

**Tests**: e2e
**Gate**: full

---

## Checks

**Build**: `npx tsc --noEmit; npx eslint src`

**Run unit**: `npx vitest run src/compra --reporter=verbose`

**C1** — `useCotacao` dispara nova chamada à API quando `couponCode` muda de `null` para um código (CUPM-01, AC 1)
Proof: run unit | ✓ useCotacao > triggers new query when coupon code changes

**C2** — `CarrinhoPage` exibe o valor de `desconto` e o `total` de `useCotacao.data` em um resumo quando cupom está aplicado (CUPM-02, AC 2)
Proof: run unit | ✓ CarrinhoPage > displays discount and total from useCotacao data in summary

**C3** — `CupomInput` renderiza o controle de remoção quando `couponCode` é não-nulo e `isLoading` é false (CUPM-03, AC 3)
Proof: run unit | ✓ CupomInput > shows remove control when coupon is applied

**C4** — `cotacaoApi` retorna `desconto` como `string` sem converter campos monetários para número (CUPM-04, AC 4)
Proof: run unit | ✓ cotacaoApi > returns desconto as string without numeric conversion

**C5** — `CupomInput` renderiza "Cupom inválido" quando o `error` sinaliza cupom inexistente — **[proposta]** quando `error.tipo` é `'invalido'`; forma exata do discriminador a confirmar com o contrato REST (CUPM-05, AC 1)
Proof: run unit | ✓ CupomInput > shows "Cupom inválido" for tipo invalido error

**C6** — `CupomInput` preserva `inputValue` com o código submetido quando o `error` sinaliza cupom inexistente (CUPM-06, AC 2)
Proof: run unit | ✓ CupomInput > preserves submitted code in input on invalid error

**C7** — `CupomInput` renderiza "Cupom expirado" quando o `error` sinaliza cupom expirado — **[proposta]** quando `error.tipo` é `'expirado'`; forma exata do discriminador a confirmar com o contrato REST (CUPM-07, AC 1)
Proof: run unit | ✓ CupomInput > shows "Cupom expirado" for tipo expirado error

**C8** — `CupomInput` preserva `inputValue` com o código submetido quando o `error` sinaliza cupom expirado (CUPM-08, AC 2)
Proof: run unit | ✓ CupomInput > preserves submitted code in input on expired error

**C9** — `useCupom.setCouponCode(null)` define `couponCode` como `null` (CUPM-09, AC 1)
Proof: run unit | ✓ useCupom > setCouponCode(null) clears the coupon code

**C10** — `CarrinhoPage` exibe o total sem desconto quando `couponCode` é `null` e `useCotacao.data` retorna `desconto: "0"` (CUPM-10, AC 2)
Proof: run unit | ✓ CarrinhoPage > shows total without discount when coupon is removed

**C11** — `CupomInput` desabilita o campo input e exibe loading no botão Aplicar enquanto `isLoading` é `true` e `couponCode` é `null` (CUPM-11, AC 1)
Proof: run unit | ✓ CupomInput > disables input and shows loading on apply while validating

**C12** — `CupomInput` exibe loading no controle Remover enquanto `isLoading` é `true` e `couponCode` é não-nulo (CUPM-12, AC 2)
Proof: run unit | ✓ CupomInput > shows loading on remove control while removing

**C13** — `useCotacao` expõe um `error` sem discriminador de cupom em falha de rede — **[proposta]** sem campo `tipo`; forma exata a confirmar com o contrato REST (CUPM-13, AC 1)
Proof: run unit | ✓ useCotacao > exposes error without tipo on network failure

**C14** — `CupomInput` exibe mensagem de erro genérica e não bloqueia retry quando o `error` não carrega discriminador de cupom (CUPM-14, AC 2)
Proof: run unit | ✓ CupomInput > shows generic error and allows retry on network failure

**C15** — Falha da API durante remoção exibe mensagem de erro e mantém o cupom aplicado exibido na tela (CUPM-15, AC 3)
Proof: `npx playwright test tests/carrinho-cupom.spec.ts -g "removal failure preserves applied coupon"`

**C16** — `useCupom` persiste `couponCode` no armazenamento ao chamar `setCouponCode` com um código — **[proposta]** localStorage (CUPM-16, AC 1)
Proof: run unit | ✓ useCupom > persists coupon code to storage on set

**C17** — `useCupom` lê o armazenamento na montagem e restaura `couponCode` salvo anteriormente — **[proposta]** localStorage (CUPM-17, AC 2)
Proof: run unit | ✓ useCupom > restores coupon code from storage on mount

**C18** — Recarregar a página com um código expirado no armazenamento exibe a mensagem de erro adequada e remove o código do storage — **[proposta]** localStorage (CUPM-18, AC 3)
Proof: `npx playwright test tests/carrinho-cupom.spec.ts -g "persisted invalid coupon on reload"`

**C19** — Alterar itens do carrinho com cupom ativo mantém o cupom aplicado e dispara nova cotação com o código atual (CUPM-19, AC 1)
Proof: `npx playwright test tests/carrinho-cupom.spec.ts -g "coupon active and discount recalculated on cart change"`

**C20** — O resumo do carrinho exibe o desconto e o total recalculados após alteração de itens com cupom ativo (CUPM-20, AC 2)
Proof: `npx playwright test tests/carrinho-cupom.spec.ts -g "coupon active and discount recalculated on cart change"`

---

## Handoff

**Settled mid-build:** Persistência: localStorage, chave `'compra:cupom'`. Contrato de erro: HTTP 422, body `{ tipo: 'invalido' | 'expirado' }`. Endpoint: `GET /api/cotacao?cupom=CODE`. Scaffold Vite + React + TS criado (package.json, tsconfig, vite.config.ts, eslint.config.js, playwright.config.ts, shadcn/ui Input/Button/Badge, MSW service worker em public/). `npx tsc --noEmit` e `npx eslint src` passam na base.
**Dispatched:** none
**Walked:** none

---

## Task Granularity Check

| Task | Escopo | Status |
| ---- | ------ | ------ |
| T1: Create cotação types | 1 arquivo, 2 interfaces | ✅ Granular |
| T2: Create cotacaoApi | 1 arquivo, 1 função | ✅ Granular |
| T3: Create useCupom | 1 arquivo, 1 hook | ✅ Granular |
| T4: Create useCotacao | 1 arquivo, 1 hook | ✅ Granular |
| T5: Create MSW handler | 1 arquivo, 1 handler | ✅ Granular |
| T6: Create CupomInput | 1 arquivo, 1 componente | ✅ Granular |
| T7: Create CarrinhoPage | 1 arquivo, 1 componente de composição | ✅ Granular |
| T8: Playwright E2E | 1 arquivo, 8 cenários de um único fluxo | ✅ Granular |

---

## Diagram-Definition Cross-Check

| Task | Depends On (task body) | Diagram Shows | Status |
| ---- | ---------------------- | ------------- | ------ |
| T1 | None | Primeiro em Phase 1 | ✅ Match |
| T2 | T1 | T1 -> T2 (Phase 1) | ✅ Match |
| T3 | T2 (ordenação) | T2 -> T3 (Phase 1) | ✅ Match |
| T4 | T3 (encadeamento de fase) | Primeiro em Phase 2; T3 -> T4 é cross-phase | ✅ Match |
| T5 | T4 (ordenação) | T4 -> T5 (Phase 2) | ✅ Match |
| T6 | T5 (ordenação) | T5 -> T6 (Phase 2) | ✅ Match |
| T7 | T6 (encadeamento de fase) | Único em Phase 3; T6 -> T7 é cross-phase | ✅ Match |
| T8 | T7 (encadeamento de fase) | Único em Phase 4; T7 -> T8 é cross-phase | ✅ Match |

---

## Test Co-location Validation

| Task | Code Layer | Matrix Requires | Task Says | Status |
| ---- | ---------- | --------------- | --------- | ------ |
| T1: cotacao types | Types / Schema | none | none | ✅ OK |
| T2: cotacaoApi | API Function | unit | unit | ✅ OK |
| T3: useCupom | Hook: useCupom | unit | unit | ✅ OK |
| T4: useCotacao | Hook: useCotacao | unit | unit | ✅ OK |
| T5: MSW handler | MSW handler | none | none | ✅ OK |
| T6: CupomInput | Component: CupomInput | unit | unit | ✅ OK |
| T7: CarrinhoPage | Component: CarrinhoPage | unit | unit | ✅ OK |
| T8: Playwright E2E | E2E flow | e2e | e2e | ✅ OK |
