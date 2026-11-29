# Spec — Revalidação de preço e disponibilidade durante a compra

**Bounded context:** Compra e Pedido  
**ADR de referência:** docs/adr/0001-preco-disponibilidade-durante-compra.md  
**Data:** 2026-11-29

---

## Contexto

O colecionador adiciona NFTs ao carrinho e, antes de confirmar o pedido, o sistema deve garantir que preço e disponibilidade ainda são válidos. A cotação exibida no carrinho pode ter envelhecido — o problema não é o carrinho em si, mas confirmar um pedido com base em valores que não existem mais.

**Termos do glossário relevantes:**
- **Carrinho:** espaço que reúne os NFTs e quantidades selecionados para compra.
- **Cotação:** cálculo atualizado dos valores, descontos, taxas e total antes da confirmação.
- **Cupom:** código aplicado à compra para obter um desconto, quando válido.

---

## Decisão

Revalidar preço e disponibilidade via cotação da API no momento em que o colecionador aciona a confirmação. Exibir diferenças encontradas antes de prosseguir. Bloquear a confirmação quando qualquer item estiver indisponível.

---

## Fora de escopo

- Atualização em tempo real enquanto o carrinho está aberto.
- Reserva ou lock de NFT durante a sessão.
- Notificação proativa fora do fluxo de confirmação.

---

## Critérios de aceitação (EARS)

**EA-01 — Ubíqua**  
O sistema SHALL sempre utilizar a cotação retornada pela API como base para o total exibido ao colecionador antes da confirmação do pedido.

**EA-02 — Orientada a evento**  
WHEN o colecionador aciona a confirmação do pedido, o sistema SHALL solicitar uma nova cotação à API antes de prosseguir.

**EA-03 — Orientada a estado**  
WHILE a cotação retornada indica preço diferente do valor exibido no carrinho, o sistema SHALL apresentar o novo valor ao colecionador e aguardar nova ação antes de habilitar a confirmação.

**EA-04 — Feature opcional**  
WHERE um cupom está aplicado ao carrinho, o sistema SHALL recalcular o desconto sobre o preço revalidado pela cotação, não sobre o preço anterior.

**EA-05 — Comportamento indesejado**  
O sistema SHALL NOT permitir a confirmação do pedido quando qualquer NFT no carrinho estiver marcado como indisponível na cotação retornada pela API.

---

## Cenários BDD

```gherkin
# BDD-01 — Preço mudou: colecionador vê novo valor antes de confirmar

Dado que o colecionador tem um NFT no carrinho com preço exibido de 0,45 ETH
E o preço desse NFT foi atualizado para 0,52 ETH antes da confirmação
Quando o colecionador aciona a confirmação do pedido
Então o sistema exibe o novo preço de 0,52 ETH no resumo
E o sistema aguarda nova confirmação do colecionador antes de prosseguir
```

```gherkin
# BDD-02 — NFT esgotado: confirmação bloqueada com aviso

Dado que o colecionador tem um NFT no carrinho
E esse NFT esgotou antes de o colecionador acionar a confirmação
Quando o colecionador aciona a confirmação do pedido
Então o sistema exibe uma mensagem informando que o item está indisponível
E o sistema não permite prosseguir com a confirmação do pedido
```

```gherkin
# BDD-03 — Cupom aplicado: desconto recalculado sobre preço revalidado

Dado que o colecionador tem um NFT no carrinho com preço exibido de 1,00 ETH
E um cupom de 10% de desconto está aplicado ao carrinho
E o preço desse NFT foi revalidado pela cotação para 1,20 ETH
Quando o colecionador aciona a confirmação do pedido
Então o sistema recalcula o desconto do cupom sobre 1,20 ETH
E o total exibido reflete o desconto de 10% sobre o preço revalidado (0,12 ETH de desconto)
```
