# Spec — Revalidação de preço e disponibilidade durante a compra

**Bounded context:** Compra e Pedido  
**ADR de referência:** docs/adr/0001-preco-disponibilidade-durante-compra.md  
**Data:** 2026-11-29

---

## Contexto

O colecionador adiciona NFTs ao carrinho e, antes de confirmar o pedido, o sistema deve garantir que preço e disponibilidade ainda são válidos. A dor ocorre em dois momentos: enquanto o carrinho está aberto (cotação desatualizada exibida) e ao tentar confirmar (revalidação revela divergência).

**Termos do glossário:**
- **Carrinho:** espaço que reúne os NFTs e quantidades selecionados para compra.
- **Cotação:** cálculo atualizado dos valores, descontos, taxas e total antes da confirmação.
- **Cupom:** código aplicado à compra para obter um desconto, quando válido.

---

## Decisão

Enquanto o carrinho estiver aberto, refletir alterações de preço e disponibilidade recebidas via Socket.IO (`nft.updated`). Ao acionar a confirmação, revalidar via cotação da API e exibir todas as diferenças encontradas antes de permitir prosseguir. A confirmação exige nova aceitação explícita do colecionador sempre que houver qualquer alteração.

---

## Fora de escopo

- Reserva ou lock temporário do NFT durante a sessão.
- Notificação proativa fora do carrinho e do fluxo de confirmação.

---

## Critérios de aceitação (EARS)

**EA-01 — Ubíqua**  
O sistema SHALL sempre utilizar a cotação retornada pela API como referência para o total exibido ao colecionador antes da confirmação do pedido.

> _Origem (RESEARCH.md, "Em que momento ela aparece", ponto 2):_ "a revalidação antes do pagamento revela que o preço mudou ou a edição esgotou — o pedido não pode seguir com a cotação apresentada."

---

**EA-02 — Orientada a evento**  
WHEN o sistema receber o evento `nft.updated` com o carrinho aberto, o sistema SHALL atualizar imediatamente preço e disponibilidade exibidos no resumo do carrinho, sem exigir ação do colecionador.

> _Origem (RESEARCH.md, "Em que momento ela aparece", ponto 1):_ "o resumo exibido ainda reflete os dados anteriores — o colecionador está vendo uma cotação que não existe mais."  
> _Reforço (RESEARCH.md, "O que já foi tentado"):_ "nenhuma das alternativas disponíveis resolve o problema porque nenhuma notifica o colecionador proativamente enquanto ele ainda está decidindo."

---

**EA-03 — Orientada a estado**  
WHILE a cotação retornada pela API indicar qualquer alteração em relação ao resumo exibido no carrinho — seja diferença de preço ou mudança de disponibilidade — o sistema SHALL apresentar as diferenças ao colecionador e aguardar nova confirmação explícita antes de habilitar o prosseguimento.

> _Origem (RESEARCH.md, "O que isso custa hoje", item Retrabalho):_ "ao ser bloqueado com cotação desatualizada, o colecionador precisa entender o que mudou e decidir se ainda quer comprar pelo novo valor — ou abandonar o processo."

---

**EA-04 — Feature opcional**  
WHERE o carrinho contiver múltiplos NFTs e a cotação indicar alteração em apenas parte deles, o sistema SHALL identificar e sinalizar individualmente os itens com preço ou disponibilidade alterados, distinguindo-os dos itens sem alteração.

> _Origem (RESEARCH.md, "O que isso custa hoje", item Retrabalho):_ "o colecionador precisa entender o que mudou e decidir se ainda quer comprar pelo novo valor — ou abandonar o processo."

---

**EA-05 — Comportamento indesejado**  
O sistema SHALL NOT permitir a confirmação do pedido quando qualquer NFT no carrinho estiver marcado como indisponível na cotação retornada pela API.

> _Origem (RESEARCH.md, "O que isso custa hoje", item Oportunidade perdida):_ "no caso de esgotamento, não há como recuperar o item. O colecionador perde o NFT que queria, sem nenhum aviso antes do bloqueio."

---

## Cenários BDD

```gherkin
# BDD-01 — Preço muda via Socket.IO com carrinho aberto: resumo atualizado e nova confirmação exigida

Dado que o colecionador tem um NFT no carrinho com preço exibido de 0,45 ETH
E o carrinho está aberto
Quando o sistema recebe o evento nft.updated com o novo preço de 0,52 ETH para esse NFT
Então o sistema atualiza imediatamente o resumo do carrinho para 0,52 ETH
E quando o colecionador aciona a confirmação do pedido
Então o sistema apresenta a diferença entre o preço anterior (0,45 ETH) e o atual (0,52 ETH)
E aguarda nova confirmação explícita do colecionador antes de prosseguir
```

```gherkin
# BDD-02 — NFT esgotado: confirmação bloqueada com aviso (cenário de erro/limite)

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
