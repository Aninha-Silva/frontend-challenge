import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";

async function main() {
  const serverPath = process.argv[2];

  if (!serverPath) {
    console.error("Informe o caminho absoluto do server.mjs.");
    process.exit(1);
  }

  const client = new Client({
    name: "meu-mcp-client-cli",
    version: "1.0.0",
  });

  const transport = new StdioClientTransport({
    command: "node",
    args: [serverPath],
  });

  await client.connect(transport);

  try {
    const { tools } = await client.listTools();

    console.log(
      "Ferramentas disponíveis:",
      tools.map((tool) => tool.name)
    );

    const result = await client.callTool({
      name: "validar_historico_atendimento",
      arguments: {
        historico: [
          {
            autor: "colaborador",
            mensagem: "Preciso de ajuda com meu benefício.",
          },
        ],
      },
    });

    console.log("Resultado da chamada:");
    console.log(JSON.stringify(result, null, 2));
  } finally {
    await client.close();
  }
}

main().catch((error) => {
  console.error("Erro:", error);
  process.exit(1);
});
