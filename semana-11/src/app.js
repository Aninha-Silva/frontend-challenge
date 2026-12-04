import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { consultarCompraComStreaming } from "./cliente.js";

const terminal = createInterface({ input: stdin, output: stdout });

try {
  const pergunta = await terminal.question("O que deseja saber sobre sua compra? ");
  const cupom = await terminal.question("Cupom (Enter para nenhum): ");

  const resultado = await consultarCompraComStreaming(pergunta, cupom);

  if (!resultado.ok) {
    console.error("\nO assistente não conseguiu validar a resposta:", resultado.motivo);
    process.exitCode = 1;
  }
} catch (erro) {
  console.error("\nFalha ao executar o assistente:", erro.message);
  process.exitCode = 1;
} finally {
  terminal.close();
}
