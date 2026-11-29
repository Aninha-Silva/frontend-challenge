# ADR 0001 — Revalidação de preço e disponibilidade antes da confirmação do pedido

**Status:** Aceita  
**Data:** 2026-11-29  
**Contexto:** Compra e Pedido

---

## Contexto

No intervalo entre o colecionador adicionar um NFT ao carrinho e tentar confirmar o pedido, o preço ou a disponibilidade desse NFT pode mudar. Enquanto isso ocorre, a cotação exibida no carrinho continua refletindo os dados anteriores — o colecionador está vendo valores que podem não existir mais.

A dor tem dois pontos de manifestação:

1. **Enquanto o carrinho está aberto:** o resumo exibido ainda reflete os dados anteriores — o colecionador está vendo uma cotação que não existe mais.
2. **Ao tentar confirmar:** a revalidação antes do pagamento revela que o preço mudou ou a edição esgotou — o pedido não pode seguir com a cotação apresentada.

Nenhuma das alternativas disponíveis resolve o problema porque nenhuma notifica o colecionador proativamente enquanto ele ainda está decidindo.

Fonte: RESEARCH.md — seções "Em que momento ela aparece" e "O que já foi tentado".

---

## Decisão

**Enquanto o carrinho estiver aberto**, o sistema recebe o evento `nft.updated` via Socket.IO e atualiza imediatamente preço e disponibilidade exibidos no resumo do carrinho, sem exigir ação do colecionador.

**Quando o colecionador acionar a confirmação**, o sistema solicita uma nova cotação à API. Se a cotação retornar qualquer alteração — preço diferente ou item indisponível — o sistema apresenta as diferenças ao colecionador e aguarda nova confirmação explícita antes de prosseguir. A confirmação só é habilitada quando o colecionador aceitou o estado atual da cotação.

Quando um cupom está aplicado, o desconto é recalculado sobre o preço revalidado pela cotação, não sobre o preço anterior.

---

## Fora de escopo

- Reserva ou lock temporário do NFT durante a sessão de compra.
- Notificação proativa fora do carrinho e do fluxo de confirmação.

---

## Consequências

**Positivas**
- O colecionador é informado de alterações proativamente enquanto ainda decide, sem precisar recarregar a página.
- O colecionador nunca confirma um pedido com cotação desatualizada.
- Preço e disponibilidade exibidos na confirmação refletem o estado real no momento da ação.
- O cupom sempre incide sobre o preço corrente, não sobre um valor que não existe mais.

**Negativas**
- O fluxo de confirmação pode ser interrompido mesmo após o colecionador ter montado o carrinho.
- Se o NFT esgotou, não há como recuperar o item — o colecionador é bloqueado sem alternativa de substituição.
