/**
 * Secure HTTP client for Gamma API with rate limiting and error handling.
 */

import { config } from "./config.js";

// ---------------------------------------------------------------------------
// Rate limiter (sliding window)
// ---------------------------------------------------------------------------
const requestTimestamps: number[] = [];

function checkRateLimit(): void {
  const now = Date.now();
  // Remove timestamps outside the window
  while (
    requestTimestamps.length > 0 &&
    requestTimestamps[0]! < now - config.rateLimit.windowMs
  ) {
    requestTimestamps.shift();
  }
  if (requestTimestamps.length >= config.rateLimit.maxRequestsPerMinute) {
    const waitMs =
      requestTimestamps[0]! + config.rateLimit.windowMs - now;
    throw new Error(
      `Rate limit reached (${config.rateLimit.maxRequestsPerMinute} requests/min). ` +
        `Try again in ${Math.ceil(waitMs / 1000)} seconds.`
    );
  }
  requestTimestamps.push(now);
}

// ---------------------------------------------------------------------------
// Generic request helper
// ---------------------------------------------------------------------------
export interface GammaApiError {
  status: number;
  message: string;
}

async function request<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  checkRateLimit();

  const headers: Record<string, string> = {
    "X-API-KEY": config.apiKey,
    "Content-Type": "application/json",
    Accept: "application/json",
    ...((options.headers as Record<string, string>) ?? {}),
  };

  const res = await fetch(url, { ...options, headers });

  if (!res.ok) {
    let errorMessage: string;
    try {
      const body = (await res.json()) as { message?: string };
      errorMessage = body.message ?? res.statusText;
    } catch {
      errorMessage = res.statusText;
    }
    const err: GammaApiError = { status: res.status, message: errorMessage };
    throw new Error(
      `Gamma API error ${err.status}: ${err.message}`
    );
  }

  return (await res.json()) as T;
}

// ---------------------------------------------------------------------------
// Typed API methods
// ---------------------------------------------------------------------------

// -- Generate ---------------------------------------------------------------
export interface GenerateParams {
  inputText: string;
  textMode: "generate" | "condense" | "preserve";
  format?: "presentation" | "document" | "social" | "webpage";
  themeId?: string;
  numCards?: number;
  cardSplit?: "auto" | "inputTextBreaks";
  additionalInstructions?: string;
  folderIds?: string[];
  exportAs?: "pdf" | "pptx";
  textOptions?: {
    amount?: "brief" | "medium" | "detailed" | "extensive";
    tone?: string;
    audience?: string;
    language?: string;
  };
  imageOptions?: {
    source?:
      | "aiGenerated"
      | "pictographic"
      | "pexels"
      | "giphy"
      | "webAllImages"
      | "webFreeToUse"
      | "webFreeToUseCommercially"
      | "placeholder"
      | "noImages";
    model?: string;
    style?: string;
  };
  cardOptions?: {
    dimensions?: string;
    headerFooter?: Record<string, unknown>;
  };
  sharingOptions?: {
    workspaceAccess?: "noAccess" | "view" | "comment" | "edit" | "fullAccess";
    externalAccess?: "noAccess" | "view" | "comment" | "edit";
    emailOptions?: {
      recipients?: string[];
      access?: "view" | "comment" | "edit" | "fullAccess";
    };
  };
}

export interface GenerationResponse {
  generationId: string;
  status: "pending" | "completed";
  gammaUrl?: string;
  credits?: { deducted: number; remaining: number };
}

export async function generate(
  params: GenerateParams
): Promise<GenerationResponse> {
  return request<GenerationResponse>(config.endpoints.generate, {
    method: "POST",
    body: JSON.stringify(params),
  });
}

// -- Create from Template ---------------------------------------------------
export interface TemplateParams {
  gammaId: string;
  prompt: string;
  themeId?: string;
  folderIds?: string[];
  exportAs?: "pdf" | "pptx";
  imageOptions?: {
    model?: string;
    style?: string;
  };
  sharingOptions?: {
    workspaceAccess?: "noAccess" | "view" | "comment" | "edit" | "fullAccess";
    externalAccess?: "noAccess" | "view" | "comment" | "edit";
    emailOptions?: {
      recipients?: string[];
      access?: "view" | "comment" | "edit" | "fullAccess";
    };
  };
}

export async function createFromTemplate(
  params: TemplateParams
): Promise<GenerationResponse> {
  return request<GenerationResponse>(config.endpoints.fromTemplate, {
    method: "POST",
    body: JSON.stringify(params),
  });
}

// -- Get Generation Status --------------------------------------------------
export async function getGenerationStatus(
  generationId: string
): Promise<GenerationResponse> {
  return request<GenerationResponse>(
    config.endpoints.generationStatus(generationId)
  );
}

// -- List Themes ------------------------------------------------------------
export interface ThemeItem {
  id: string;
  name: string;
  type: "standard" | "custom";
  colorKeywords: string[];
  toneKeywords: string[];
}

export interface PaginatedResponse<T> {
  data: T[];
  hasMore: boolean;
  nextCursor: string | null;
}

export async function listThemes(params?: {
  query?: string;
  limit?: number;
  after?: string;
}): Promise<PaginatedResponse<ThemeItem>> {
  const url = new URL(config.endpoints.themes);
  if (params?.query) url.searchParams.set("query", params.query);
  if (params?.limit) url.searchParams.set("limit", String(params.limit));
  if (params?.after) url.searchParams.set("after", params.after);
  return request<PaginatedResponse<ThemeItem>>(url.toString());
}

// -- List Folders -----------------------------------------------------------
export interface FolderItem {
  id: string;
  name: string;
}

export async function listFolders(params?: {
  query?: string;
  limit?: number;
  after?: string;
}): Promise<PaginatedResponse<FolderItem>> {
  const url = new URL(config.endpoints.folders);
  if (params?.query) url.searchParams.set("query", params.query);
  if (params?.limit) url.searchParams.set("limit", String(params.limit));
  if (params?.after) url.searchParams.set("after", params.after);
  return request<PaginatedResponse<FolderItem>>(url.toString());
}
