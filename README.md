# Gamma MCP Server

MCP Server for the [Gamma.app](https://gamma.app) API (v1.0). Create presentations, documents, webpages and social media posts directly from any MCP-compatible AI assistant.

## Features

- **generate_content** – Create new presentations, documents, webpages or social posts
- **create_from_template** – Generate content based on an existing Gamma template (Beta)
- **get_generation_status** – Poll the status of a generation
- **list_themes** – Browse and search Gamma themes
- **list_folders** – Browse and search your folders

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

### 3. Configure in Claude Desktop

Add to your `claude_desktop_config.json`:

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

### 4. Configure in Claude Code

Add to your `.claude/settings.json`:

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

## Development

```bash
# Run in dev mode (no build needed)
GAMMA_API_KEY=sk-gamma-xxx npm run dev
```

## API Reference

Based on: https://developers.gamma.app/docs
