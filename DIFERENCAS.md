# Diferenças entre os cenários originais e a implementação

Este arquivo registra o que foi acrescentado ou alterado em relação ao `CENARIOS-CUPOM.feature` durante a especificação e implementação da feature **cupom-no-carrinho**.

---

## 1. Cenário acrescentado — Cupom expirado

O `CENARIOS-CUPOM.feature` define três cenários: aplicar cupom válido, tentar aplicar inválido e remover. A palavra "expirado" não aparece.

A especificação acrescentou **cupom expirado como cenário P1 independente** (critérios CUPM-07 e CUPM-08), com mensagem distinta de "Cupom inválido". A separação foi justificada pela seção Carrinho do README, que cita "inválido ou expirado" como casos distintos.

O que foi criado além dos cenários originais:

- Mensagem "Cupom expirado" no componente `CupomInput` (distinta de "Cupom inválido")
- Handler MSW para o código `EXPIRADO` em `src/mocks/handlers/cotacao.ts`
- Teste unitário `shows "Cupom expirado" for tipo expirado error` em `CupomInput.test.tsx`
- Teste E2E `apply expired coupon shows Cupom expirado` em `carrinho-cupom.spec.ts`

---

## 2. Valor alterado — Total com taxa de rede

O `CENARIOS-CUPOM.feature` especifica dois totais concretos:

| Cenário original | Valor no feature file | Valor implementado |
|---|---|---|
| Aplicar cupom válido | `0.45 ETH` | `0.451 ETH` |
| Remover cupom aplicado | `0.5 ETH` | `0.501 ETH` |

A diferença é a **taxa de rede de 0.001 ETH** que a API de cotação inclui em todas as respostas. O fixture MSW foi construído com `taxaDeRede: '0.001'`, e os totais refletem a soma `subtotal − desconto + taxaDeRede`. Os testes E2E assertam os valores com taxa incluída.

O cenário original não previa essa parcela no total exibido.

---

## 3. Perguntas feitas durante a especificação

A `spec.md` registra três decisões que requereram confirmação do usuário (marcadas como "Decisão do usuário P1/P2/P3"):

- **P1** — Mensagens distintas para cupom inválido e expirado
- **P2** — Cupom persiste após atualização da página
- **P3** — Cupom permanece ativo e desconto é recalculado ao alterar itens

O usuário aprovou as três em bloco na mensagem de aprovação da spec: *"As decisões P1, P2 e P3 estão corretas."* A conversa daquela sessão foi compactada, portanto não é possível determinar pelos arquivos se foram apresentadas como perguntas explícitas ou como suposições propostas para confirmação. Nenhuma questão ficou em aberto: `spec.md` registra `Open questions: none`.
