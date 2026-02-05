/**
 * Zod schemas for input validation of all MCP tool parameters.
 */

import { z } from "zod";

// ---------------------------------------------------------------------------
// Shared sub-schemas
// ---------------------------------------------------------------------------
const textOptionsSchema = z
  .object({
    amount: z.enum(["brief", "medium", "detailed", "extensive"]).optional(),
    tone: z.string().max(500).optional(),
    audience: z.string().max(500).optional(),
    language: z.string().max(10).optional(),
  })
  .optional();

const imageOptionsSchema = z
  .object({
    source: z
      .enum([
        "aiGenerated",
        "pictographic",
        "pexels",
        "giphy",
        "webAllImages",
        "webFreeToUse",
        "webFreeToUseCommercially",
        "placeholder",
        "noImages",
      ])
      .optional(),
    model: z.string().max(100).optional(),
    style: z.string().max(500).optional(),
  })
  .optional();

const sharingOptionsSchema = z
  .object({
    workspaceAccess: z
      .enum(["noAccess", "view", "comment", "edit", "fullAccess"])
      .optional(),
    externalAccess: z
      .enum(["noAccess", "view", "comment", "edit"])
      .optional(),
    emailOptions: z
      .object({
        recipients: z.array(z.string().email()).max(50).optional(),
        access: z
          .enum(["view", "comment", "edit", "fullAccess"])
          .optional(),
      })
      .optional(),
  })
  .optional();

// ---------------------------------------------------------------------------
// Tool schemas
// ---------------------------------------------------------------------------

export const generateSchema = z.object({
  inputText: z
    .string()
    .min(1, "inputText is required")
    .max(400_000, "inputText exceeds maximum length"),
  textMode: z.enum(["generate", "condense", "preserve"]),
  format: z
    .enum(["presentation", "document", "social", "webpage"])
    .default("presentation"),
  themeId: z.string().max(200).optional(),
  numCards: z.number().int().min(1).max(75).optional(),
  cardSplit: z.enum(["auto", "inputTextBreaks"]).optional(),
  additionalInstructions: z.string().max(2000).optional(),
  folderIds: z.array(z.string().max(200)).max(10).optional(),
  exportAs: z.enum(["pdf", "pptx"]).optional(),
  textOptions: textOptionsSchema,
  imageOptions: imageOptionsSchema,
  cardOptions: z
    .object({
      dimensions: z.string().max(50).optional(),
    })
    .optional(),
  sharingOptions: sharingOptionsSchema,
});

export const templateSchema = z.object({
  gammaId: z.string().min(1, "gammaId is required").max(200),
  prompt: z
    .string()
    .min(1, "prompt is required")
    .max(400_000, "prompt exceeds maximum length"),
  themeId: z.string().max(200).optional(),
  folderIds: z.array(z.string().max(200)).max(10).optional(),
  exportAs: z.enum(["pdf", "pptx"]).optional(),
  imageOptions: z
    .object({
      model: z.string().max(100).optional(),
      style: z.string().max(500).optional(),
    })
    .optional(),
  sharingOptions: sharingOptionsSchema,
});

export const generationStatusSchema = z.object({
  generationId: z.string().min(1, "generationId is required").max(200),
});

export const listThemesSchema = z.object({
  query: z.string().max(200).optional(),
  limit: z.number().int().min(1).max(50).optional(),
  after: z.string().max(500).optional(),
});

export const listFoldersSchema = z.object({
  query: z.string().max(200).optional(),
  limit: z.number().int().min(1).max(50).optional(),
  after: z.string().max(500).optional(),
});
