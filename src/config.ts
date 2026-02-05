/**
 * Configuration and secure API key management for Gamma MCP Server.
 */

const GAMMA_API_BASE = "https://public-api.gamma.app/v1.0";

const API_KEY_PATTERN = /^sk-gamma-[a-zA-Z0-9]+$/;

function getApiKey(): string {
  const key = process.env.GAMMA_API_KEY;
  if (!key) {
    throw new Error(
      "GAMMA_API_KEY environment variable is required. " +
        "Get your key at: https://gamma.app → Settings → API key tab"
    );
  }
  if (!API_KEY_PATTERN.test(key)) {
    throw new Error(
      "GAMMA_API_KEY format is invalid. Expected format: sk-gamma-xxxxxxxx"
    );
  }
  return key;
}

export const config = {
  get apiKey(): string {
    return getApiKey();
  },
  baseUrl: GAMMA_API_BASE,
  endpoints: {
    generate: `${GAMMA_API_BASE}/generations`,
    fromTemplate: `${GAMMA_API_BASE}/generations/from-template`,
    generationStatus: (id: string) => `${GAMMA_API_BASE}/generations/${encodeURIComponent(id)}`,
    themes: `${GAMMA_API_BASE}/themes`,
    folders: `${GAMMA_API_BASE}/folders`,
  },
  rateLimit: {
    maxRequestsPerMinute: 30,
    windowMs: 60_000,
  },
} as const;
