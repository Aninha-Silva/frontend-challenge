import { GoogleGenAI, FunctionCallingConfigMode } from "@google/genai";
import { readFileSync } from "node:fs";
import { rodarLoop } from "./loop.js";
import { validarCotacao } from "./validar-avaliacao.js";

const MODELO = process.env.MODELO_GEMINI ?? "gemini-3.5-flash-lite";

const ai = new GoogleGenAI({ apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY });

const SYSTEM_PROMPT =
  "Você responde no tom da PDA: direto, sem jargão, sem floreio. Frase curta. " +
  "Quando não tiver certeza de um fato, diga que não tem certeza em vez de inventar.";

export async function perguntarComStreaming(pergunta) {
  const stream = await ai.models.generateContentStream({
    model: MODELO,
    contents: pergunta,
    config: {
      systemInstruction: SYSTEM_PROMPT,
      maxOutputTokens: 512,
    },
  });

  let resposta = "";

  for await (const chunk of stream) {
    const texto = chunk.text ?? "";
    resposta += texto;
    process.stdout.write(texto);
  }

  process.stdout.write("\n");
  return resposta;
}

const FERRAMENTAS = [
  {
    functionDeclarations: [
      {
        name: "consultar_cotacao",
        description:
          "Consulta a cotação simulada do carrinho de NFTs. Nunca invente valores.",
        parametersJsonSchema: {
          type: "object",
          properties: {
            cupom: {
              type: "string",
              description:
                "Código do cupom. Use string vazia quando não houver cupom.",
            },
          },
          required: ["cupom"],
          additionalProperties: false,
        },
      },
    ],
  },
];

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
  const resposta = await ai.models.generateContent({
    model: MODELO,
    contents: mensagemUsuario,
    config: {
      systemInstruction: SYSTEM_PROMPT,
      maxOutputTokens: 512,
      tools: FERRAMENTAS,
      toolConfig: {
        functionCallingConfig: {
          mode: FunctionCallingConfigMode.ANY,
          allowedFunctionNames: ["consultar_cotacao"],
        },
      },
    },
  });

  const chamada = resposta.functionCalls?.[0];

  if (!chamada) {
    throw new Error("O modelo não utilizou a ferramenta de cotação.");
  }

  const entrada = chamada.args;
  const resultado = executarFerramenta(chamada.name, entrada);

  return { resposta, resultado };
}

const SCHEMA_COTACAO = JSON.parse(
  readFileSync(new URL("./schema-avaliacao.json", import.meta.url))
);

// O Gemini também não suporta minLength em responseJsonSchema.
// A validação desse requisito continua em validar-avaliacao.js.
const SCHEMA_GEMINI = {
  ...SCHEMA_COTACAO,
  properties: {
    ...SCHEMA_COTACAO.properties,
    explicacao: { type: "string" },
  },
};

export async function consultarCompraComStreaming(pergunta, cupom = "") {
  let cotacaoValidada;

  return rodarLoop({
    chamarModelo: async () => {
      // Primeira chamada: o modelo solicita a ferramenta de cotação.
      const primeira = await ai.models.generateContent({
        model: MODELO,
        contents: `${pergunta}\nCódigo do cupom: ${cupom || "nenhum"}`,
        config: {
          systemInstruction: SYSTEM_PROMPT,
          maxOutputTokens: 512,
          tools: FERRAMENTAS,
          toolConfig: {
            functionCallingConfig: {
              mode: FunctionCallingConfigMode.ANY,
              allowedFunctionNames: ["consultar_cotacao"],
            },
          },
        },
      });

      const usoDeTool = primeira.functionCalls?.[0];

      if (!usoDeTool) {
        throw new Error("O modelo não utilizou a ferramenta de cotação.");
      }

      const entrada = usoDeTool.args;
      const resultadoDaTool = executarFerramenta(usoDeTool.name, entrada);

      if (resultadoDaTool.erro) {
        throw new Error(`Cupom ${resultadoDaTool.erro}.`);
      }

      cotacaoValidada = resultadoDaTool;

      // Segunda chamada: resposta em JSON estruturado.
      // Separada da tool calling pois o Gemini não combina ambos na mesma requisição.
      const segunda = await ai.models.generateContent({
        model: MODELO,
        contents:
          `${pergunta}\n` +
          `Cotação obtida pela ferramenta: ${JSON.stringify(resultadoDaTool)}\n` +
          "Responda com subtotal, desconto, taxaDeRede, total e explicacao.",
        config: {
          systemInstruction:
            SYSTEM_PROMPT +
            " Use exclusivamente os valores da cotação fornecida. " +
            "Não invente nem altere valores. Explique a cotação em português.",
          maxOutputTokens: 512,
          responseMimeType: "application/json",
          responseJsonSchema: SCHEMA_GEMINI,
        },
      });

      const texto = segunda.text;

      if (!texto) {
        throw new Error("O modelo não retornou a avaliação estruturada.");
      }

      const saida = JSON.parse(texto);
      process.stdout.write(`${JSON.stringify(saida, null, 2)}\n`);

      return saida;
    },

    validar: (saida) => validarCotacao(saida, cotacaoValidada),
  });
}
