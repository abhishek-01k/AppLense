import { z } from "zod"

import { CONVERSATIONAL_AGENT_ID, STREAM_HEADERS } from "@/lib/aso"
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
const GENERIC_ERROR_MESSAGE = "Something went wrong. Please try again."

export async function POST(request: Request) {
  const parsedBody = await parseRequestBody(request)

  if (!parsedBody.success) {
    return Response.json({ error: parsedBody.error }, { status: 400 })
  }

  const body = parsedBody.data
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

            const audit = await runAudit(appUrl, send)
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

          const agent = mastra.getAgent(CONVERSATIONAL_AGENT_ID)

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
            message: getErrorMessage(error),
          })
        } finally {
          controller.close()
        }
      },
    }),
    { headers: STREAM_HEADERS }
  )
}

async function parseRequestBody(request: Request) {
  try {
    const result = requestSchema.safeParse(await request.json())

    if (!result.success) {
      return {
        success: false as const,
        error: "Please enter a message before starting the audit.",
      }
    }

    return { success: true as const, data: result.data }
  } catch {
    return {
      success: false as const,
      error: "Invalid request body. Please try again.",
    }
  }
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : GENERIC_ERROR_MESSAGE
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
