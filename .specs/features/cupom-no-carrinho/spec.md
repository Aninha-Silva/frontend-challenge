# Cupom no Carrinho — Especificação

**Approved**: 2026-11-28 - user: "Aprovo a especificação revisada. As decisões P1, P2 e P3 estão corretas, e estou de acordo com o tratamento de falha de API descrito."

## Problem Statement

O colecionador não pode aplicar descontos na compra de NFTs sem um mecanismo de cupom. Esta funcionalidade permite inserir um código de cupom na tela do carrinho, obter da API de cotação o valor do desconto e refletir o resumo atualizado — ou receber mensagem clara quando o código não existe ou está expirado. O cupom precisa sobreviver a alterações de itens e recarregamentos de página para não frustrar o colecionador no meio do fluxo de compra.

## Goals

- [ ] Colecionador aplica um cupom válido e vê o desconto e o total atualizados no resumo do carrinho.
- [ ] Colecionador remove o cupom aplicado e o resumo retorna ao total sem desconto.
- [ ] Colecionador recebe mensagem distinta para cupom inexistente ("Cupom inválido") e para cupom vencido ("Cupom expirado").
- [ ] Cupom aplicado persiste após atualização da página.
- [ ] Desconto é recalculado pela API quando o colecionador altera itens do carrinho com cupom ativo.

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
| ------- | ------ |
| Revalidação de cupom na tela de Pagamento | Pertence à spec da tela de Pagamento; o README menciona revalidação antes da confirmação do pedido, que é um passo posterior ao carrinho |
| Listagem ou descoberta de cupons disponíveis | README não prevê essa funcionalidade |
| Múltiplos cupons simultâneos por compra | README e cenários não sugerem suporte a mais de um cupom; histórias cobrem apenas um cupom por vez |
| Criação, gestão ou expiração de cupons (admin) | Fora do escopo do frontend challenge |
| Cupom na tela de Detalhes do NFT | Cupom é aplicado somente no contexto do carrinho |

---

## Assumptions & Open Questions

Every ambiguity is resolved or recorded here — nothing is left silently unclear.

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --------------------- | -------------- | --------- | ---------- |
| Mensagens de erro distintas para inválido e expirado | "Cupom inválido" para código inexistente; "Cupom expirado" para código vencido | Decisão do usuário P1: README cita ambos os casos explicitamente; mensagem específica orienta o colecionador | y |
| Cupom persiste após atualização da página | Sim — persiste na mesma camada de persistência do carrinho | Decisão do usuário P2: README garante persistência do carrinho após refresh; cupom é parte do estado do carrinho | y |
| Cupom permanece ativo após alteração de itens | Sim — código é mantido e cotação recalcula com o novo estado do carrinho | Decisão do usuário P3: faz parte do fluxo natural de compra sem forçar reaplicação | y |
| Comportamento em falha de rede durante operação de cupom | Exibe mensagem de erro genérica; não aplica o cupom; estado anterior é preservado | Derivado do README seção 4: "recuperação de falhas sem duplicar operações" e "estados de erro" obrigatórios | n |

**Open questions:** none — todas resolvidas ou registradas acima.

---

## User Stories

### P1: Aplicar cupom válido ⭐ MVP

**User Story**: As a colecionador, I want to apply a coupon code in my cart so that I can see the discount reflected in the order summary before confirming my purchase.

**Why P1**: Comportamento central da funcionalidade — sem isso o cupom não existe como recurso.

**Acceptance Criteria**:
1. WHEN the colecionador submits a non-empty coupon code THEN the system SHALL call the cotação API with the coupon code and the current cart items.
2. WHEN the cotação API returns a valid coupon THEN the system SHALL display the coupon code, the discount amount in ETH, and the updated total in the cart summary.
3. WHILE a valid coupon is applied the system SHALL display a control to allow the colecionador to remove the coupon.
4. The system SHALL represent discount amounts as decimal ETH strings as returned by the cotação API, without client-side floating-point arithmetic.

**Independent Test**: Adicionar NFT de 0.5 ETH ao carrinho → inserir "DESCONTO10" → verificar que o resumo exibe desconto de 0.05 ETH e total de 0.45 ETH conforme retorno da cotação.

---

### P1: Tratar cupom inválido ⭐ MVP

**User Story**: As a colecionador, I want to receive a clear error message when my coupon code does not exist so that I know to try a different code.

**Why P1**: Exigido pelo README ("código inválido ou expirado"); cenário explícito no feature file.

**Acceptance Criteria**:
1. IF the cotação API returns that the coupon code does not exist THEN the system SHALL display the message "Cupom inválido" and SHALL NOT apply any discount.
2. IF the cotação API returns that the coupon code does not exist THEN the system SHALL preserve the coupon input field with the submitted code for the colecionador to correct.

**Independent Test**: Inserir "INVALIDO" → verificar que "Cupom inválido" é exibido e nenhum desconto aparece no resumo do carrinho.

---

### P1: Tratar cupom expirado ⭐ MVP

**User Story**: As a colecionador, I want to receive a distinct error message when my coupon has expired so that I understand it once existed but is no longer valid.

**Why P1**: README cita "inválido ou expirado" como casos distintos; Decisão P1 do usuário exige mensagens diferentes para cada caso.

**Acceptance Criteria**:
1. IF the cotação API returns that the coupon code is expired THEN the system SHALL display the message "Cupom expirado" and SHALL NOT apply any discount.
2. IF the cotação API returns that the coupon code is expired THEN the system SHALL preserve the coupon input field with the submitted code for the colecionador to correct.

**Independent Test**: Usar um código de cupom expirado nos fixtures MSW → verificar que "Cupom expirado" é exibido e é diferente da mensagem exibida para cupom inválido.

---

### P1: Remover cupom aplicado ⭐ MVP

**User Story**: As a colecionador, I want to remove an applied coupon so that the cart total returns to the full price without discount.

**Why P1**: Cenário explícito no feature file; controle essencial para o colecionador mudar de ideia.

**Acceptance Criteria**:
1. WHEN the colecionador activates the remove control THEN the system SHALL clear the applied coupon and call the cotação API without a coupon code.
2. WHEN the cotação API responds after coupon removal THEN the system SHALL update the cart summary to show the total without discount.

**Independent Test**: Aplicar cupom válido → ativar remoção → verificar que o desconto desaparece e o total volta ao valor original.

---

### P1: Feedback de carregamento durante operações de cupom ⭐ MVP

**User Story**: As a colecionador, I want visual feedback while the coupon is being processed so that I know the system is working and avoid submitting the same request twice.

**Why P1**: README exige estado de carregamento para operações dependentes de API e "recuperação de falhas sem duplicar operações".

**Acceptance Criteria**:
1. WHILE the cotação API call for coupon validation is in progress the system SHALL show a loading state on the apply control and SHALL disable the coupon input field.
2. WHILE the cotação API call for coupon removal is in progress the system SHALL show a loading state on the remove control.

**Independent Test**: Simular latência na cotação via MSW → inserir código → verificar que o controle de aplicação exibe loading e o input permanece desabilitado até a resposta chegar.

---

### P1: Tratar falha de API durante operações de cupom ⭐ MVP

**User Story**: As a colecionador, I want an error message when coupon validation or removal fails due to a network or server error so that I can retry without losing my cart state.

**Why P1**: README seção 4: "recuperação de falhas sem duplicar operações" e "estados de carregamento, vazio, erro, sucesso" são obrigatórios.

**Acceptance Criteria**:
1. IF the cotação API call fails during coupon validation THEN the system SHALL display an error message indicating that validation failed and SHALL NOT apply the coupon.
2. IF the cotação API call fails during coupon validation THEN the system SHALL preserve the previous cart state and SHALL allow the colecionador to retry.
3. IF the cotação API call fails during coupon removal THEN the system SHALL display an error message and SHALL preserve the currently applied coupon.

**Independent Test**: Simular falha de rede via MSW durante aplicação e durante remoção → verificar em cada caso que mensagem de erro é exibida e o estado anterior do carrinho é preservado.

---

### P2: Persistência do cupom após atualização da página

**User Story**: As a colecionador, I want my applied coupon to be restored when I reload the page so that I don't lose my discount unexpectedly.

**Why P2**: Decisão P2 do usuário; README garante persistência do carrinho após refresh; cupom é parte do estado do carrinho.

**Acceptance Criteria**:
1. The system SHALL persist the applied coupon code in the same storage layer as the cart state.
2. WHEN the page is reloaded with a previously persisted coupon code THEN the system SHALL restore the coupon code and call the cotação API to verify the discount.
3. IF the cotação API returns that the previously persisted coupon is no longer valid upon page reload THEN the system SHALL display the appropriate error message and SHALL clear the persisted coupon code.

**Independent Test**: Aplicar cupom → recarregar a página → verificar que cupom e desconto são restaurados; usar cupom expirado nos fixtures e recarregar → verificar que "Cupom expirado" é exibido e o código é removido.

---

### P2: Recálculo do cupom ao alterar itens do carrinho

**User Story**: As a colecionador, I want my coupon to remain active and the discount to be recalculated when I change cart items so that I don't have to re-apply the coupon after each quantity adjustment.

**Why P2**: Decisão P3 do usuário; garante experiência fluida sem forçar reaplicação a cada ajuste de quantidade ou remoção de item.

**Acceptance Criteria**:
1. WHILE a coupon is applied, WHEN the colecionador changes item quantities or removes items from the cart THEN the system SHALL keep the coupon active and call the cotação API with the updated cart and the existing coupon code.
2. WHILE a coupon is applied, WHEN the cotação API responds to a cart change THEN the system SHALL update the discount amount and total in the cart summary to reflect the recalculated values.

**Independent Test**: Aplicar cupom válido → alterar a quantidade de um item → verificar que o cupom permanece ativo e o resumo reflete o desconto recalculado pela cotação com o novo subtotal.

---

## Requirement Traceability

Each requirement gets a unique ID for tracking across design, tasks, and validation.

| Requirement ID | Story | Phase | Status |
| -------------- | ----- | ----- | ------ |
| CUPM-01 | P1: Aplicar cupom válido | Design | Pending |
| CUPM-02 | P1: Aplicar cupom válido | Design | Pending |
| CUPM-03 | P1: Aplicar cupom válido | Design | Pending |
| CUPM-04 | P1: Aplicar cupom válido | Design | Pending |
| CUPM-05 | P1: Tratar cupom inválido | Design | Pending |
| CUPM-06 | P1: Tratar cupom inválido | Design | Pending |
| CUPM-07 | P1: Tratar cupom expirado | Design | Pending |
| CUPM-08 | P1: Tratar cupom expirado | Design | Pending |
| CUPM-09 | P1: Remover cupom aplicado | Design | Pending |
| CUPM-10 | P1: Remover cupom aplicado | Design | Pending |
| CUPM-11 | P1: Feedback de carregamento | Design | Pending |
| CUPM-12 | P1: Feedback de carregamento | Design | Pending |
| CUPM-13 | P1: Tratar falha de API | Design | Pending |
| CUPM-14 | P1: Tratar falha de API | Design | Pending |
| CUPM-15 | P1: Tratar falha de API | Design | Pending |
| CUPM-16 | P2: Persistência após refresh | Design | Pending |
| CUPM-17 | P2: Persistência após refresh | Design | Pending |
| CUPM-18 | P2: Persistência após refresh | Design | Pending |
| CUPM-19 | P2: Recálculo ao alterar itens | Design | Pending |
| CUPM-20 | P2: Recálculo ao alterar itens | Design | Pending |

**ID format:** `CUPM-NN`

**Status values:** Pending → In Design → In Tasks → Implementing → Verified

**Coverage:** 20 total, 0 mapped to tasks, 20 unmapped ⚠️

---

## Sources

- README.md, seção Carrinho — define aplicação e remoção de cupom, tratamento de código inválido ou expirado, persistência do carrinho após refresh e precisão de valores ETH
- README.md, seção Pagamento e confirmação — referência para revalidação de cupom no checkout (fora do escopo desta spec)
- README.md, seção Contratos REST, recurso Cotação — API que valida o cupom e retorna desconto, taxas e total (fato, não suposição)
- README.md, seção Integração e estado, seção 4 — "recuperação de falhas sem duplicar operações" e "estados de carregamento, vazio, erro, sucesso"
- README.md, seção Mocking com MSW — cenários determinísticos: cupom inválido ou expirado
- README.md, seção Testes com Playwright, item 5 — carrinho, cupom e persistência após refresh/login
- CENARIOS-CUPOM.feature — três cenários de comportamento esperado (aplicar válido, inválido, remover)
- GLOSSARIO.md — definições de Cupom e Cotação no contexto Compra e Pedido (`src/compra/`)

---

## Success Criteria

How we know the feature is successful:

- [ ] Colecionador aplica "DESCONTO10" (10%) em carrinho com NFT de 0.5 ETH e vê desconto de 0.05 ETH e total de 0.45 ETH.
- [ ] Colecionador recebe "Cupom inválido" ao usar código inexistente e "Cupom expirado" ao usar código vencido — mensagens distintas, confirmadas por testes E2E separados.
- [ ] Colecionador remove o cupom e o resumo volta ao total sem desconto.
- [ ] Cupom persiste após reload da página e é revalidado via cotação na restauração.
- [ ] Desconto é recalculado ao alterar quantidade de itens com cupom ativo.
- [ ] Precisão ETH preservada: valores exibidos são strings decimais retornadas pela API.
