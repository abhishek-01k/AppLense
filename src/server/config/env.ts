
import {
  DEFAULT_GROQ_AUDIT_MODEL,
  GROQ_OPENAI_COMPATIBLE_URL,
} from "@/lib/aso"

type LlmProviderConfig = {
  providerId: "groq"
  modelId: string
  url?: string
  apiKey: string
}

type LlmProviderId = LlmProviderConfig["providerId"]
type MastraModelId = `${LlmProviderId}/${string}`
type MastraModelConfig = {
  id: MastraModelId
  url?: string
  apiKey: string
}

export const env = {
  groqModel: process.env.GROQ_MODEL,
  groqApiKey: process.env.GROQ_API_KEY,
  firecrawlApiKey: process.env.FIRECRAWL_API_KEY,
} as const

export function hasConfiguredLlm() {
  return Boolean(getGroqProviderConfig())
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

export function getAuditModelConfig(): MastraModelId | MastraModelConfig {
  const activeProvider = getGroqProviderConfig()

  if (!activeProvider) {
    return toMastraModelId("groq", getDefaultGroqModel())
  }

  return {
    id: toMastraModelId(activeProvider.providerId, activeProvider.modelId),
    ...(activeProvider.url ? { url: activeProvider.url } : {}),
    apiKey: activeProvider.apiKey,
  }
}

export function getAuditModelDisplayConfig() {
  const activeProvider = getGroqProviderConfig()

  if (activeProvider) {
    return {
      providerId: activeProvider.providerId,
      modelId: activeProvider.modelId,
    }
  }

  return {
    providerId: "groq",
    modelId: getDefaultGroqModel(),
  }
}

function toMastraModelId(
  providerId: LlmProviderId,
  modelId: string
): MastraModelId {
  return `${providerId}/${modelId}`
}

function getGroqProviderConfig(): LlmProviderConfig | null {
  if (!env.groqApiKey) return null

  return {
    providerId: "groq",
    modelId: getDefaultGroqModel(),
    url: GROQ_OPENAI_COMPATIBLE_URL,
    apiKey: env.groqApiKey,
  }
}

function getDefaultGroqModel() {
  return env.groqModel ?? DEFAULT_GROQ_AUDIT_MODEL
}
