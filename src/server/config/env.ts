
import {
  DEFAULT_GROQ_AUDIT_MODEL,
  GROQ_OPENAI_COMPATIBLE_URL,
} from "@/lib/aso"

export const env = {
  auditModel: process.env.MASTRA_MODEL ?? DEFAULT_GROQ_AUDIT_MODEL,
  groqApiKey: process.env.GROQ_API_KEY,
  firecrawlApiKey: process.env.FIRECRAWL_API_KEY,
  nodeEnv: process.env.NODE_ENV ?? "development",
} as const

export function hasConfiguredLlm() {
  return Boolean(env.groqApiKey)
}

export function getDefaultGenerateOptions() {
  return {}
}

export function withDefaultGenerateOptions<TOptions extends object>(
  options: TOptions
) {
  return {
    ...getDefaultGenerateOptions(),
    ...options,
  }
}

export function getAuditModelConfig() {
  if (env.groqApiKey) {
    return {
      providerId: "groq",
      modelId: env.auditModel,
      url: GROQ_OPENAI_COMPATIBLE_URL,
      apiKey: env.groqApiKey,
    } as const
  }

  return env.auditModel
}
