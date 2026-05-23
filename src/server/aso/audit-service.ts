import { STREAM_HEADERS, parseAppStoreUrl } from "@/lib/aso"
import { mastra } from "@/mastra"
import { fetchAppMetadata, toAppPreview } from "@/server/aso/apple-client"
import type { AppPreview, AsoAudit, AsoStreamEvent } from "@/types"

export async function getAppPreview(appUrl: string): Promise<AppPreview> {
  const parsedUrl = parseAppStoreUrl(appUrl)
  const metadata = await fetchAppMetadata(parsedUrl)

  return toAppPreview(metadata)
}

export async function runAudit(appUrl: string): Promise<AsoAudit> {
  const workflow = mastra.getWorkflow("asoAuditWorkflow")
  const run = await workflow.createRunAsync()
  const result = await run.start({
    inputData: {
      appUrl,
    },
  })

  if (result.status !== "success") {
    throw new Error("ASO audit workflow did not complete successfully.")
  }

  return result.result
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
