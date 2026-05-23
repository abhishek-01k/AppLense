import { z } from "zod"

import { STREAM_HEADERS } from "@/lib/aso"
import { mastra } from "@/mastra"
import { getAppPreview, runAudit } from "@/server/aso/audit-service"
import { withDefaultGenerateOptions } from "@/server/config/env"
import type { AppPreview, AsoAudit, AsoStreamEvent } from "@/types"

const messageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string(),
})

const requestSchema = z.object({
  message: z.string().min(1),
  history: z.array(messageSchema).default([]),
})

const APPLE_URL_PATTERN = /https?:\/\/(?:apps|itunes)\.apple\.com\/[^\s"'<>]+/i
const CONFIRMATION_PATTERN =
  /\b(?:yes|yeah|yep|sure|ok|okay|go ahead|run it|audit it|confirm)\b/i

export async function POST(request: Request) {
  const body = requestSchema.parse(await request.json())
  const encoder = new TextEncoder()

  return new Response(
    new ReadableStream({
      async start(controller) {
        const send = (event: AsoStreamEvent | { type: "text"; content: string }) => {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(event)}\n\n`)
          )
        }

        try {
          const currentAppUrl = extractAppStoreUrl(body.message)
          const previousAppUrl = extractLatestAppStoreUrl(body.history)

          if (
            CONFIRMATION_PATTERN.test(body.message) &&
            (currentAppUrl || previousAppUrl)
          ) {
            const appUrl = currentAppUrl ?? previousAppUrl
            if (!appUrl) return

            send({
              type: "status",
              message: "Collecting screenshots, page signals, and competitors...",
            })
            send({
              type: "status",
              message: "Running the Mastra ASO audit workflow...",
            })

            const audit = await runAudit(appUrl)
            send({ type: "audit", audit })
            return
          }

          if (currentAppUrl) {
            const preview = await getAppPreview(currentAppUrl)
            send({ type: "preview", preview })
            send({
              type: "text",
              content: `Is this the app you meant: ${preview.name} by ${preview.developer}? Say yes to run the full audit.`,
            })
            return
          }

          const agent = mastra.getAgent("appLenseAgent")

          // Pass conversation history so the agent has context across turns
          const historyLines = body.history
            .map(
              (m) =>
                `${m.role === "user" ? "User" : "AppLense"}: ${m.content}`
            )
            .join("\n")

          const prompt = historyLines
            ? `${historyLines}\nUser: ${body.message}`
            : body.message

          const result = await agent.generate(
            prompt,
            withDefaultGenerateOptions({ maxSteps: 5 })
          )

          // Emit preview card if agent fetched listing details
          const previewResult = result.toolResults.find(
            (t) => t.payload.toolName === "fetch-app-preview-from-url"
          )
          if (previewResult) {
            send({
              type: "preview",
              preview: previewResult.payload.result as AppPreview,
            })
          }

          // Emit full audit if agent ran a complete audit
          const auditResult = result.toolResults.find(
            (t) => t.payload.toolName === "run-aso-audit"
          )
          if (auditResult) {
            send({
              type: "audit",
              audit: auditResult.payload.result as AsoAudit,
            })
          }

          // Always emit the agent's text reply
          if (result.text) {
            send({ type: "text", content: result.text })
          }
        } catch (error) {
          send({
            type: "error",
            message:
              error instanceof Error
                ? error.message
                : "Something went wrong. Please try again.",
          })
        } finally {
          controller.close()
        }
      },
    }),
    { headers: STREAM_HEADERS }
  )
}

function extractLatestAppStoreUrl(history: Array<z.infer<typeof messageSchema>>) {
  for (const message of history.toReversed()) {
    const url = extractAppStoreUrl(message.content)
    if (url) return url
  }

  return null
}

function extractAppStoreUrl(content: string) {
  return content.match(APPLE_URL_PATTERN)?.[0] ?? null
}
