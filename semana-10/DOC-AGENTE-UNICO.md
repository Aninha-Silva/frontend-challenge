# Quando um agente único teria sido melhor

**Time:** Individual (solo)
**Data (semana):** Semana 10 — 03/12/2026

## 1. O que foi escolhido e por quê

A execução foi individual e sequencial, sem agentes paralelos ou worktrees. As tarefas A e C alteravam `src/validators.js`, enquanto a tarefa B alterava `src/formatters.js`.

## 2. O que aconteceu de fato

- Tempo apostado: 15 minutos.
- Tempo real: aproximadamente 3min13s.
- Diferença: aproximadamente -11min47s.
- Os 11 testes passaram, sem falhas.

## 3. O cálculo de custo de coordenação

Não foi possível calcular o ganho do paralelismo, pois a execução foi individual e sequencial. Não houve execução paralela nem integração de branches. O custo de coordenação não foi medido.

## 4. Veredito

- [x] **Um agente único teria sido melhor** — a execução individual e sequencial foi concluída em aproximadamente 3min13s. Não houve paralelismo para comparar, portanto não é possível afirmar que existiria ganho com dois agentes.

## 5. A regra que eu tiraria disso para o meu próprio projeto

Quando duas tarefas alterarem o mesmo arquivo, prefiro executá-las em sequência para evitar conflitos e facilitar a revisão.

## 6. Visão do dono do negócio

No atendimento de RH, escolher entre um agente único e vários agentes impacta o tempo de resposta, a manutenção e a confiabilidade das informações entregues ao colaborador. Um agente único pode ser suficiente quando as tarefas são simples e relacionadas, enquanto vários agentes podem ajudar quando existem responsabilidades diferentes que podem ser executadas de forma independente. Porém, o paralelismo também traz custos de coordenação, integração e revisão. Por isso, a decisão deve considerar a complexidade das tarefas e resultados medidos, e não apenas a promessa de maior velocidade.
