
import {
  DEFAULT_GROQ_AUDIT_MODEL,
  DEFAULT_KIMI_AUDIT_MODEL,
  GROQ_OPENAI_COMPATIBLE_URL,
  KIMI_OPENAI_COMPATIBLE_URL,
} from "@/lib/aso"

type LlmProviderConfig = {
  providerId: "groq" | "kimi"
  modelId: string
  url: string
  apiKey: string
}

export const env = {
  auditModel: process.env.MASTRA_MODEL,
  groqModel: process.env.GROQ_MODEL,
  kimiModel: process.env.KIMI_MODEL,
  groqApiKey: process.env.GROQ_API_KEY,
  kimiApiKey: process.env.KIMI_API_KEY ?? process.env.MOONSHOT_API_KEY,
  firecrawlApiKey: process.env.FIRECRAWL_API_KEY,
  nodeEnv: process.env.NODE_ENV ?? "development",
} as const

export function hasConfiguredLlm() {
  return Boolean(getActiveProviderConfig())
}

export function getDefaultGenerateOptions() {
  const activeProvider = getActiveProviderConfig()

  if (activeProvider?.providerId === "kimi") {
    return {
      temperature: 1,
    }
  }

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
  return getActiveProviderConfig() ?? getDefaultModelForEnvironment()
}

export function getAuditModelDisplayConfig() {
  const activeProvider = getActiveProviderConfig()

  if (activeProvider) {
    return {
      providerId: activeProvider.providerId,
      modelId: activeProvider.modelId,
    }
  }

  return {
    providerId: env.nodeEnv === "production" ? "kimi" : "groq",
    modelId: getDefaultModelForEnvironment(),
  }
}

function getActiveProviderConfig(): LlmProviderConfig | null {
  if (env.nodeEnv === "production") {
    return getKimiProviderConfig()
  }

  return getGroqProviderConfig() ?? getKimiProviderConfig()
}

function getGroqProviderConfig(): LlmProviderConfig | null {
  if (!env.groqApiKey) return null

  return {
    providerId: "groq",
    modelId: env.groqModel ?? env.auditModel ?? DEFAULT_GROQ_AUDIT_MODEL,
    url: GROQ_OPENAI_COMPATIBLE_URL,
    apiKey: env.groqApiKey,
  }
}

function getKimiProviderConfig(): LlmProviderConfig | null {
  if (!env.kimiApiKey) return null

  return {
    providerId: "kimi",
    modelId: env.kimiModel ?? env.auditModel ?? DEFAULT_KIMI_AUDIT_MODEL,
    url: KIMI_OPENAI_COMPATIBLE_URL,
    apiKey: env.kimiApiKey,
  }
}

function getDefaultModelForEnvironment() {
  if (env.nodeEnv === "production") {
    return env.kimiModel ?? env.auditModel ?? DEFAULT_KIMI_AUDIT_MODEL
  }

  return env.groqModel ?? env.auditModel ?? DEFAULT_GROQ_AUDIT_MODEL
}
