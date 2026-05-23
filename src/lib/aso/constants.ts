export const APP_STORE_HOSTNAMES = new Set([
  "apps.apple.com",
  "itunes.apple.com",
])

export const DEFAULT_COUNTRY = "us"

export const CONVERSATIONAL_AGENT_ID = "appLenseAgent"

export const CONVERSATIONAL_AGENT_NAME = "AppLense"

export const APPLE_LOOKUP_BASE_URL = "https://itunes.apple.com/lookup"

export const APPLE_SEARCH_BASE_URL = "https://itunes.apple.com/search"

export const APP_STORE_LIMITS = {
  title: 30,
  subtitle: 30,
  keywordField: 100,
  screenshotSlots: 10,
  previewMinSeconds: 15,
  previewMaxSeconds: 30,
} as const

export const ASO_DIMENSIONS = [
  {
    id: "title",
    label: "Title",
    weight: 20,
    limit: APP_STORE_LIMITS.title,
  },
  {
    id: "subtitle",
    label: "Subtitle",
    weight: 15,
    limit: APP_STORE_LIMITS.subtitle,
  },
  {
    id: "keywordField",
    label: "Keyword Field",
    weight: 15,
    limit: APP_STORE_LIMITS.keywordField,
  },
  {
    id: "description",
    label: "Description",
    weight: 10,
  },
  {
    id: "screenshots",
    label: "Screenshots",
    weight: 15,
  },
  {
    id: "appPreview",
    label: "App Preview",
    weight: 5,
  },
  {
    id: "ratingsReviews",
    label: "Ratings & Reviews",
    weight: 15,
  },
  {
    id: "icon",
    label: "Icon",
    weight: 5,
  },
  {
    id: "conversionSignals",
    label: "Conversion Signals",
    weight: 5,
  },
  {
    id: "competitivePosition",
    label: "Competitive Position",
    weight: 5,
  },
] as const

export const SCORE_TOTAL_WEIGHT = ASO_DIMENSIONS.reduce(
  (total, dimension) => total + dimension.weight,
  0
)

export const MAX_COMPETITORS = 3

export const DEFAULT_GROQ_AUDIT_MODEL = "llama-3.3-70b-versatile"

export const DEFAULT_KIMI_AUDIT_MODEL = "kimi-k2.6"

export const GROQ_OPENAI_COMPATIBLE_URL = "https://api.groq.com/openai/v1"

export const KIMI_OPENAI_COMPATIBLE_URL = "https://api.moonshot.ai/v1"

export const STREAM_HEADERS = {
  "Content-Type": "text/event-stream; charset=utf-8",
  "Cache-Control": "no-cache, no-transform",
  Connection: "keep-alive",
} as const
