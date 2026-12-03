# Registro de revisão humana — PR #1: BDD-03 — cotação revalidada

**Revisor:** Ana
**Autor do PR:** Aninha-Silva
**Início da revisão:** 10:20

## Como eu li

- [x] Camada 1 — `git diff --stat`
- [ ] Camada 2 — rodei lint/teste locais
- [x] Camada 3 — separei arquivos de risco de negócio vs. arquivos triviais
- [x] Camada 4 — li as alterações dos arquivos relevantes

## Achados

1. **Onde:** `src/compra/carrinho/__tests__/CarrinhoPage.test.tsx`

   **O que:** O teste BDD-03 verifica se os valores revalidados são exibidos corretamente, mas utiliza valores já definidos no mock e não comprova o recálculo do desconto.

   **Bloqueia?** Não — Por quê: o teste cobre a apresentação dos valores, embora a regra de cálculo precise de cobertura em testes próprios.

2. **Onde:** `.github/workflows/ci.yml`

   **O que:** A alteração remove o job `dependency-review`, que analisava especificamente as dependências adicionadas em um PR.

   **Bloqueia?** Não — Por quê: o workflow mantém o `npm audit`, embora essa verificação não substitua a análise específica das dependências do PR.

## O que eu decidi NÃO reportar (e por quê)

- A inclusão de atributos `data-testid` no resumo do carrinho — são identificadores usados pelos testes e não alteram o comportamento apresentado ao usuário.
- A manutenção dos valores de subtotal, desconto, taxa e total no componente — as alterações analisadas não indicaram erro funcional nesses valores.

## Fim da revisão

**Horário do commit:** preencher depois com o horário real exibido pelo `git log`.
