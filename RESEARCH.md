<!--
  Artefato da SESSÃO 1 (Research). Isto NÃO é um documento de solução — se você escreveu
  a palavra "vamos construir" ou o nome de uma tecnologia neste arquivo, voltou cedo
  demais pro modo Plan. Feche esta sessão sem ter aberto um editor de código.

  Regra de sessão: abra um agente NOVO (ou `/clear`) só pra isto. Se ele tentar propor
  código ou arquitetura, pare e diga "ainda não, estamos só entendendo o problema".

  Ao final, este arquivo inteiro (não a conversa) é o que entra na sessão de Plan.
-->

# RESEARCH — Preço ou disponibilidade do NFT muda durante a compra

## Quem sente a dor

O colecionador que adicionou um ou mais NFTs ao carrinho e está no processo de decidir a compra — entre o momento em que reuniu os itens e o momento em que tenta confirmar o pedido.

Não há perfil nomeado além do papel descrito no desafio: "colecionador", a pessoa que descobre NFTs no catálogo e os seleciona para compra.

## Em que momento ela aparece

No intervalo entre adicionar um NFT ao carrinho e tentar confirmar a compra. O problema ocorre em dois pontos específicos:

1. **Enquanto o carrinho está aberto:** o preço ou a disponibilidade do NFT muda e o resumo exibido ainda reflete os dados anteriores — o colecionador está vendo uma cotação que não existe mais.
2. **Ao tentar confirmar:** a revalidação antes do pagamento revela que o preço mudou ou a edição esgotou — o pedido não pode seguir com a cotação apresentada.

Fonte: README, seções 3 (Carrinho e Pagamento) e 7 (cenário de mudança de preço/disponibilidade durante a navegação, passos 1–4).

## O que essa pessoa diria, com as próprias palavras

[reconstituição — não há citação real ou entrevista disponível]

> "Eu vi que estava 0,45 ETH, fui pro carrinho, e quando tentei comprar era outro valor. Não dá pra saber se o preço mudou ou se eu fiz algo errado."

[reconstituição — cenário de esgotamento]

> "Quando fui confirmar, o NFT já tinha esgotado. Mas no carrinho ainda aparecia como disponível. Não tinha como saber antes de tentar."

## O que isso custa hoje

Não há dados primários (sem entrevistas ou métricas coletadas). Os custos identificados a partir da descrição do problema no README:

- **Decisão tomada com informação falsa:** o colecionador escolheu comprar com base em preço ou disponibilidade que não existia mais no momento da confirmação. A escolha não pode ser honrada.
- **Oportunidade perdida:** no caso de esgotamento, não há como recuperar o item. O colecionador perde o NFT que queria, sem nenhum aviso antes do bloqueio.
- **Retrabalho:** ao ser bloqueado com cotação desatualizada, o colecionador precisa entender o que mudou e decidir se ainda quer comprar pelo novo valor — ou abandonar o processo.
- **Perda de confiança no preço exibido:** sem sinalização proativa, o colecionador não sabe se o valor no resumo é atual. Isso adiciona incerteza a cada sessão de compra.

A frequência com que preços mudam durante uma sessão e a taxa de abandono resultante não foram levantadas — são hipóteses que precisariam de dados operacionais para serem confirmadas.

## O que já foi tentado (se algo foi)

Sem dados primários de tentativas anteriores. As alternativas que um colecionador poderia tentar por conta própria no cenário atual:

- **Recarregar a página manualmente antes de confirmar:** verifica o estado atual, mas interrompe o fluxo e não oferece garantia — o preço pode mudar novamente entre o reload e a confirmação.
- **Concluir a compra o mais rápido possível:** reduz a janela de risco, mas não elimina o problema e transfere o ônus ao colecionador.

Nenhuma das alternativas disponíveis resolve o problema porque nenhuma notifica o colecionador proativamente enquanto ele ainda está decidindo.

## Ligação com a semana 5

Esta dor vive no **Contexto 2 — Compra e Pedido**, conforme identificado no GLOSSARIO.md da Semana 5.

Os termos do contexto diretamente envolvidos:

- **Carrinho:** onde o NFT fica enquanto o preço pode mudar.
- **Cotação:** o cálculo que fica desatualizado quando preço ou disponibilidade mudam antes da confirmação.

A fronteira com o **Contexto 1 — Descoberta e Catálogo** é relevante: o evento de mudança de preço ou disponibilidade tem origem no catálogo (o NFT foi atualizado), mas a dor é sentida no contexto de Compra, quando o colecionador já saiu do modo de descoberta e está decidindo.

---

## Checklist de saída da sessão de Research

- [ ] Não tem nenhuma palavra de solução técnica neste arquivo (nome de lib, de tabela, de
      endpoint). Se tiver, apague — isso é trabalho da sessão de Plan.
- [ ] Uma pessoa que não conhece o seu projeto consegue ler isto e entender o problema.
- [ ] Você conseguiria mostrar este arquivo pra pessoa que sente a dor e ela diria "é
      isso mesmo" — não "não é bem assim".
