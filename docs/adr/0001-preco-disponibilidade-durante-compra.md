# ADR 0001 — Revalidação de preço e disponibilidade antes da confirmação do pedido

**Status:** Aceita  
**Data:** 2026-11-29  
**Contexto:** Compra e Pedido

---

## Contexto

No intervalo entre o colecionador adicionar um NFT ao carrinho e tentar confirmar o pedido, o preço ou a disponibilidade desse NFT pode mudar. Enquanto isso ocorre, a cotação exibida no carrinho continua refletindo os dados anteriores — o colecionador está vendo valores que podem não existir mais.

A dor tem dois pontos de manifestação:

1. O resumo do carrinho exibe uma cotação desatualizada enquanto o colecionador ainda decide.
2. Ao tentar confirmar, a discrepância é descoberta tardiamente — o pedido não pode seguir, e o colecionador não entende o que mudou.

Isso leva a decisões tomadas com informação falsa e, no caso de esgotamento, à perda do NFT sem aviso prévio.

Fonte: RESEARCH.md — seções "Em que momento ela aparece" e "O que isso custa hoje".

---

## Decisão

Antes de habilitar a confirmação do pedido, o sistema solicita uma nova cotação à API. Se a cotação retornar preço diferente ou item indisponível, o sistema apresenta as diferenças ao colecionador antes de prosseguir. A confirmação só é permitida quando a cotação vigente está refletida no resumo exibido.

Quando um cupom está aplicado, o desconto é recalculado sobre o preço revalidado pela cotação.

---

## Fora de escopo

- Atualização em tempo real da cotação enquanto o carrinho está aberto (polling, websocket ou push).
- Reserva ou lock temporário do NFT durante a sessão de compra.
- Notificação proativa fora do fluxo de confirmação.

---

## Consequências

**Positivas**
- O colecionador nunca confirma um pedido com cotação desatualizada.
- Preço e disponibilidade exibidos na confirmação refletem o estado real no momento da ação.
- O cupom sempre incide sobre o preço corrente, não sobre um valor que não existe mais.

**Negativas**
- O fluxo de confirmação pode ser interrompido mesmo após o colecionador ter montado o carrinho.
- Se o NFT esgotou, não há como recuperar o item — o colecionador é bloqueado sem alternativa de substituição.
