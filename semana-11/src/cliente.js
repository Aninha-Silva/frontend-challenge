// Gerado por IA. Colado sem ler. Tem bug.
// (convenção do curso desde a Semana 1 — ver _AULA1-REFERENCIA.md)
//
// Este arquivo junta as quatro peças da Semana 11: streaming, system prompt, tool
// calling e structured output. Doc oficial de cada uma em REFERENCIAS.md (itens 1, 3, 4, 2).
import Anthropic from "@anthropic-ai/sdk";
import { readFileSync } from "node:fs";
import { rodarLoop } from "./loop.js";
import { validarCotacao } from "./validar-avaliacao.js";

// BUG: este nome de modelo não existe na doc oficial (REFERENCIAS.md, item 6).
// "-latest" foi inventado — parece plausível, mas não é o que a Anthropic documenta hoje.
// Além disso, isto ignora o .env que você configurou (MODELO_PRINCIPAL). Os dois problemas
// têm a mesma causa: código colado sem checar contra a doc nem contra o que já existia.
const MODELO = process.env.MODELO_PRINCIPAL ?? "claude-sonnet-5";

const client = new Anthropic(); // lê ANTHROPIC_API_KEY do ambiente sozinho

const SYSTEM_PROMPT =
  "Você responde no tom da PDA: direto, sem jargão, sem floreio. Frase curta. " +
  "Quando não tiver certeza de um fato, diga que não tem certeza em vez de inventar.";

/**
 * DEMO 1 — streaming + system prompt.
 * Imprime o texto token a token conforme chega, sem esperar a resposta inteira.
 */
export async function perguntarComStreaming(pergunta) {
  const stream = client.messages
    .stream({
      model: MODELO,
      max_tokens: 512,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: pergunta }],
    })
    .on("text", (texto) => process.stdout.write(texto));

  const mensagemFinal = await stream.finalMessage();
  process.stdout.write("\n");
  return mensagemFinal;
}

/**
 * DEMO 2 — tool calling. Uma tool de exemplo (buscar_perfil) pro domínio 1 do catálogo
 * (Listagem de perfis de alunos da PDA). Troque a tool pela do seu domínio no Lab 1.
 */
const FERRAMENTAS = [
  {
    name: "consultar_cotacao",
    description: "Consulta a cotação simulada do carrinho de NFTs. Nunca invente valores.",
    input_schema: {
      type: "object",
      properties: {
        cupom: {
          type: "string",
          description: "Código do cupom. Use string vazia quando não houver cupom.",
        },
      },
      required: ["cupom"],
    },
  },
];

// Valores reproduzidos dos cenários documentados nos handlers MSW do marketplace.
export function executarFerramenta(nome, entrada) {
  if (nome !== "consultar_cotacao") {
    throw new Error(`ferramenta desconhecida: ${nome}`);
  }

  const cupom = entrada?.cupom;

  if (typeof cupom !== "string") {
    throw new Error("Informe um código de cupom válido ou uma string vazia.");
  }

  if (cupom === "") {
    return {
      subtotal: "0.5",
      desconto: "0",
      taxaDeRede: "0.001",
      total: "0.501",
      cupom: null,
      origem: "simulação MSW",
    };
  }

  if (cupom === "DESCONTO10") {
    return {
      subtotal: "0.5",
      desconto: "0.05",
      taxaDeRede: "0.001",
      total: "0.451",
      cupom: { code: "DESCONTO10", percentual: 10 },
      origem: "simulação MSW",
    };
  }

  if (cupom === "INVALIDO" || cupom === "EXPIRADO") {
    return { erro: cupom === "INVALIDO" ? "invalido" : "expirado" };
  }

  return { erro: "invalido" };
}

export async function chamarFerramenta(mensagemUsuario) {
  const mensagens = [{ role: "user", content: mensagemUsuario }];
  const primeira = await client.messages.create({
    model: MODELO,
    max_tokens: 512,
    system: SYSTEM_PROMPT,
    tools: FERRAMENTAS,
    messages: mensagens,
  });

  const usoDeTool = primeira.content.find((bloco) => bloco.type === "tool_use");
  if (!usoDeTool) return primeira;

  const resultadoDaTool = executarFerramenta(usoDeTool.name, usoDeTool.input);
  mensagens.push({ role: "assistant", content: primeira.content });
  mensagens.push({
    role: "user",
    content: [{
      type: "tool_result",
      tool_use_id: usoDeTool.id,
      content: JSON.stringify(resultadoDaTool),
    }],
  });

  return client.messages.create({
    model: MODELO,
    max_tokens: 512,
    system: SYSTEM_PROMPT,
    tools: FERRAMENTAS,
    messages: mensagens,
  });
}

/**
 * DEMO 3 — structured output + loop determinístico.
 * O modelo NÃO decide se a avaliação é válida — validarAvaliacao() decide, em código.
 * Se inválido, rodarLoop() tenta de novo (até MAX_TENTATIVAS_PADRAO vezes, ver loop.js).
 */
const SCHEMA_COTACAO = JSON.parse(
  readFileSync(new URL("./schema-avaliacao.json", import.meta.url))
);

/**
 * Fluxo integrado da Semana 11:
 * streaming + system prompt + tool calling + structured output + loop determinístico.
 */
export async function consultarCompraComStreaming(pergunta, cupom = "") {
  let cotacaoValidada;

  return rodarLoop({
    chamarModelo: async () => {
      // Primeira chamada: o modelo utiliza a ferramenta de cotação.
      const primeiraStream = client.messages.stream({
        model: MODELO,
        max_tokens: 512,
        system: SYSTEM_PROMPT,
        tools: FERRAMENTAS,
        tool_choice: { type: "tool", name: "consultar_cotacao" },
        messages: [{
          role: "user",
          content: `${pergunta}\nCódigo do cupom: ${cupom || "nenhum"}`
        }]
      });

      const primeira = await primeiraStream.finalMessage();
      const usoDeTool = primeira.content.find(
        bloco => bloco.type === "tool_use"
      );

      if (!usoDeTool) {
        throw new Error("O modelo não utilizou a ferramenta de cotação.");
      }

      const resultadoDaTool = executarFerramenta(
        usoDeTool.name,
        usoDeTool.input
      );

      if (resultadoDaTool.erro) {
        throw new Error(`Cupom ${resultadoDaTool.erro}.`);
      }

      cotacaoValidada = resultadoDaTool;

      // Segunda chamada: resposta estruturada, também transmitida em streaming.
      const mensagens = [
        {
          role: "user",
          content: `${pergunta}\nExplique os valores da cotação recebida.`
        },
        {
          role: "assistant",
          content: primeira.content
        },
        {
          role: "user",
          content: [{
            type: "tool_result",
            tool_use_id: usoDeTool.id,
            content: JSON.stringify(resultadoDaTool)
          }]
        }
      ];

      const segundaStream = client.messages.stream({
        model: MODELO,
        max_tokens: 512,
        system: SYSTEM_PROMPT +
          " Use exclusivamente os valores da ferramenta. Não invente nem altere valores. " +
          "Responda com JSON contendo subtotal, desconto, taxaDeRede, total e explicacao.",
        messages: mensagens,
        output_config: {
          format: {
            type: "json_schema",
            schema: SCHEMA_COTACAO
          }
        }
      });

      let texto = "";
      segundaStream.on("text", trecho => {
        texto += trecho;
        process.stdout.write(trecho);
      });

      await segundaStream.finalMessage();
      process.stdout.write("\\n");

      return JSON.parse(texto);
    },

    validar: saida => validarCotacao(saida, cotacaoValidada)
  });
}
