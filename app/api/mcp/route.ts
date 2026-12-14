import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { bio } from "@/content/data";
import { registerTools } from "@/lib/mcp-tools";

function createServer() {
  const server = new McpServer({
    name: "joscha-koepke",
    version: "1.0.0",
    description:
      `${bio.name} — ${bio.role} at ${bio.company}, AI builder. Query my background, projects, and manifesto.`,
  } as { name: string; version: string });

  registerTools(server);
  return server;
}

async function handleMcpRequest(request: Request): Promise<Response> {
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined, // stateless mode
  });
  const server = createServer();
  await server.connect(transport);
  return transport.handleRequest(request);
}

export async function GET(request: Request) {
  return handleMcpRequest(request);
}

export async function POST(request: Request) {
  return handleMcpRequest(request);
}

export async function DELETE(request: Request) {
  return handleMcpRequest(request);
}
