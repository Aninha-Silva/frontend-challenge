// Validação determinística da cotação do NFT Marketplace.
// O schema confere o formato; esta função confere os valores do domínio.

export function validarCotacao(saida, cotacao) {
  const campos = ["subtotal", "desconto", "taxaDeRede", "total"];

  if (!saida || typeof saida !== "object") {
    return { ok: false, motivo: "resposta estruturada inválida" };
  }

  for (const campo of campos) {
    if (typeof saida[campo] !== "string" || !Number.isFinite(Number(saida[campo]))) {
      return { ok: false, motivo: `${campo} ausente ou inválido` };
    }

    if (saida[campo] !== cotacao[campo]) {
      return {
        ok: false,
        motivo: `${campo} divergente: esperado ${cotacao[campo]}, recebido ${saida[campo]}`
      };
    }
  }

  if (typeof saida.explicacao !== "string" || saida.explicacao.length < 10) {
    return { ok: false, motivo: "explicação ausente ou curta demais" };
  }

  const totalCalculado =
    Number(saida.subtotal) - Number(saida.desconto) + Number(saida.taxaDeRede);

  if (Math.abs(totalCalculado - Number(saida.total)) > 0.000001) {
    return { ok: false, motivo: "total não corresponde a subtotal - desconto + taxa de rede" };
  }

  return { ok: true };
}
