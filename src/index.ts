#!/usr/bin/env node

/**
 * Gamma MCP Server – Entry Point
 *
 * Supports two modes:
 *   • PORT env set  → HTTP server with SSE + Streamable HTTP (Railway / remote)
 *   • PORT not set  → stdio transport (local Claude Desktop / Claude Code)
 *
 * Authentication: GAMMA_API_KEY environment variable (sk-gamma-…)
 */

import { randomUUID } from "node:crypto";
import express from "express";
import cors from "cors";

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";

import { createServer } from "./server.js";

// ---------------------------------------------------------------------------
// HTTP mode (Railway / remote)
// ---------------------------------------------------------------------------

async function startHttpServer(port: number) {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: "5mb" }));

  // Health check for Railway
  app.get("/health", (_req, res) => {
    res.json({ status: "ok", server: "gamma-mcp-server", version: "1.0.0" });
  });

  // -------------------------------------------------------------------------
  // SSE transport (legacy – /sse + /messages)
  // -------------------------------------------------------------------------
  const sseTransports: Record<string, SSEServerTransport> = {};

  app.get("/sse", async (req, res) => {
    const transport = new SSEServerTransport("/messages", res);
    sseTransports[transport.sessionId] = transport;

    res.on("close", () => {
      delete sseTransports[transport.sessionId];
    });

    const server = createServer();
    await server.connect(transport);
  });

  app.post("/messages", async (req, res) => {
    const sessionId = req.query.sessionId as string | undefined;
    if (!sessionId || !sseTransports[sessionId]) {
      res.status(400).json({ error: "Invalid or missing sessionId" });
      return;
    }
    await sseTransports[sessionId].handlePostMessage(req, res, req.body);
  });

  // -------------------------------------------------------------------------
  // Streamable HTTP transport (modern – /mcp)
  // -------------------------------------------------------------------------
  const streamTransports: Record<string, StreamableHTTPServerTransport> = {};

  app.all("/mcp", async (req, res) => {
    const sessionId = req.headers["mcp-session-id"] as string | undefined;

    // Existing session
    if (sessionId && streamTransports[sessionId]) {
      await streamTransports[sessionId].handleRequest(req, res, req.body);
      return;
    }

    // New session (must be POST with initialize)
    if (req.method === "POST") {
      const transport = new StreamableHTTPServerTransport({
        sessionIdGenerator: () => randomUUID(),
        onsessioninitialized: (id) => {
          streamTransports[id] = transport;
        },
      });

      transport.onclose = () => {
        if (transport.sessionId) {
          delete streamTransports[transport.sessionId];
        }
      };

      const server = createServer();
      await server.connect(transport);
      await transport.handleRequest(req, res, req.body);
      return;
    }

    // Unknown session for GET/DELETE
    res.status(400).json({ error: "Invalid or missing session" });
  });

  app.listen(port, "0.0.0.0", () => {
    console.log(`Gamma MCP Server listening on port ${port}`);
    console.log(`  SSE endpoint:        http://0.0.0.0:${port}/sse`);
    console.log(`  StreamableHTTP:      http://0.0.0.0:${port}/mcp`);
    console.log(`  Health:              http://0.0.0.0:${port}/health`);
  });
}

// ---------------------------------------------------------------------------
// stdio mode (local)
// ---------------------------------------------------------------------------

async function startStdio() {
  const server = createServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Gamma MCP Server running on stdio");
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  const port = process.env.PORT ? parseInt(process.env.PORT, 10) : undefined;

  if (port) {
    await startHttpServer(port);
  } else {
    await startStdio();
  }
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
