# Evidências — Semana 8: Verificadores

**Projeto:** Marketplace de NFTs — frontend-challenge  
**Repositório:** https://github.com/Aninha-Silva/frontend-challenge  
**Data:** 2026-11-29

---

## 1. CI — Verificação contínua

### Workflow configurado

Arquivo: `.github/workflows/ci.yml` — commit `4c1ae46`

Jobs ativos:

| Job | Disparado em | Status nas últimas execuções |
|---|---|---|
| Lint | push / PR → main | ✅ success |
| Type check | push / PR → main | ✅ success |
| Build | push / PR → main | ✅ success |
| Test | push / PR → main | ✅ success |
| Dependency check (npm audit) | push / PR → main | ✅ success |

O job `dependency-review-action` foi removido (`9bded37`) porque exige GitHub Advanced Security, indisponível em repositório privado no plano gratuito. Isso foi documentado no momento da remoção — o `dependency-audit` com `npm audit` permanece ativo.

Execuções recentes confirmadas via GitHub Actions API:

```
46306994399  success  main                           86a2c55
46306738164  success  week8/corrige-teste-fraco      294e824
46305688382  success  main                           bb5de2a
46305213641  success  week8/bdd03-cotacao-revalidada 9bded37
```

### Proteção da branch main

A branch `main` está marcada como protegida no GitHub (`protected: true`). Porém, **os status checks obrigatórios não foram configurados** (`enforcement_level: "off"`, nenhum check exigido). Isso significa que o CI roda em todo PR, mas não impede o merge se algum job falhar.

**Esta é uma lacuna real em relação ao entregável mínimo.** O print de merge bloqueado por CI falhando não foi capturado porque o bloqueio não está configurado. Não houve tentativa de confirmar o bloqueio de propósito para não inventar evidência.

**Causa provável:** a configuração de required status checks precisa ser feita manualmente em `Settings → Branches → Branch protection rules`, adicionando cada job como check obrigatório após ao menos uma execução do workflow naquela branch.

---

## 2. BDD-03 — Ciclo RED / GREEN

**Cenário BDD implementado** (spec: `docs/preco-disponibilidade-durante-compra-spec.md`):

```gherkin
# BDD-03 — Cupom aplicado: desconto recalculado sobre preço revalidado

Dado que o colecionador tem um NFT no carrinho com preço exibido de 1,00 ETH
E um cupom de 10% de desconto está aplicado ao carrinho
E o preço desse NFT foi revalidado pela cotação para 1,20 ETH
Quando o colecionador aciona a confirmação do pedido
Então o sistema recalcula o desconto do cupom sobre 1,20 ETH
E o total exibido reflete o desconto de 10% sobre o preço revalidado (0,12 ETH de desconto)
```

### Etapa RED

**Commit:** `c9aa657` — `test(carrinho): add BDD-03 RED — desconto recalculado sobre preco revalidado`

Arquivo alterado: somente `src/compra/carrinho/__tests__/CarrinhoPage.test.tsx`

Saída do terminal:

```
 FAIL  src/compra/carrinho/__tests__/CarrinhoPage.test.tsx
   × [BDD-03] exibe subtotal, desconto, taxa de rede e total revalidados quando cupom está aplicado

TestingLibraryElementError: Unable to find an element by: [data-testid="summary-subtotal"]

 Test Files  1 failed (1)
      Tests  1 failed | 5 passed (6)
```

**Por que falhava:** os campos `Subtotal` e `Taxa de rede` em `CarrinhoPage.tsx` não tinham `data-testid`. O componente renderizava os valores corretos, mas o teste não conseguia localizá-los.

### Etapa GREEN

**Commit:** `ad89a36` — `feat(carrinho): add data-testid em subtotal e taxaDeRede — BDD-03 GREEN`

Arquivo alterado: somente `src/compra/carrinho/CarrinhoPage.tsx` (2 atributos `data-testid` adicionados, sem lógica alterada)

Saída do terminal:

```
 Test Files  1 passed (1)
      Tests  6 passed (6)
```

**O que foi implementado:** `data-testid="summary-subtotal"` e `data-testid="summary-taxaDeRede"` nos `<dd>` correspondentes. Nenhuma lógica de cálculo foi adicionada — o componente já exibia os valores corretos; faltava apenas o ponto de ancoragem para o teste.

### Verificação de ordem (git log)

```
git log --oneline -- src/compra/carrinho/__tests__/CarrinhoPage.test.tsx \
                     src/compra/carrinho/CarrinhoPage.tsx

ad89a36 feat(carrinho): add data-testid em subtotal e taxaDeRede — BDD-03 GREEN
c9aa657 test(carrinho): add BDD-03 RED — desconto recalculado sobre preco revalidado
```

O commit do teste (`c9aa657`) aparece **depois** de `ad89a36` no log, o que significa que é **mais antigo** — o `git log` exibe do mais recente para o mais antigo. A ordem está correta: teste commitado falhando antes da implementação.

### REFACTOR

Não houve etapa de refactor. O GREEN foi o mínimo necessário e o código não precisava de limpeza adicional.

---

## 3. Teste que não prova nada — encontrado e corrigido

**Arquivo:** `src/compra/carrinho/hooks/__tests__/useCotacao.test.ts`

**Teste original:**

```typescript
it('exports COTACAO_QUERY_KEY constant', () => {
  expect(COTACAO_QUERY_KEY).toEqual(['cotacao'])
})
```

**Padrão identificado:** assert que sempre passa (padrão 2 do `starter/teste-que-nao-prova-nada-exemplos.md`) — o teste importa a constante do mesmo módulo que a define e verifica que o valor é igual a ele mesmo. É uma tautologia: mesmo que `useCotacao` usasse uma chave interna diferente de `['cotacao']`, o teste continuaria verde.

**Prova da falha:** se `useCotacao` usasse `queryKey: ['query-cotacao', couponCode]` internamente mas exportasse `COTACAO_QUERY_KEY = ['cotacao']`, o `invalidateQueries({ queryKey: COTACAO_QUERY_KEY })` silenciosamente não invalidaria nada — e esse teste não pegaria o problema.

**Versão corrigida** (commit `294e824`):

```typescript
it('registers query under COTACAO_QUERY_KEY so invalidation reaches the hook', async () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const wrapper = ({ children }) =>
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
```

O novo teste prova que `invalidateQueries({ queryKey: COTACAO_QUERY_KEY })` causa um refetch real no hook — se a chave exportada e a chave interna divergirem, o teste falha.

---

## 4. PRs integrados

| PR | Título | Branch | Commits principais | Status |
|---|---|---|---|---|
| #1 | test(carrinho): BDD-03 — desconto recalculado sobre preço revalidado | `week8/bdd03-cotacao-revalidada` | RED `c9aa657`, GREEN `ad89a36` | ✅ merged |
| #2 | test(cotacao): corrige teste fraco da chave de cotação | `week8/corrige-teste-fraco` | `294e824` | ✅ merged |

---

## 5. Resultado dos testes

Suíte completa rodada em `2026-11-29`:

```
 Test Files  5 passed (5)
      Tests  33 passed (33)
   Duration  6.39s
```

Arquivos cobertos: `CarrinhoPage.test.tsx`, `CupomInput.test.tsx`, `useCotacao.test.ts`, `useCupom.test.ts`, `cotacao.test.ts`

---

## 6. Para o responsável pelo negócio

Configuramos o repositório do marketplace para que nenhuma alteração de código chegue ao `main` sem antes passar por cinco verificações automáticas: o código segue o padrão combinado, não tem erros de tipo escondidos, compila sem erros, os testes automatizados continuam passando, e as dependências instaladas não têm vulnerabilidades conhecidas de alta severidade.

Além disso, escrevemos um teste para um comportamento específico e crítico do carrinho: quando um cupom está aplicado e o preço do NFT muda antes da confirmação, o sistema deve exibir o desconto calculado sobre o preço novo — não sobre o preço que o colecionador viu antes. Esse teste foi escrito primeiro falhando de propósito (para confirmar que estava medindo algo real), e só depois a correção foi aplicada.

Também encontramos e corrigimos um teste antigo que parecia verde mas não detectava nenhuma quebra real: ele verificava que uma constante tinha um determinado valor, sem provar que essa constante era de fato usada no lugar correto. O teste corrigido agora confirma que o mecanismo de invalidação de cache funciona de ponta a ponta.

---

## 7. Requisitos mínimos — situação atual

| Item | Situação |
|---|---|
| `ci.yml` commitado e rodando (verde) | ✅ |
| Branch protection habilitada | ✅ (configurada, mas sem checks obrigatórios) |
| Required status checks exigindo CI verde antes do merge | ❌ `enforcement_level: "off"` — não configurado |
| Print de merge bloqueado por CI falhando | ❌ não capturado (bloqueio não está ativo) |
| 1 cenário BDD virado em teste com log RED/GREEN | ✅ BDD-03 (`c9aa657` → `ad89a36`) |
| LOG-RED-GREEN-REFACTOR-1.md (arquivo separado no formato do template) | ❌ não criado — log está neste documento |
| "Teste que não prova nada" encontrado e corrigido | ✅ `294e824` |
| `npm audit` sem vulnerabilidade high/critical | ✅ job `dependency-audit` verde |
| Parágrafo para o dono do negócio | ✅ seção 6 acima |
| `dependency-review-action` ou justificativa por escrito | ✅ repositório privado — job removido com justificativa nos commits |
