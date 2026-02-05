# Gamma MCP Server

MCP Server for the [Gamma.app](https://gamma.app) API (v1.0). Create presentations, documents, webpages and social media posts directly from any MCP-compatible AI assistant.

**Live on Railway:** `https://gamma-mcp-server-production-ab58.up.railway.app`

## Features

- **generate_content** – Create new presentations, documents, webpages or social posts
- **create_from_template** – Generate content based on an existing Gamma template (Beta)
- **get_generation_status** – Poll the status of a generation
- **list_themes** – Browse and search Gamma themes
- **list_folders** – Browse and search your folders

## Transports

| Transport | Endpoint | Protocol |
|-----------|----------|----------|
| SSE (legacy) | `/sse` + `/messages` | MCP 2024-11-05 |
| Streamable HTTP | `/mcp` | MCP 2025-11-25 |
| stdio | (local only) | – |
| Health check | `/health` | HTTP GET |

## Security

- API key validated on startup (format: `sk-gamma-xxxxxxxx`)
- All inputs validated with Zod schemas (length limits, allowed values)
- Built-in rate limiting (30 requests/min)
- No secrets logged or exposed in error messages

## Setup

### 1. Get your API key

You need a Gamma **Pro** account or higher. Go to [gamma.app](https://gamma.app) → Settings → API key tab → Create API key.

### 2. Install & build

```bash
npm install
npm run build
```

### 3. Use the remote server (Railway)

#### Claude Desktop (SSE)

```json
{
  "mcpServers": {
    "gamma": {
      "url": "https://gamma-mcp-server-production-ab58.up.railway.app/sse"
    }
  }
}
```

#### Claude Code (SSE)

```json
{
  "mcpServers": {
    "gamma": {
      "url": "https://gamma-mcp-server-production-ab58.up.railway.app/sse"
    }
  }
}
```

### 4. Use locally (stdio)

```json
{
  "mcpServers": {
    "gamma": {
      "command": "node",
      "args": ["C:/Github/mcp/mcp_server/Gamma_MCP/dist/index.js"],
      "env": {
        "GAMMA_API_KEY": "sk-gamma-your-key-here"
      }
    }
  }
}
```

## Railway Deployment

### Prerequisites

```bash
npm install -g @railway/cli
railway login
```

### Deploy

```bash
cd Gamma_MCP
railway init --name "Gamma-MCP-Server"
railway service link "Gamma-MCP-Server"
railway variables --set "GAMMA_API_KEY=sk-gamma-your-key"
railway domain
railway up
```

### Re-deploy after changes

```bash
railway up
```

## Development

```bash
# Local HTTP mode
PORT=3000 GAMMA_API_KEY=sk-gamma-xxx npm run dev

# Local stdio mode
GAMMA_API_KEY=sk-gamma-xxx npm run dev
```

## API Reference

Based on: https://developers.gamma.app/docs
