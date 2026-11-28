# STATE

## Decisions

### AD-001
- **Decision**: `useCotacao` é a fonte canônica de precificação do carrinho — ativo sempre que o carrinho contém itens, com `cupom` como parâmetro opcional. Quando o carrinho está vazio, o hook é desabilitado e nenhuma chamada à cotação é feita. Nenhum mecanismo paralelo de precificação deve ser criado para o carrinho.
- **Reason**: README define Cotação como único recurso de precificação (subtotal, desconto, taxaDeRede, total). Dois caminhos de precificação — cotação com cupom e cálculo local sem cupom — criariam superfície de divergência e contradiriam o requisito de precisão ETH (CUPM-04 e README seção Carrinho).
- **Trade-off**: Toda view do carrinho com itens faz uma chamada à API de cotação mesmo sem cupom ativo, aumentando o volume de requisições. A consistência dos valores e a conformidade com o requisito de precisão ETH justificam o custo.
- **Scope**: Toda a tela do carrinho (`src/compra/carrinho/`) e qualquer feature futura que exiba resumo de precificação do carrinho. Features que implementem cotação devem usar ou estender `useCotacao`, não criar caminhos alternativos de precificação.
- **Date**: 2026-11-28
- **Status**: active

## Handoff

(vazio — nenhuma sessão pausada)
