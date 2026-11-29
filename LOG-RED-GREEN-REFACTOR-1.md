# LOG-RED-GREEN-REFACTOR — Ana Clara / BDD-03: cupom aplicado — desconto recalculado sobre preço revalidado

**A régua da semana:** este log só vale alguma coisa se **prova a ordem**,
não se narra a ordem. Prova = commit do teste falhando existe no histórico
ANTES do commit da implementação. Se você escreveu teste e código na mesma
volta e só depois "reconstituiu" o log, isso é a cola mais comum desta
semana — e dá pra ver no `git log` (mesmo timestamp, mesmo commit, ou dois
commits em segundos um do outro com o teste já verde no primeiro).

---

## Cenário

```gherkin
# BDD-03 — Cupom aplicado: desconto recalculado sobre preço revalidado
# Spec: docs/preco-disponibilidade-durante-compra-spec.md

Dado que o colecionador tem um NFT no carrinho com preço exibido de 1,00 ETH
E um cupom de 10% de desconto está aplicado ao carrinho
E o preço desse NFT foi revalidado pela cotação para 1,20 ETH
Quando o colecionador aciona a confirmação do pedido
Então o sistema recalcula o desconto do cupom sobre 1,20 ETH
E o total exibido reflete o desconto de 10% sobre o preço revalidado (0,12 ETH de desconto)
```

## RED — o teste que ainda não passa

**Commit do teste (só o teste, nada de `src/`):**

```
c9aa657 test(carrinho): add BDD-03 RED — desconto recalculado sobre preco revalidado
```

Arquivo alterado: `src/compra/carrinho/__tests__/CarrinhoPage.test.tsx` (21 inserções, 0 remoções em `src/`)

**Saída do terminal rodando o teste (colada, não resumida):**

```
 RUN  v4.1.12 /Users/macbook/frontend-challenge

 ❯ src/compra/carrinho/__tests__/CarrinhoPage.test.tsx (6 tests | 1 failed) 117ms
     × [BDD-03] exibe subtotal, desconto, taxa de rede e total revalidados quando cupom está aplicado 19ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  src/compra/carrinho/__tests__/CarrinhoPage.test.tsx > CarrinhoPage > [BDD-03] exibe subtotal, desconto, taxa de rede e total revalidados quando cupom está aplicado
TestingLibraryElementError: Unable to find an element by: [data-testid="summary-subtotal"]

 ❯ src/compra/carrinho/__tests__/CarrinhoPage.test.tsx:113:19
    111|     } as ReturnType<typeof useCotacao>)
    112|     render(<CarrinhoPage />)
    113|     expect(screen.getByTestId('summary-subtotal')).toHaveTextContent('…
       |                   ^
    114|     expect(screen.getByTestId('summary-desconto')).toHaveTextContent('…
    115|     expect(screen.getByTestId('summary-taxaDeRede')).toHaveTextContent…

 Test Files  1 failed (1)
      Tests  1 failed | 5 passed (6)
   Start at  16:34:42
   Duration  2.67s (transform 189ms, setup 242ms, import 588ms, tests 117ms, environment 1.47s)
```

**Por que esperávamos que falhasse assim:** `CarrinhoPage.tsx` não tinha `data-testid` nos campos `Subtotal` e `Taxa de rede`. O componente já renderizava os valores corretos (visíveis no dump do DOM), mas o teste não conseguia localizá-los por `data-testid` — que é o padrão de query usado nos demais testes do arquivo.

## GREEN — o menor código que faz passar

**Commit da implementação:**

```
ad89a36 feat(carrinho): add data-testid em subtotal e taxaDeRede — BDD-03 GREEN
```

Arquivo alterado: `src/compra/carrinho/CarrinhoPage.tsx` (2 inserções, 2 remoções — somente atributos `data-testid`)

**Saída do terminal com o teste passando:**

```
 RUN  v4.1.12 /Users/macbook/frontend-challenge

 Test Files  1 passed (1)
      Tests  6 passed (6)
   Start at  16:37:38
   Duration  2.48s (transform 167ms, setup 237ms, import 410ms, tests 104ms, environment 1.38s)
```

**O que foi implementado e por que é o mínimo:** foram adicionados `data-testid="summary-subtotal"` e `data-testid="summary-taxaDeRede"` nos `<dd>` correspondentes em `CarrinhoPage.tsx`. Nenhuma lógica de exibição ou cálculo foi alterada — o componente já exibia os valores corretos vindos da cotação; o único problema era a ausência de um ponto de ancoragem que o teste pudesse localizar de forma confiável.

## REFACTOR — o que você limpou (se houve)

**Commit do refactor (se houve):**

Não houve commit de refactor.

**O que mudou e por que o comportamento continua o mesmo:**

Não foi necessária nenhuma alteração adicional. Após o GREEN, o teste e o componente foram revisados: o teste tem uma responsabilidade clara (verificar os quatro valores da cotação revalidada), o componente não contém lógica duplicada, e os dois `data-testid` adicionados seguem o mesmo padrão já existente para `summary-desconto` e `summary-total`. Não havia nada a limpar.

**Confirmação:** `npm test` rodado de novo depois da revisão — ainda verde?
`[x] sim` `[ ] não, e por isso eu desfiz`

---

## Verificação de ordem (obrigatório)

```bash
git log --oneline -- src/compra/carrinho/__tests__/CarrinhoPage.test.tsx \
                     src/compra/carrinho/CarrinhoPage.tsx
```

Saída real:

```
ad89a36 feat(carrinho): add data-testid em subtotal e taxaDeRede — BDD-03 GREEN
c9aa657 test(carrinho): add BDD-03 RED — desconto recalculado sobre preco revalidado
5f6663c fix(carrinho): preserve cotacao values when coupon validation fails
3375caa fix: implement cart change recalculation and discriminating C19/C20 tests
460fe34 test: add Playwright E2E tests for cart coupon flow (T8)
9be4bbb feat(carrinho): add CarrinhoPage wiring useCupom and useCotacao
```

O `git log` exibe do mais recente para o mais antigo. `c9aa657` (RED) aparece **abaixo** de `ad89a36` (GREEN), confirmando que é o commit mais antigo — foi criado antes. A ordem está correta: teste falhando commitado primeiro, implementação commitada depois.
