import {
  STREAM_HEADERS,
  asoAuditSchema,
  normalizeScoreCard,
  parseAppStoreUrl,
} from "@/lib/aso"
import {
  discoverCompetitors,
  fetchAppMetadata,
  fetchPageSupplement,
  toAppPreview,
} from "@/server/aso/apple-client"
import type { AppPreview, AsoAudit, AsoStreamEvent } from "@/types"
import { asoAuditAgent } from "@/mastra/agents/aso-audit-agent"
import { createHeuristicAudit } from "@/server/aso/audit-fallback"
import { withDefaultGenerateOptions } from "@/server/config/env"

type AuditProgressEvent = Extract<AsoStreamEvent, { type: "status" }>
type AuditProgressReporter = (event: AuditProgressEvent) => void

export async function getAppPreview(appUrl: string): Promise<AppPreview> {
  const parsedUrl = parseAppStoreUrl(appUrl)
  const metadata = await fetchAppMetadata(parsedUrl)

  return toAppPreview(metadata)
}

export async function runAudit(
  appUrl: string,
  onProgress?: AuditProgressReporter
): Promise<AsoAudit> {
  onProgress?.({
    type: "status",
    message: "Parsing App Store URL...",
    progress: 8,
  })

  const parsed = parseAppStoreUrl(appUrl)

  onProgress?.({
    type: "status",
    message: "Fetching public App Store metadata...",
    progress: 18,
  })

  const metadata = await fetchAppMetadata(parsed)

  onProgress?.({
    type: "status",
    message: "Scanning screenshots, page copy, and App Store signals...",
    progress: 38,
  })

  const pageSupplement = await fetchPageSupplement(metadata)

  onProgress?.({
    type: "status",
    message: "Finding comparable apps for competitive context...",
    progress: 58,
  })

  const competitors = await discoverCompetitors(metadata)
  const evidence = { metadata, pageSupplement, competitors }

  onProgress?.({
    type: "status",
    message: "Generating the structured ASO recommendations...",
    progress: 78,
  })

  try {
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

    onProgress?.({
      type: "status",
      message: "Normalizing scores and preparing the report...",
      progress: 94,
    })

    return {
      ...audit,
      scoreCard: normalizeScoreCard(audit.scoreCard),
    }
  } catch {
    onProgress?.({
      type: "status",
      message: "AI generation failed; preparing a fallback evidence-based audit...",
      progress: 88,
    })

    return createHeuristicAudit(evidence)
  }
}

export function createAuditStream(appUrl: string) {
  const encoder = new TextEncoder()

  return new Response(
    new ReadableStream({
      async start(controller) {
        const send = (event: AsoStreamEvent) => {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(event)}\n\n`)
          )
        }

        try {
          send({
            type: "status",
            message: "Fetching public App Store metadata...",
          })

          const preview = await getAppPreview(appUrl)
          send({
            type: "preview",
            preview,
          })

          send({
            type: "status",
            message: "Collecting screenshots, page signals, and competitors...",
          })

          send({
            type: "status",
            message: "Running the Mastra ASO audit workflow...",
          })

          const audit = await runAudit(appUrl)

          send({
            type: "audit",
            audit,
          })
        } catch (error) {
          send({
            type: "error",
            message:
              error instanceof Error
                ? error.message
                : "Something went wrong while auditing this listing.",
          })
        } finally {
          controller.close()
        }
      },
    }),
    {
      headers: STREAM_HEADERS,
    }
  )
}
