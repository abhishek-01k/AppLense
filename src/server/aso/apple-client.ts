import * as cheerio from "cheerio"

import {
  APP_STORE_LIMITS,
  APPLE_LOOKUP_BASE_URL,
  APPLE_SEARCH_BASE_URL,
  MAX_COMPETITORS,
  appStoreMetadataSchema,
  competitorSchema,
  getSearchKeywords,
} from "@/lib/aso"
import type {
  AppPreview,
  AppleLookupResponse,
  AppleSoftwareResult,
  AppStoreMetadata,
  Competitor,
  PageSupplement,
  ParsedAppStoreUrl,
} from "@/types"

export async function fetchAppMetadata(
  parsedUrl: ParsedAppStoreUrl
): Promise<AppStoreMetadata> {
  const lookupUrl = new URL(APPLE_LOOKUP_BASE_URL)
  lookupUrl.searchParams.set("id", parsedUrl.trackId)
  lookupUrl.searchParams.set("country", parsedUrl.country)

  const response = await fetchJson<AppleLookupResponse>(lookupUrl)
  const result = response.results[0]

  if (!result || response.resultCount === 0) {
    throw new Error("Apple did not return a listing for that app id.")
  }

  return normalizeMetadata(result, parsedUrl.country)
}

export async function fetchPageSupplement(
  metadata: AppStoreMetadata
): Promise<PageSupplement> {
  try {
    const response = await fetch(metadata.appStoreUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; ASOAuditAgent/1.0; +https://example.com)",
      },
      next: { revalidate: 300 },
    })

    if (!response.ok) {
      throw new Error(`Apple page returned ${response.status}`)
    }

    const html = await response.text()
    const $ = cheerio.load(html)
    const subtitle =
      $("[data-test-we-subtitle]").first().text().trim() ||
      $(".we-truncate--subtitle").first().text().trim() ||
      null
    const promotionalText =
      $("[data-test-bidi]").first().text().trim() ||
      $('[class*="promotional"]').first().text().trim() ||
      null
    const visibleText = $("body").text().replace(/\s+/g, " ").trim()
    const hasAppPreviewVideo =
      html.includes("we-artwork--video") ||
      html.includes("video-preview") ||
      $("video").length > 0

    return {
      subtitle,
      promotionalText,
      hasAppPreviewVideo,
      visibleText: visibleText.slice(0, 8000),
    }
  } catch {
    return {
      subtitle: null,
      promotionalText: null,
      hasAppPreviewVideo: false,
      visibleText: "",
    }
  }
}

export async function discoverCompetitors(
  metadata: AppStoreMetadata
): Promise<Competitor[]> {
  // Search by app name to find apps that appear when users search for this app — real competitors.
  // Fall back to genre keywords if the name search returns nothing useful.
  const nameResults = await searchApps(metadata.name, metadata)
  if (nameResults.length >= MAX_COMPETITORS) {
    return nameResults.slice(0, MAX_COMPETITORS)
  }

  const genreKeywords = getSearchKeywords(...metadata.genres, metadata.category)
  const fallbackResults = await searchApps(
    genreKeywords.slice(0, 3).join(" ") || metadata.category,
    metadata
  )

  const combined = [...nameResults, ...fallbackResults].filter(
    (competitor, index, all) =>
      all.findIndex((c) => c.trackId === competitor.trackId) === index
  )

  return combined
    .sort((a, b) => scoreCompetitor(b, metadata) - scoreCompetitor(a, metadata))
    .slice(0, MAX_COMPETITORS)
}

async function searchApps(
  query: string,
  metadata: AppStoreMetadata
): Promise<Competitor[]> {
  const searchUrl = new URL(APPLE_SEARCH_BASE_URL)
  searchUrl.searchParams.set("entity", "software")
  searchUrl.searchParams.set("country", metadata.country)
  searchUrl.searchParams.set("term", query)
  searchUrl.searchParams.set("limit", "20")

  const response = await fetchJson<AppleLookupResponse>(searchUrl)
  return response.results
    .filter((result) => String(result.trackId) !== metadata.trackId)
    .map((result) => normalizeCompetitor(result, metadata))
    .filter((competitor): competitor is Competitor => Boolean(competitor))
    .sort((a, b) => scoreCompetitor(b, metadata) - scoreCompetitor(a, metadata))
}

export function toAppPreview(metadata: AppStoreMetadata): AppPreview {
  return {
    trackId: metadata.trackId,
    country: metadata.country,
    name: metadata.name,
    developer: metadata.developer,
    iconUrl: metadata.iconUrl,
    category: metadata.category,
    genres: metadata.genres,
    appStoreUrl: metadata.appStoreUrl,
    ratingAverage: metadata.ratingAverage,
    ratingCount: metadata.ratingCount,
  }
}

async function fetchJson<T>(url: URL): Promise<T> {
  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
    },
    next: { revalidate: 300 },
  })

  if (!response.ok) {
    throw new Error(`Apple API returned ${response.status}`)
  }

  return response.json() as Promise<T>
}

function normalizeMetadata(
  result: AppleSoftwareResult,
  country: string
): AppStoreMetadata {
  const trackId = requiredString(result.trackId, "trackId")
  const artworkUrls = [
    result.artworkUrl60,
    result.artworkUrl100,
    result.artworkUrl512,
  ].filter(Boolean) as string[]

  return appStoreMetadataSchema.parse({
    trackId,
    country,
    name: requiredString(result.trackName, "trackName"),
    developer: requiredString(result.artistName, "artistName"),
    iconUrl: result.artworkUrl512 ?? result.artworkUrl100,
    category: result.primaryGenreName ?? "Unknown",
    genres: result.genres ?? [],
    appStoreUrl:
      result.trackViewUrl ??
      `https://apps.apple.com/${country}/app/id${trackId}`,
    ratingAverage: result.averageUserRating ?? null,
    ratingCount: result.userRatingCount ?? null,
    subtitle: null,
    description: result.description ?? "",
    releaseNotes: result.releaseNotes ?? null,
    version: result.version ?? null,
    price: result.price ?? null,
    currency: result.currency ?? null,
    screenshots: result.screenshotUrls ?? [],
    ipadScreenshots: result.ipadScreenshotUrls ?? [],
    appletvScreenshots: result.appletvScreenshotUrls ?? [],
    artworkUrls,
    supportedDevices: result.supportedDevices ?? [],
    languageCodes: result.languageCodesISO2A ?? [],
    contentRating: result.contentAdvisoryRating ?? null,
    sellerName: result.sellerName ?? null,
    minimumOsVersion: result.minimumOsVersion ?? null,
    currentVersionRatingAverage:
      result.averageUserRatingForCurrentVersion ?? null,
    currentVersionRatingCount: result.userRatingCountForCurrentVersion ?? null,
    updatedAt: result.currentVersionReleaseDate ?? null,
    fetchedAt: new Date().toISOString(),
  })
}

function normalizeCompetitor(
  result: AppleSoftwareResult,
  metadata: AppStoreMetadata
) {
  if (!result.trackId || !result.trackName || !result.artistName) {
    return null
  }

  return competitorSchema.parse({
    trackId: String(result.trackId),
    name: result.trackName,
    developer: result.artistName,
    category: result.primaryGenreName ?? "Unknown",
    ratingAverage: result.averageUserRating ?? null,
    ratingCount: result.userRatingCount ?? null,
    iconUrl: result.artworkUrl512 ?? result.artworkUrl100,
    appStoreUrl:
      result.trackViewUrl ??
      `https://apps.apple.com/${metadata.country}/app/id${result.trackId}`,
    screenshotCount: result.screenshotUrls?.length ?? 0,
    matchReason:
      result.primaryGenreName === metadata.category
        ? `Same ${metadata.category} category`
        : "Matched App Store search keywords",
  })
}

function scoreCompetitor(competitor: Competitor, metadata: AppStoreMetadata) {
  let score = competitor.ratingCount ?? 0

  if (competitor.category === metadata.category) {
    score += 100_000
  }

  if (competitor.ratingAverage && metadata.ratingAverage) {
    score += competitor.ratingAverage * 1000
  }

  return score
}

function requiredString(value: unknown, field: string) {
  if (value === undefined || value === null || value === "") {
    throw new Error(`Apple listing is missing ${field}.`)
  }

  return String(value)
}

export function getScreenshotSlotUtilization(metadata: AppStoreMetadata) {
  return Math.min(
    10,
    Math.round(
      (metadata.screenshots.length / APP_STORE_LIMITS.screenshotSlots) * 10
    )
  )
}
