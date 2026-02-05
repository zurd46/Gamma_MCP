/**
 * MCP Server factory – registers all Gamma tools.
 * Shared between stdio and HTTP transports.
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

import {
  generate,
  createFromTemplate,
  getGenerationStatus,
  listThemes,
  listFolders,
} from "./api-client.js";

import {
  generateSchema,
  templateSchema,
  generationStatusSchema,
  listThemesSchema,
  listFoldersSchema,
} from "./schemas.js";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

async function pollGeneration(
  generationId: string,
  maxAttempts = 60,
  intervalMs = 3000
): Promise<{
  generationId: string;
  status: string;
  gammaUrl?: string;
  credits?: { deducted: number; remaining: number };
}> {
  for (let i = 0; i < maxAttempts; i++) {
    const result = await getGenerationStatus(generationId);
    if (result.status === "completed") return result;
    await new Promise((r) => setTimeout(r, intervalMs));
  }
  return { generationId, status: "pending" };
}

// ---------------------------------------------------------------------------
// Factory
// ---------------------------------------------------------------------------

export function createServer(): McpServer {
  const server = new McpServer({
    name: "gamma-mcp-server",
    version: "1.0.0",
  });

  // -- generate_content -----------------------------------------------------
  server.tool(
    "generate_content",
    "Create a new presentation, document, webpage or social media post with Gamma. " +
      "Supports themes, image options, text customization, sharing, and export to PDF/PPTX.",
    generateSchema.shape,
    async (params) => {
      const validated = generateSchema.parse(params);
      const response = await generate(validated);
      const result =
        response.status === "pending"
          ? await pollGeneration(response.generationId)
          : response;
      return {
        content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }],
      };
    }
  );

  // -- create_from_template -------------------------------------------------
  server.tool(
    "create_from_template",
    "Create a new gamma based on an existing template. " +
      "Provide a gammaId of an existing gamma and a prompt with content/instructions. (Beta)",
    templateSchema.shape,
    async (params) => {
      const validated = templateSchema.parse(params);
      const response = await createFromTemplate(validated);
      const result =
        response.status === "pending"
          ? await pollGeneration(response.generationId)
          : response;
      return {
        content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }],
      };
    }
  );

  // -- get_generation_status ------------------------------------------------
  server.tool(
    "get_generation_status",
    "Check the status of a generation by its ID. Returns status, URL, and credit info when completed.",
    generationStatusSchema.shape,
    async (params) => {
      const validated = generationStatusSchema.parse(params);
      const result = await getGenerationStatus(validated.generationId);
      return {
        content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }],
      };
    }
  );

  // -- list_themes ----------------------------------------------------------
  server.tool(
    "list_themes",
    "Browse and search Gamma themes by name. Returns theme IDs, names, color/tone keywords. " +
      "Use theme IDs when generating content.",
    listThemesSchema.shape,
    async (params) => {
      const validated = listThemesSchema.parse(params);
      const result = await listThemes(validated);
      return {
        content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }],
      };
    }
  );

  // -- list_folders ---------------------------------------------------------
  server.tool(
    "list_folders",
    "Browse and search your Gamma folders. Returns folder IDs and names. " +
      "Use folder IDs to organize generated content.",
    listFoldersSchema.shape,
    async (params) => {
      const validated = listFoldersSchema.parse(params);
      const result = await listFolders(validated);
      return {
        content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }],
      };
    }
  );

  return server;
}
