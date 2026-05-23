const STOP_WORDS = new Set([
  "app",
  "apps",
  "and",
  "for",
  "the",
  "with",
  "your",
  "you",
  "ios",
  "iphone",
  "ipad",
])

export function truncateText(value: string, maxLength: number) {
  if (value.length <= maxLength) {
    return value
  }

  return `${value.slice(0, maxLength - 1).trimEnd()}…`
}

export function compactWhitespace(value: string) {
  return value.replace(/\s+/g, " ").trim()
}

export function getSearchKeywords(...values: Array<string | null | undefined>) {
  const tokens = values
    .flatMap((value) => value?.toLowerCase().split(/[^a-z0-9]+/) ?? [])
    .map((token) => token.trim())
    .filter((token) => token.length > 2 && !STOP_WORDS.has(token))

  return Array.from(new Set(tokens)).slice(0, 6)
}

export function getFirstLines(value: string, maxLines = 3) {
  return value
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, maxLines)
    .join("\n")
}
