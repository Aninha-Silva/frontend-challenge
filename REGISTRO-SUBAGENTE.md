# Registro da revisão por subagente — PR #1 (commit bb5de2a)

> Só preencha este arquivo DEPOIS de ter commitado o
> `REGISTRO-REVISAO-HUMANA.md`. Se você ainda não commitou aquele, pare —
> é a ordem que garante que o subagente não te ancorou antes de você olhar
> por conta própria.

**Horário em que rodei o primeiro subagente:** 2026-12-03

## Saída do `revisor-sinais-ia`

```
## Achados — revisor-sinais-ia

### [NÃO BLOQUEIA] Nomeação genérica — src/compra/carrinho/__tests__/CarrinhoPage.test.tsx, linha ~97

A propriedade `code` dentro do objeto `cupom` usa vocabulário inglês (`code`)
enquanto o resto do objeto usa vocabulário do domínio em português (`percentual`,
`desconto`, `taxaDeRede`). O glossário do projeto define "Cupom" como "código
aplicado à compra". Risco de divergência silenciosa entre mock e contrato real
da API de cotação.

Não bloqueia porque é um mock de teste, não lógica de produção.

---

### [NÃO BLOQUEIA] Defensividade sem necessidade — src/compra/carrinho/CarrinhoPage.tsx, linhas 78 e 83

`displayData?.subtotal` e `displayData?.taxaDeRede` usam `?.` individual por
campo sem garantia de que os campos podem ser `undefined` de forma independente.
O PR apenas tocou essas linhas ao adicionar `data-testid` — não introduziu o
padrão.

Não bloqueia: o PR não introduziu esse padrão, apenas tocou as linhas ao adicionar atributos.

---

### Ausência de achados nos demais sinais

| Sinal                | Status                                                                 |
|----------------------|------------------------------------------------------------------------|
| Classe Deus          | Nenhum arquivo novo criado                                             |
| Miragem Modular      | Nenhuma separação artificial de módulos                                |
| Camada de Passagem   | Nenhuma função/classe intermediária criada                             |
| Duplicação           | Padrão de mock já estabelecido no arquivo, não duplicação nova         |
| Mascaramento de erro | Nenhum try/catch introduzido                                           |
| Fronteira dissolvida | Teste novo fica em src/compra/ e usa vocabulário do contexto Compra    |

---

## Resumo

2 achados, 0 bloqueiam.

O PR é cirúrgico: adiciona dois data-testid no componente e um novo caso de
teste (BDD-03) para o fluxo de cupom aplicado com cotação revalidada.
```

## Saída do `revisor-seguranca-ia`

```
## Achados — revisor-seguranca-ia

### [BLOQUEIA] Supply chain — remoção do dependency-review job
Arquivo: .github/workflows/ci.yml, linhas 96–112 (removidas)
Prioridade: Alta

O diff elimina integralmente o job `dependency-review` do workflow de CI.
Esse job rodava `actions/dependency-review-action@v5` em cada Pull Request
e bloqueava merges quando uma dependência nova introduzida pelo PR tinha
severidade `high` ou superior no banco do GitHub Advisory Database.

A partir deste commit, qualquer PR que adicione uma dependência com CVE
high/critical passa pelo CI sem ser barrado automaticamente. Segundo o
subagente, o job `dependency-audit` que permanece (`npm audit --audit-level=high`)
só rodaria sobre o que já está instalado no branch destino, não sobre o delta
introduzido pelo PR — e por isso não seria substituto equivalente. Essa
distinção não foi verificada de forma independente por nós. (OWASP LLM03)

---

### [NÃO BLOQUEIA] Output handling — valores de API interpolados em JSX
Arquivo: src/compra/carrinho/CarrinhoPage.tsx, linhas 79 e 85
Prioridade: Baixa

Os valores `displayData?.subtotal` e `displayData?.taxaDeRede` (strings
vindas da API de cotação) são interpolados diretamente no JSX sem
sanitização explícita. Em React puro isso é seguro contra XSS. Não bloqueia,
mas se esses valores forem reutilizados fora do JSX (ex.: document.title,
innerHTML), o ponto de entrada existirá sem validação de formato. (OWASP LLM05)

---

### Checagens sem achados

| Área                              | Resultado                                        |
|-----------------------------------|--------------------------------------------------|
| Package hallucination/slopsquatting | package.json inalterado — nenhuma dependência nova |
| MCP supply chain                  | Nenhum arquivo .mcp.json encontrado ou modificado |
| Prompt injection                  | Nenhuma chamada a modelo de linguagem nos arquivos |

---

## Resumo

2 achados, 1 bloqueia.

Achado bloqueante: a remoção do dependency-review job abre uma janela de
supply chain que, segundo o subagente, o npm audit restante não cobre
(afirmação não verificada de forma independente por nós).
```

## Commit deste arquivo

Depois de colar as duas saídas, commit este arquivo também. `git log
--oneline` agora mostra dois commits, na ordem: primeiro o registro humano,
depois este. Essa ordem é o entregável — não o conteúdo sozinho.
