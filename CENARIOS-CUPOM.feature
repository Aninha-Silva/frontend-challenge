Funcionalidade: Aplicação e remoção de cupom no carrinho

  Cenário: Aplicar cupom válido
    Dado que o colecionador possui um NFT de 0.5 ETH no carrinho
    Quando aplica o cupom "DESCONTO10" válido de 10%
    Então o resumo deve apresentar o desconto de 0.05 ETH
    E o total deve ser 0.45 ETH

  Cenário: Tentar aplicar cupom inválido
    Dado que o colecionador possui um NFT de 0.5 ETH no carrinho
    Quando aplica o cupom "INVALIDO"
    Então o sistema deve informar que o cupom é inválido
    E o desconto não deve ser aplicado

  Cenário: Remover cupom aplicado
    Dado que o colecionador possui um cupom válido aplicado
    Quando remove o cupom do carrinho
    Então o desconto deve ser removido
    E o total deve voltar a ser 0.5 ETH
