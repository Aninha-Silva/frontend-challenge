# Contexto do projeto

Desafio Frontend — Marketplace de NFTs.

O projeto deve seguir os requisitos do README.md. Não invente funcionalidades nem tecnologias fora do escopo.

## Glossário do domínio

# Glossário — Marketplace de NFTs

## Contexto 1 — Descoberta e Catálogo
**Pasta prevista:** `src/catalogo/`

- **NFT:** item digital apresentado para descoberta e consulta no catálogo.
- **Busca:** recurso usado pelo colecionador para localizar NFTs.
- **Favoritos:** NFTs salvos pelo colecionador para consultar posteriormente.

## Contexto 2 — Compra e Pedido
**Pasta prevista:** `src/compra/`

- **Carrinho:** espaço que reúne os NFTs e quantidades selecionados para compra.
- **Cupom:** código aplicado à compra para obter um desconto, quando válido.
- **Cotação:** cálculo atualizado dos valores, descontos, taxas e total antes da confirmação.

## Palavra com sentidos diferentes — Preço

- **No Catálogo:** preço é o valor anunciado para um NFT.
- **Na Compra:** preço é o valor revalidado para concluir a compra, considerando possíveis alterações, descontos e taxas.

## Relação entre os contextos

No fluxo de Compra, preço e disponibilidade dos NFTs devem ser revalidados antes da confirmação do pedido, conforme a cotação da API.
