import { createTool } from "@mastra/core/tools"
import { z } from "zod"

import {
  appPreviewSchema,
  appStoreMetadataSchema,
  asoAuditSchema,
  auditEvidenceSchema,
  competitorSchema,
  pageSupplementSchema,
  parsedAppStoreUrlSchema,
  parseAppStoreUrl,
} from "@/lib/aso"
import {
  discoverCompetitors,
  fetchAppMetadata,
  fetchPageSupplement,
  toAppPreview,
} from "@/server/aso/apple-client"

export const parseAppStoreUrlTool = createTool({
  id: "parse-app-store-url",
  description:
    "Parse an Apple App Store URL into a country and numeric App Store track id.",
  inputSchema: z.object({
    url: z.string().url(),
  }),
  outputSchema: parsedAppStoreUrlSchema,
  execute: async (inputData) => parseAppStoreUrl(inputData.url),
})

export const fetchAppPreviewTool = createTool({
  id: "fetch-app-preview",
  description:
    "Fetch surface-level App Store listing metadata for user confirmation.",
  inputSchema: parsedAppStoreUrlSchema,
  outputSchema: appPreviewSchema,
  execute: async (inputData) => {
    const metadata = await fetchAppMetadata(inputData)

    return toAppPreview(metadata)
  },
})

export const fetchAppMetadataTool = createTool({
  id: "fetch-app-metadata",
  description:
    "Fetch normalized public App Store metadata through Apple's public lookup endpoint.",
  inputSchema: parsedAppStoreUrlSchema,
  outputSchema: appStoreMetadataSchema,
  execute: async (inputData) => fetchAppMetadata(inputData),
})

export const fetchPageSupplementTool = createTool({
  id: "fetch-page-supplement",
  description:
    "Scrape page-level App Store signals that the lookup endpoint may not expose.",
  inputSchema: appStoreMetadataSchema,
  outputSchema: pageSupplementSchema,
  execute: async (inputData) =>
    fetchPageSupplement(appStoreMetadataSchema.parse(inputData)),
})

export const discoverCompetitorsTool = createTool({
  id: "discover-competitors",
  description:
    "Find plausible top competitors for the same country and category using Apple's public app search endpoint.",
  inputSchema: appStoreMetadataSchema,
  outputSchema: z.array(competitorSchema),
  execute: async (inputData) =>
    discoverCompetitors(appStoreMetadataSchema.parse(inputData)),
})

export const buildAuditEvidenceTool = createTool({
  id: "build-audit-evidence",
  description:
    "Fetch the complete public evidence bundle needed for an ASO audit.",
  inputSchema: parsedAppStoreUrlSchema,
  outputSchema: auditEvidenceSchema,
  execute: async (inputData) => {
    const metadata = await fetchAppMetadata(inputData)
    const [pageSupplement, competitors] = await Promise.all([
      fetchPageSupplement(metadata),
      discoverCompetitors(metadata),
    ])

    return {
      metadata,
      pageSupplement,
      competitors,
    }
  },
})

// Agent-facing tools — accept a raw URL so the LLM doesn't have to pre-parse it.

export const fetchAppPreviewFromUrlTool = createTool({
  id: "fetch-app-preview-from-url",
  description:
    "Fetch basic App Store listing details from an Apple App Store URL so the user can confirm which app they want audited.",
  inputSchema: z.object({
    url: z.string().url().describe("An Apple App Store URL (apps.apple.com)"),
  }),
  outputSchema: appPreviewSchema,
  execute: async (inputData) => {
    const parsed = parseAppStoreUrl(inputData.url)
    const metadata = await fetchAppMetadata(parsed)
    return toAppPreview(metadata)
  },
})

export const runAuditTool = createTool({
  id: "run-aso-audit",
  description:
    "Run a complete 10-dimension ASO audit for an Apple App Store listing. Call this only after the user has confirmed the app they want audited.",
  inputSchema: z.object({
    appUrl: z
      .string()
      .url()
      .describe("The Apple App Store URL confirmed by the user"),
  }),
  outputSchema: asoAuditSchema,
  execute: async (inputData) => {
    const parsed = parseAppStoreUrl(inputData.appUrl)
    const metadata = await fetchAppMetadata(parsed)
    const [pageSupplement, competitors] = await Promise.all([
      fetchPageSupplement(metadata),
      discoverCompetitors(metadata),
    ])
    const evidence = { metadata, pageSupplement, competitors }

    try {
      const { asoAuditAgent } = await import("../agents/aso-audit-agent")
      const { normalizeScoreCard } = await import("@/lib/aso")
      const { withDefaultGenerateOptions } = await import("@/server/config/env")
      const response = await asoAuditAgent.generate(
        `Audit this App Store listing using the provided evidence.\n\n${JSON.stringify(evidence, null, 2)}`,
        withDefaultGenerateOptions({
          maxSteps: 1,
          structuredOutput: {
            schema: asoAuditSchema,
            jsonPromptInjection: true,
          },
        })
      )
      const audit = asoAuditSchema.parse(response.object)
      return { ...audit, scoreCard: normalizeScoreCard(audit.scoreCard) }
    } catch {
      const { createHeuristicAudit } = await import(
        "@/server/aso/audit-fallback"
      )
      return createHeuristicAudit(evidence)
    }
  },
})

export const appStoreTools = {
  parseAppStoreUrl: parseAppStoreUrlTool,
  fetchAppPreview: fetchAppPreviewTool,
  fetchAppMetadata: fetchAppMetadataTool,
  fetchPageSupplement: fetchPageSupplementTool,
  discoverCompetitors: discoverCompetitorsTool,
  buildAuditEvidence: buildAuditEvidenceTool,
  fetchAppPreviewFromUrl: fetchAppPreviewFromUrlTool,
  runAudit: runAuditTool,
}
