import { APP_STORE_HOSTNAMES, DEFAULT_COUNTRY } from "./constants"
import type { ParsedAppStoreUrl } from "@/types"

const APPLE_URL_PATTERN = /https?:\/\/(?:apps|itunes)\.apple\.com\/[^\s"'<>]+/i
const APP_ID_PATTERN = /(?:^|\/)id(\d+)(?:\D|$)/

export function parseAppStoreUrl(rawUrl: string): ParsedAppStoreUrl {
  let url: URL

  try {
    url = new URL(extractAppleUrl(rawUrl))
  } catch {
    throw new Error("Please paste a valid Apple App Store URL.")
  }

  if (!APP_STORE_HOSTNAMES.has(url.hostname.toLowerCase())) {
    throw new Error("The URL must be from apps.apple.com.")
  }

  const trackId = extractTrackId(url)

  if (!trackId) {
    throw new Error("Could not find an App Store app id in the URL.")
  }

  return {
    originalUrl: url.toString(),
    trackId,
    country: extractCountry(url),
  }
}

function extractAppleUrl(rawUrl: string) {
  const trimmedUrl = rawUrl.trim()
  const matchedUrl = trimmedUrl.match(APPLE_URL_PATTERN)?.[0] ?? trimmedUrl

  return matchedUrl.replace(/[.,;:!?)]$/, "")
}

function extractTrackId(url: URL) {
  const pathMatch = url.pathname.match(APP_ID_PATTERN)

  if (pathMatch?.[1]) {
    return pathMatch[1]
  }

  const queryId = url.searchParams.get("id")

  return queryId && /^\d+$/.test(queryId) ? queryId : null
}

function extractCountry(url: URL) {
  const country = url.pathname.split("/").filter(Boolean)[0]

  return country && /^[a-z]{2}$/i.test(country)
    ? country.toLowerCase()
    : DEFAULT_COUNTRY
}
