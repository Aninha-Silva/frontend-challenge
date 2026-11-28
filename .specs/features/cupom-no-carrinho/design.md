# Cupom no Carrinho — Design

**Spec**: `.specs/features/cupom-no-carrinho/spec.md`
**Status**: Approved — 2026-11-28 - user: "Pode aprovar o Design e avançar para Tasks."

---

## Contexto e restrições

Projeto greenfield: `src/` ainda não existe. Este design é o primeiro a estabelecer convenções para `src/compra/`. Todos os itens marcados como **[proposta]** não estão confirmados no README e devem ser revisados antes de Tasks.

**Stack obrigatória relevante:** React · TypeScript · TanStack Query · TanStack Router · Axios · MSW · Tailwind CSS · shadcn/ui · Playwright (README seção 2).

**Decisão de projeto ativa:** AD-001 — `useCotacao` é a fonte canônica de precificação do carrinho quando há itens; nenhum mecanismo paralelo de precificação deve existir.

---

## Architecture Overview

`useCotacao` é um `useQuery` habilitado sempre que o carrinho contém itens (AD-001). O código de cupom é o único parâmetro que o cliente passa para a cotação — **[proposta]** o servidor resolve os itens do carrinho via sessão autenticada, sem o cliente enviá-los. Quando `couponCode` muda (aplicar ou remover), o query key muda e o TanStack Query dispara automaticamente uma nova requisição.

```mermaid
sequenceDiagram
    participant U as Colecionador
    participant CI as CupomInput
    participant UC as useCupom
    participant UQ as useCotacao (TQ useQuery)
    participant AX as Axios / cotacaoApi
    participant API as Cotação API (MSW)

    Note over UQ: Ativo quando carrinho tem itens — carrega precificação base ao montar (AD-001)

    U->>CI: Submete código "DESCONTO10"
    CI->>UC: setCouponCode("DESCONTO10")
    UC->>UC: Persiste em storage [proposta: localStorage]
    UC-->>UQ: couponCode muda → query key muda
    UQ->>AX: fetchCotacao({ cupom: "DESCONTO10" })
    AX->>API: [proposta: GET /api/cotacao?cupom=DESCONTO10]
    API-->>AX: [proposta: 200 { subtotal, desconto, taxaDeRede, total, cupom }]
    AX-->>UQ: CotacaoResponse
    UQ-->>CI: isLoading=false · cupom aplicado
    UQ-->>CartSummary: subtotal · desconto · taxaDeRede · total

    Note over U,API: Remoção: setCouponCode(null) → query key muda → cotação sem cupom
    Note over U,API: Erro de cupom: [proposta] API sinaliza tipo → CupomInput exibe "Cupom inválido" ou "Cupom expirado"
    Note over U,API: Alteração de itens: mutations do carrinho invalidam ['cotacao'] → useCotacao refaz a chamada
```

**Regra de onde a lógica roda:** a cotação e o desconto são calculados inteiramente no servidor (MSW). O cliente só renderiza os valores retornados pela API — zero aritmética de ponto flutuante no cliente (CUPM-04).

---

## Code Reuse Analysis

### Existing Components to Leverage

Projeto greenfield. Não há código existente em `src/`. O design estabelece as convenções iniciais de `src/compra/`.

| O que reutilizar | Fonte | Como |
| ---------------- | ----- | ---- |
| Componentes de UI (Input, Button, Badge) | shadcn/ui (obrigatório no README) | Compor `CupomInput` a partir de primitivos shadcn/ui |
| Estilização | Tailwind CSS (obrigatório no README) | Utilitários de classe em todos os componentes |
| Padrão de `useQuery` | TanStack Query (obrigatório no README) | `useCotacao` segue o padrão de hooks de leitura do projeto |
| Instância Axios | A ser criada em `src/lib/axios.ts` | `cotacaoApi` importa a instância compartilhada |
| Handlers MSW | `src/mocks/handlers/` | Handler de cotação coexiste com handlers de carrinho e sessão |

### Integration Points

| Sistema | Como se conecta |
| ------- | --------------- |
| Carrinho (mutations de item) | Mutations do carrinho chamam `queryClient.invalidateQueries({ queryKey: ['cotacao'] })` para disparar recálculo (CUPM-19/20) |
| Sessão / autenticação | **[proposta]** A cotação API resolve os itens do carrinho via sessão autenticada — o cliente não os envia. A confirmar ao definir o contrato REST da cotação. |
| TanStack Router | `CartPage` (rota do carrinho) é onde `useCupom` e `useCotacao` são montados |

---

## Components

### `CupomInput`

- **Purpose**: Captura e exibe o estado do cupom na interface — input + botão Aplicar quando sem cupom; código aplicado + controle Remover quando com cupom; mensagem de erro contextual.
- **Location**: `src/compra/carrinho/components/CupomInput.tsx`
- **Interfaces**:
  - Props recebidas de `CartPage` (ou componente pai que chama os hooks):
    - `couponCode: string | null` — código atualmente aplicado
    - `isLoading: boolean` — `true` enquanto cotação está em curso
    - `error: CotacaoErro | null` — erro de validação ou de rede
    - `onApply: (code: string) => void` — disparado ao submeter o campo
    - `onRemove: () => void` — disparado ao acionar o controle de remoção
  - Estado local:
    - `inputValue: string` — valor digitado no campo (não sincronizado com `couponCode` — controlado apenas localmente)
- **Dependencies**: shadcn/ui Input · Button · Badge (ou equivalentes); Tailwind CSS
- **Reuses**: primitivos shadcn/ui; sem lógica de negócio — toda ela fica nos hooks

**Estados da UI derivados das props:**

| Estado | Condição | O que renderiza | CUPM |
| ------ | --------- | --------------- | ---- |
| Sem cupom, ocioso | `couponCode = null`, `!isLoading`, `!error` | Input + botão "Aplicar" habilitado | — |
| Validando | `isLoading = true` (sem cupom) | Botão "Aplicar" com loading; input desabilitado | 11 |
| Cupom aplicado | `couponCode != null`, `!isLoading` | Código exibido + controle "Remover" | 03 |
| Removendo | `isLoading = true` (com cupom) | Controle "Remover" com loading | 12 |
| Erro de cupom inválido | `error` com `tipo = 'invalido'` | "Cupom inválido"; input com código submetido preservado | 05, 06 |
| Erro de cupom expirado | `error` com `tipo = 'expirado'` | "Cupom expirado"; input com código submetido preservado | 07, 08 |
| Erro de rede / servidor | `error` sem `tipo` reconhecido | Mensagem genérica de falha + retry disponível | 13, 14 |

> O campo `tipo` no erro é uma **[proposta]** de contrato — ver seção Error Handling Strategy. A lógica de exibição do componente depende de um campo discriminador no erro, qualquer que seja a forma que o contrato final adote.

---

### `useCupom`

- **Purpose**: Gerencia o estado do código de cupom com persistência entre reloads — única fonte de verdade para `couponCode`.
- **Location**: `src/compra/carrinho/hooks/useCupom.ts`
- **Interfaces**:
  - Retorna `{ couponCode: string | null; setCouponCode: (code: string | null) => void }`
  - `setCouponCode(code)` → persiste em storage e atualiza estado React
  - `setCouponCode(null)` → limpa persistência e estado (remoção ou cupom inválido no reload)
  - Lê do storage na montagem e restaura `couponCode` (CUPM-16, CUPM-17)
- **Dependencies**: **[proposta]** `localStorage`, chave `'compra:cupom'` · React `useState` + `useEffect`
- **Reuses**: nenhum existente (hook novo, primeiro do contexto `compra`)

> **[proposta]** `localStorage` é a opção sugerida pelo README ("persistência local é permitida para sustentar refresh"). O mecanismo final deve ser o mesmo usado pela estratégia global de persistência do carrinho — a alinhar antes de Tasks. Se a estratégia global usar outro mecanismo (ex.: `sessionStorage`, cookie de sessão), `useCupom` deve acompanhá-la.

---

### `useCotacao`

- **Purpose**: Hook TanStack Query — fonte canônica de precificação do carrinho (AD-001). Busca precificação com ou sem cupom; expõe estados de loading, data e erro para os componentes consumidores.
- **Location**: `src/compra/carrinho/hooks/useCotacao.ts`
- **Interfaces**:
  - Recebe `couponCode: string | null`
  - Retorna `{ data: CotacaoResponse | undefined; error: CotacaoErro | Error | null; isLoading: boolean; isError: boolean }`
  - `useQuery({ queryKey: ['cotacao', couponCode], queryFn: () => cotacaoApi(couponCode) })`
- **Dependencies**: TanStack Query `useQuery` · `cotacaoApi`
- **Reuses**: padrão `useQuery` a ser adotado pelo projeto

**Harmonização com AD-001 — carrinho com itens vs vazio:**

AD-001 diz que `useCotacao` é a fonte canônica *quando o carrinho tem itens*. A implementação disso é o flag `enabled`:

```
enabled: cartItemCount > 0
```

- **Carrinho com itens:** hook ativo → cotação chamada → resumo de precificação exibido.
- **Carrinho vazio:** hook desabilitado → nenhuma chamada → resumo não é calculado (não há itens, não há preço a apresentar).

Isso é consistente com AD-001: "nenhum mecanismo paralelo" não significa "chamar mesmo sem itens" — significa que, quando há itens, `useCotacao` é a única fonte de precificação.

**Comportamento reativo (CUPM-01, CUPM-09, CUPM-19):**

```
couponCode: null    → queryKey: ['cotacao', null]        → cotação sem cupom (precificação base)
couponCode: 'CODE'  → queryKey: ['cotacao', 'CODE']      → cotação com cupom
Mutation de item    → invalidateQueries(['cotacao'])      → refaz cotação com couponCode atual
```

**Tratamento de erros no hook:**

| Resposta da API | O hook expõe | O componente recebe |
| --------------- | ------------ | ------------------- |
| Sucesso | `data: CotacaoResponse` | desconto e total atualizados |
| Erro de cupom inválido **[proposta]** | `error` com campo discriminador `tipo: 'invalido'` | "Cupom inválido" via `CupomInput` |
| Erro de cupom expirado **[proposta]** | `error` com campo discriminador `tipo: 'expirado'` | "Cupom expirado" via `CupomInput` |
| Falha de rede / 5xx | `error` sem campo `tipo` reconhecido | Mensagem genérica + retry |

A distinção entre erro de cupom e erro de rede é feita verificando se o erro carrega um campo discriminador com valor reconhecido — independente do status HTTP exato. Isso desacopla o componente do contrato HTTP e permite ajustar o contrato sem alterar a UI.

---

### `cotacaoApi`

- **Purpose**: Função de transporte — envolve a chamada Axios à API de cotação e transforma a resposta no tipo esperado pelo hook.
- **Location**: `src/compra/api/cotacao.ts`
- **Interfaces**:
  - `cotacaoApi(couponCode: string | null): Promise<CotacaoResponse>`
  - **[proposta]** Converte a resposta de erro da API — quando ela carrega um campo discriminador de cupom — em `CotacaoErro`; deixa outros erros propagarem como `Error` padrão
- **Dependencies**: instância Axios do projeto (`src/lib/axios.ts`) · tipos `CotacaoResponse` e `CotacaoErro`
- **Reuses**: instância Axios compartilhada (a criar)

> **[proposta]** Endpoint: chamada HTTP à cotação com `cupom` como parâmetro opcional. A forma exata (método HTTP, URL, se cupom vai em query string ou body) é uma decisão de contrato REST a confirmar antes de Tasks. A opção `GET` com query string é sugerida por ser uma operação de leitura; `POST` com body é alternativa se o contrato exigir envio de itens.

---

### Handler MSW — cotação

- **Purpose**: Simula a API de cotação com cenários determinísticos para desenvolvimento, demo e testes Playwright.
- **Location**: `src/mocks/handlers/cotacao.ts`
- **Cenários obrigatórios** (README seção Mocking):
  - Sem cupom — retorna precificação base (cenário padrão)
  - Cupom válido (`DESCONTO10`) — retorna precificação com desconto
  - **[proposta]** Cupom inválido — retorna resposta de erro com campo discriminador `tipo: 'invalido'`
  - **[proposta]** Cupom expirado — retorna resposta de erro com campo discriminador `tipo: 'expirado'`
  - Falha de rede / latência variável — para testar CUPM-11/13 (configurável via MSW)
- **Dependencies**: MSW handler API · estado em memória do mock de carrinho
- **Reuses**: estado compartilhado de mock do carrinho (a ser definido com o módulo de mocks do projeto)

> Os cenários de erro dependem do contrato de resposta a confirmar — o campo discriminador e o status HTTP são **[proposta]** até que o contrato REST seja definido.

---

## Data Models

### `CotacaoResponse`

```typescript
// Todos os valores monetários são strings decimais ETH — nunca number (CUPM-04)
interface CotacaoResponse {
  subtotal: string       // ex.: "0.5"
  desconto: string       // ex.: "0.05" (ou "0" quando sem cupom)
  taxaDeRede: string     // ex.: "0.001"
  total: string          // ex.: "0.451"
  cupom: {
    code: string         // ex.: "DESCONTO10"
    percentual: number   // ex.: 10
  } | null
}
```

### `CotacaoErro`

```typescript
// Discriminador de erro de validação de cupom — distinto de Error de rede
// [proposta] campo `tipo` como mecanismo de discriminação; nome e formato a confirmar com contrato REST
interface CotacaoErro {
  tipo: 'invalido' | 'expirado'
}
```

> **[proposta]** O campo `tipo` é o mecanismo sugerido para distinguir "Cupom inválido" de "Cupom expirado". A forma exata como a API embute esse discriminador (campo no corpo de erro, header, código HTTP separado) é uma decisão de contrato a confirmar. O que é fixo pelo spec: a UI precisa distinguir os dois casos (CUPM-05 vs CUPM-07).

---

## Error Handling Strategy

| Cenário de erro | Como a API sinaliza **[proposta]** | Como o hook trata | O que o colecionador vê |
| --------------- | ---------------------------------- | ----------------- | ----------------------- |
| Cupom não existe | Resposta de erro com `tipo: 'invalido'` | `error` com discriminador detectado | "Cupom inválido" (CUPM-05) |
| Cupom expirado | Resposta de erro com `tipo: 'expirado'` | `error` com discriminador detectado | "Cupom expirado" (CUPM-07) |
| Falha de rede | Sem resposta / timeout | `error` sem discriminador | Mensagem genérica + retry (CUPM-13) |
| Erro de servidor | Resposta de erro sem discriminador de cupom | `error` sem discriminador | Mensagem genérica + retry (CUPM-13) |
| Falha durante remoção | Qualquer cenário acima | `error`; `couponCode` não alterado | Mensagem de erro; cupom preservado (CUPM-15) |
| Cupom inválido no reload | Resposta de erro com discriminador | `error`; `useCupom` limpa o storage | "Cupom inválido/expirado"; código removido (CUPM-18) |

**Regra de preservação de estado:** o `couponCode` em `useCupom` só é modificado em duas situações — submit explícito (apply/remove) e limpeza após cupom inválido/expirado no reload (CUPM-18). Erros de rede **nunca** limpam o `couponCode` (CUPM-14).

---

## Risks & Concerns

| Concern | Impacto | Mitigação |
| ------- | ------- | --------- |
| Precisão ETH: se qualquer camada converter `string` para `number`, `0.1 + 0.2 ≠ 0.3` | Valor errado exibido ao colecionador (viola CUPM-04) | Tipos TypeScript usam `string`; linting/review impede `parseFloat`/`Number()` em valores ETH; Playwright valida os valores do cenário base |
| Escopo do `useCotacao`: uma spec futura de resumo do carrinho pode criar hook paralelo de precificação, violando AD-001 silenciosamente | Dois preços divergentes na mesma tela | AD-001 registrado em STATE.md; specs futuras do carrinho devem referenciar e estender `useCotacao` |
| Persistência do cupom stale após logout ou troca de usuário | Cupom de um usuário visível na sessão de outro | O mecanismo de persistência do cupom (proposta: localStorage) deve ser limpo junto com o restante do estado privado no logout. A forma de fazer isso depende da arquitetura de sessão — a definir em spec futura; fora do escopo desta feature. |
| Acoplamento entre módulo de carrinho e query key de cotação | Mutations de item precisam conhecer `['cotacao']` | Exportar a query key como constante de `useCotacao.ts`; mutations importam a constante em vez de duplicar a string |

> Nenhum risco de segurança ou autenticação identificado neste escopo de UI.

---

## Tech Decisions

**Confirmados** (AD-001 ou derivados diretamente do README + spec aprovada):

| Decisão | Escolha | Base |
| -------- | ------- | ---- |
| Escopo do `useCotacao` | Fonte canônica quando carrinho tem itens; desabilitado quando vazio (AD-001) | Decisão do usuário; README recurso Cotação |
| Lógica de desconto | Zero aritmética no cliente | CUPM-04; README "precisão nos cálculos e na apresentação" |
| Reatividade ao mudar carrinho | `invalidateQueries(['cotacao'])` nas mutations | TanStack Query idiomático; garante CUPM-19/20 |
| Discriminador no erro de cupom | Campo com valor `'invalido'` ou `'expirado'` | CUPM-05 vs CUPM-07 exigem distinção; forma do contrato é proposta |

**Propostas** (a confirmar antes de Tasks):

| Decisão | Proposta | Alternativa | Ponto a confirmar |
| -------- | -------- | ----------- | ----------------- |
| Método e endpoint da cotação | `GET /api/cotacao?cupom=` | `POST /api/cotacao` com body | GET para leitura; POST se precisar enviar itens ou se o projeto adotar POST para cotação |
| Formato do erro de cupom | Campo `tipo: 'invalido' \| 'expirado'` no corpo da resposta de erro | Status HTTP distintos (ex.: 404 vs 410) | A definir junto com estratégia de erros REST do projeto |
| Mecanismo de persistência do `couponCode` | `localStorage`, chave `'compra:cupom'` | `sessionStorage`; outro mecanismo | Deve alinhar com estratégia global de persistência do carrinho |
| Limpeza do cupom no logout | Depende da arquitetura de sessão | — | Fora do escopo desta feature; a coordenar com spec de sessão |

> **Decisão de projeto:** AD-001 (`useCotacao` como fonte canônica de precificação) governa features futuras de carrinho. Registrada em `.specs/STATE.md`.

---

## Requirement Coverage

Mapeamento de todos os requisitos da spec para elementos deste design:

| CUPM | Requisito (resumido) | Elemento do design |
| ---- | -------------------- | ------------------ |
| 01 | Submit do cupom → chama cotação API | `useCotacao`: mudança de query key dispara nova requisição |
| 02 | Cotação válida → exibe código, desconto, total | `CartSummary` consome `useCotacao.data`; `CupomInput` exibe estado "Cupom aplicado" |
| 03 | Enquanto cupom ativo → exibe controle Remover | `CupomInput` estado "Cupom aplicado" (CUPM coluna da tabela de estados) |
| 04 | Desconto como string decimal ETH, sem float | `CotacaoResponse.desconto: string`; regra: zero aritmética no cliente |
| 05 | API retorna inválido → "Cupom inválido", sem desconto | `CupomInput` estado "Erro de cupom inválido"; `CotacaoErro.tipo = 'invalido'` |
| 06 | API retorna inválido → preserva input com código submetido | `CupomInput`: `inputValue` local não é limpo em erro; estado preserva o campo |
| 07 | API retorna expirado → "Cupom expirado", sem desconto | `CupomInput` estado "Erro de cupom expirado"; `CotacaoErro.tipo = 'expirado'` |
| 08 | API retorna expirado → preserva input com código submetido | Mesmo que CUPM-06 — `inputValue` local não é limpo em erro |
| 09 | Remover cupom → limpa código, chama cotação sem cupom | `useCupom.setCouponCode(null)` → query key muda para `['cotacao', null]` |
| 10 | Cotação responde após remoção → resumo sem desconto | `CartSummary` consome novo `useCotacao.data` com `desconto: "0"` |
| 11 | Cotação em curso (validação) → loading no Aplicar; input desabilitado | `CupomInput` estado "Validando": `isLoading=true` sem cupom ativo |
| 12 | Cotação em curso (remoção) → loading no Remover | `CupomInput` estado "Removendo": `isLoading=true` com cupom ativo |
| 13 | Falha de API (validação) → erro genérico, sem aplicar cupom | `useCotacao` propaga `error` sem `tipo`; `couponCode` não muda |
| 14 | Falha de API (validação) → preserva estado anterior, permite retry | Regra de preservação de estado: `couponCode` inalterado em falha de rede |
| 15 | Falha de API (remoção) → erro, cupom preservado | Error handling "Falha durante remoção": `couponCode` inalterado |
| 16 | Persiste código de cupom na mesma camada do carrinho | `useCupom`: proposta `localStorage`; alinhamento com estratégia do carrinho |
| 17 | Reload com cupom persistido → restaura e chama cotação | `useCupom`: lê storage na montagem; `useCotacao`: auto-dispara com código restaurado |
| 18 | Reload com cupom inválido → erro + limpa código persistido | `useCotacao` retorna erro com discriminador; `useCupom.setCouponCode(null)` limpa storage |
| 19 | Alteração de itens com cupom ativo → mantém cupom, chama cotação | Mutations do carrinho: `invalidateQueries(['cotacao'])` com `couponCode` atual |
| 20 | Cotação responde a mudança de itens → atualiza desconto e total | `CartSummary` consome novo `useCotacao.data` após invalidation |

---

## Estrutura de arquivos proposta

```
src/
└── compra/                          ← contexto Compra e Pedido (GLOSSARIO.md)
    ├── carrinho/
    │   ├── components/
    │   │   └── CupomInput.tsx       ← UI do cupom (input, estados, mensagens)
    │   └── hooks/
    │       ├── useCupom.ts          ← estado + persistência do código de cupom
    │       └── useCotacao.ts        ← useQuery para precificação do carrinho
    ├── api/
    │   └── cotacao.ts               ← função Axios para o endpoint de cotação
    └── types/
        └── cotacao.ts               ← CotacaoResponse, CotacaoErro

src/mocks/
└── handlers/
    └── cotacao.ts                   ← handler MSW com cenários determinísticos
```

> A estrutura respeita o glossário: `src/compra/` é a pasta do contexto Compra e Pedido. Arquivos de tipos e API ficam no contexto, não em uma pasta `shared/` global — até que uma segunda feature os reclame.
