import { createStep, createWorkflow } from "@mastra/core/workflows"

import {
  asoAuditSchema,
  auditEvidenceSchema,
  auditRequestSchema,
  normalizeScoreCard,
} from "@/lib/aso"
import { createHeuristicAudit } from "@/server/aso/audit-fallback"
import { withDefaultGenerateOptions } from "@/server/config/env"

import { asoAuditAgent } from "../agents/aso-audit-agent"
import { buildAuditEvidenceTool } from "../tools/app-store-tools"

const buildEvidenceStep = createStep(buildAuditEvidenceTool)

const generateAuditStep = createStep({
  id: "generate-aso-audit",
  description:
    "Generate a structured ASO audit from public App Store evidence.",
  inputSchema: auditEvidenceSchema,
  outputSchema: asoAuditSchema,
  execute: async ({ inputData }) => {
    try {
      const response = await asoAuditAgent.generate(
        [
          {
            role: "user",
            content: `Audit this App Store listing using the provided evidence.\n\n${JSON.stringify(
              inputData,
              null,
              2
            )}`,
          },
        ],
        withDefaultGenerateOptions({
          maxSteps: 1,
          structuredOutput: {
            schema: asoAuditSchema,
            jsonPromptInjection: true,
          },
        })
      )

      const audit = asoAuditSchema.parse(response.object)
      return {
        ...audit,
        scoreCard: normalizeScoreCard(audit.scoreCard),
      }
    } catch {
      return createHeuristicAudit(inputData)
    }
  },
})

export const asoAuditWorkflow = createWorkflow({
  id: "aso-audit-workflow",
  description:
    "Fetch public App Store evidence and generate a structured ASO audit.",
  inputSchema: auditRequestSchema,
  outputSchema: asoAuditSchema,
})
  .map(async ({ inputData }) => {
    const { parseAppStoreUrl } = await import("@/lib/aso")

    return parseAppStoreUrl(inputData.appUrl)
  })
  .then(buildEvidenceStep)
  .then(generateAuditStep)
  .commit()
