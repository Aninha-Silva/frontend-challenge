import { executarFerramenta } from "../src/cliente.js";

export async function avaliarCaso(caso) {
  try {
    const cupom = caso.id === "cotacao-sem-cupom" ? "" : caso.entrada;
    const resultado = executarFerramenta("consultar_cotacao", { cupom });

    const esperado = caso.esperado;
    const divergencias = Object.entries(esperado)
      .filter(([chave, valor]) => resultado[chave] !== valor)
      .map(([chave, valor]) =>
        `${chave}: esperado ${JSON.stringify(valor)}, recebido ${JSON.stringify(resultado[chave])}`
      );

    if (divergencias.length > 0) {
      return { passou: false, detalhe: divergencias.join("; ") };
    }

    return { passou: true, detalhe: "Resultado da cotação confere com o esperado." };
  } catch (erro) {
    return { passou: false, detalhe: erro.message };
  }
}
