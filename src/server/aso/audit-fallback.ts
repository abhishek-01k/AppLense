import {
  APP_STORE_LIMITS,
  ASO_DIMENSIONS,
  calculateOverallScore,
  calculateWeightedScore,
  compactWhitespace,
  getFirstLines,
} from "@/lib/aso"
import type {
  AsoAudit,
  AuditEvidence,
  CompetitorComparison,
  DimensionId,
  DimensionScore,
  Recommendation,
} from "@/types"

export function createHeuristicAudit(evidence: AuditEvidence): AsoAudit {
  const scoreCard = ASO_DIMENSIONS.map((dimension) =>
    scoreDimension(dimension.id, evidence)
  )
  const overallScore = calculateOverallScore(scoreCard)

  return {
    appName: evidence.metadata.name,
    developer: evidence.metadata.developer,
    country: evidence.metadata.country.toUpperCase(),
    overallScore,
    summary: `${evidence.metadata.name} has a solid public listing foundation, but the audit found opportunities around text-field utilization, visual evidence, and competitive positioning.`,
    scoreCard,
    quickWins: buildQuickWins(evidence),
    highImpactChanges: buildHighImpactChanges(evidence),
    strategicRecommendations: buildStrategicRecommendations(evidence),
    competitorComparison: evidence.competitors.map(toCompetitorComparison),
    caveats: [
      "Apple's private keyword field is not publicly observable, so keyword-field recommendations are inferred from visible listing metadata.",
      "Recent review text and custom product pages are not available through Apple's public metadata endpoints.",
    ],
  }
}

function scoreDimension(
  id: DimensionId,
  evidence: AuditEvidence
): DimensionScore {
  const { metadata, pageSupplement, competitors } = evidence
  const subtitle = pageSupplement.subtitle ?? metadata.subtitle
  let score = 5
  let rationale = "Public evidence is limited for this dimension."
  let dimensionEvidence: string[] = []

  if (id === "title") {
    score = scoreTextField(metadata.name, APP_STORE_LIMITS.title)
    rationale =
      "Title score is based on character utilization and natural readability."
    dimensionEvidence = [
      `Title: "${metadata.name}" (${metadata.name.length}/30 chars)`,
    ]
  }

  if (id === "subtitle") {
    score = subtitle ? scoreTextField(subtitle, APP_STORE_LIMITS.subtitle) : 2
    rationale = subtitle
      ? "Subtitle score is based on visible subtitle utilization."
      : "No subtitle was visible in public metadata or page scrape."
    dimensionEvidence = subtitle
      ? [`Subtitle: "${subtitle}" (${subtitle.length}/30 chars)`]
      : ["Subtitle unavailable"]
  }

  if (id === "keywordField") {
    score = 4
    rationale =
      "The iOS keyword field is private; score reflects inferred risk from public title and subtitle keyword coverage."
    dimensionEvidence = [
      "Keyword field is not exposed by Apple's public listing metadata.",
    ]
  }

  if (id === "description") {
    const firstLines = getFirstLines(metadata.description)
    score = firstLines.length > 120 ? 7 : 5
    rationale =
      "Description score is based on above-the-fold hook and completeness."
    dimensionEvidence = [
      `First description lines: "${compactWhitespace(firstLines)}"`,
    ]
  }

  if (id === "screenshots") {
    const screenshotCount = metadata.screenshots.length
    score = Math.min(10, Math.max(2, Math.round((screenshotCount / 10) * 10)))
    rationale =
      "Screenshot score is based on public screenshot slot utilization."
    dimensionEvidence = [
      `${screenshotCount}/10 iPhone screenshot slots detected`,
    ]
  }

  if (id === "appPreview") {
    score = pageSupplement.hasAppPreviewVideo ? 7 : 3
    rationale = pageSupplement.hasAppPreviewVideo
      ? "An app preview video signal was detected on the page."
      : "No app preview video signal was detected on the public page."
    dimensionEvidence = [
      pageSupplement.hasAppPreviewVideo
        ? "App preview video detected"
        : "App preview video not detected",
    ]
  }

  if (id === "ratingsReviews") {
    const rating = metadata.ratingAverage ?? 0
    const count = metadata.ratingCount ?? 0
    score = Math.min(10, Math.round(rating * 1.5 + Math.log10(count + 1)))
    rationale = "Ratings score is based on average rating and rating volume."
    dimensionEvidence = [
      `Rating: ${metadata.ratingAverage ?? "unavailable"} from ${
        metadata.ratingCount ?? "unavailable"
      } ratings`,
    ]
  }

  if (id === "icon") {
    score = metadata.iconUrl ? 7 : 2
    rationale =
      "Icon score is limited to availability because visual distinctiveness requires human review."
    dimensionEvidence = [
      metadata.iconUrl ? "Icon artwork available" : "Icon artwork unavailable",
    ]
  }

  if (id === "conversionSignals") {
    score = pageSupplement.promotionalText || metadata.releaseNotes ? 6 : 3
    rationale =
      "Conversion signal score uses promotional text and release-note availability."
    dimensionEvidence = [
      pageSupplement.promotionalText
        ? `Promotional text: "${pageSupplement.promotionalText}"`
        : "Promotional text unavailable",
      metadata.releaseNotes
        ? "What's New text available"
        : "What's New unavailable",
    ]
  }

  if (id === "competitivePosition") {
    const topCompetitor = competitors[0]
    score = topCompetitor ? 6 : 3
    rationale =
      "Competitive score is based on competitor discovery and visible rating gaps."
    dimensionEvidence = topCompetitor
      ? [`Top discovered competitor: ${topCompetitor.name}`]
      : ["No close competitors found from public search"]
  }

  return {
    id,
    label: ASO_DIMENSIONS.find((dimension) => dimension.id === id)?.label ?? id,
    weight:
      ASO_DIMENSIONS.find((dimension) => dimension.id === id)?.weight ?? 0,
    score,
    weightedScore: calculateWeightedScore(id, score),
    rationale,
    evidence: dimensionEvidence,
  }
}

function scoreTextField(value: string, limit: number) {
  const utilization = value.length / limit

  if (utilization >= 0.8 && utilization <= 1) {
    return 8
  }

  if (utilization >= 0.55) {
    return 6
  }

  return 4
}

function buildQuickWins(evidence: AuditEvidence): Recommendation[] {
  const { metadata, pageSupplement } = evidence
  const subtitle = pageSupplement.subtitle ?? metadata.subtitle
  const titleAfter = suggestTitle(metadata.name, metadata.category)
  const subtitleAfter = subtitle
    ? improveSubtitle(subtitle, metadata.category)
    : `Best ${metadata.category} tools`

  return [
    {
      title: "Tighten the title around a primary search phrase",
      priority: "high",
      impact: "high",
      effort: "low",
      evidence: `Current title is "${metadata.name}" at ${metadata.name.length}/30 characters.`,
      recommendation:
        "Use remaining title space for a natural category or benefit keyword.",
      before: metadata.name,
      after: titleAfter,
    },
    {
      title: "Make the subtitle benefit-led",
      priority: "high",
      impact: "high",
      effort: "low",
      evidence: subtitle
        ? `Current subtitle is "${subtitle}".`
        : "No public subtitle was detected.",
      recommendation:
        "Use the subtitle for distinct secondary keywords instead of repeating the title.",
      before: subtitle,
      after: subtitleAfter,
    },
    {
      title: "Strengthen the first three description lines",
      priority: "medium",
      impact: "medium",
      effort: "low",
      evidence: `Current opening: "${compactWhitespace(getFirstLines(metadata.description))}".`,
      recommendation:
        "Lead with a sharper promise, proof point, and call to action before the App Store more cutoff.",
      before: getFirstLines(metadata.description),
      after: `Get more from ${metadata.name} in minutes.\nDiscover the core benefit, trusted by users worldwide.\nDownload today and start faster.`,
    },
    {
      title: "Use every available screenshot slot",
      priority: "medium",
      impact: "medium",
      effort: "low",
      evidence: `${metadata.screenshots.length}/10 iPhone screenshot slots detected.`,
      recommendation:
        "Add screenshots until all ten slots tell a complete conversion story.",
      before: `${metadata.screenshots.length} screenshots`,
      after: "10 screenshots with benefit-led captions",
    },
  ]
}

function buildHighImpactChanges(evidence: AuditEvidence): Recommendation[] {
  const { metadata, competitors } = evidence

  return [
    {
      title: "Create a keyword map before rewriting metadata",
      priority: "high",
      impact: "high",
      effort: "medium",
      evidence: `Visible metadata currently centers on "${metadata.name}" and "${metadata.category}".`,
      recommendation:
        "Map one primary keyword to the title, two to three secondary keywords to the subtitle, and unused long-tail terms to the keyword field.",
      before: "No public keyword map",
      after: `${metadata.category.toLowerCase()},${metadata.name.toLowerCase().replaceAll(" ", ",")}`,
    },
    {
      title: "Reframe screenshots around outcomes",
      priority: "high",
      impact: "high",
      effort: "medium",
      evidence: `${metadata.screenshots.length} screenshots are visible, but public metadata cannot verify OCR-friendly captions.`,
      recommendation:
        "Make the first three screenshots communicate the core value proposition with short, readable captions.",
      before: "Feature-led screenshot set",
      after: "Outcome-led screenshot set with large captions",
    },
    {
      title: "Close the rating proof gap",
      priority: "medium",
      impact: "high",
      effort: "medium",
      evidence: `Rating is ${metadata.ratingAverage ?? "unavailable"} across ${
        metadata.ratingCount ?? "unavailable"
      } ratings.`,
      recommendation:
        "Add review prompts after successful user moments and prioritize fixes for negative review themes.",
      before: "Generic review request timing",
      after: "Prompt after high-intent success events",
    },
    {
      title: "Benchmark against discovered competitors",
      priority: "medium",
      impact: "medium",
      effort: "medium",
      evidence: competitors[0]
        ? `${competitors[0].name} was selected as a same-category competitor.`
        : "No close public competitor was discovered.",
      recommendation:
        "Compare title keywords, first three screenshots, and rating proof against the top category competitors.",
      before: "Single-listing optimization",
      after: "Category-relative optimization plan",
    },
  ]
}

function buildStrategicRecommendations(
  evidence: AuditEvidence
): Recommendation[] {
  const { metadata, pageSupplement } = evidence

  return [
    {
      title: "Build a quarterly ASO testing cadence",
      priority: "medium",
      impact: "high",
      effort: "high",
      evidence: `Current version is ${metadata.version ?? "unknown"} and last update is ${
        metadata.updatedAt ?? "unknown"
      }.`,
      recommendation:
        "Refresh metadata, screenshots, and promotional text around seasonal demand and product releases.",
    },
    {
      title: "Invest in custom product pages",
      priority: "medium",
      impact: "high",
      effort: "high",
      evidence:
        "Custom product pages are not exposed through the public listing metadata.",
      recommendation:
        "Create audience-specific pages for high-intent keyword clusters and paid acquisition campaigns.",
    },
    {
      title: "Add or improve app preview video",
      priority: "low",
      impact: "medium",
      effort: "high",
      evidence: pageSupplement.hasAppPreviewVideo
        ? "An app preview video was detected."
        : "No app preview video signal was detected.",
      recommendation:
        "Use a 15-30 second preview with the core value shown in the first three seconds and no reliance on sound.",
    },
  ]
}

function suggestTitle(name: string, category: string) {
  const suffix = category.length <= 12 ? category : "App"
  const candidate = `${name}: ${suffix}`

  return candidate.length <= APP_STORE_LIMITS.title
    ? candidate
    : name.slice(0, APP_STORE_LIMITS.title)
}

function improveSubtitle(subtitle: string, category: string) {
  const candidate = `${category} made simple`

  return candidate.length <= APP_STORE_LIMITS.subtitle
    ? candidate
    : subtitle.slice(0, APP_STORE_LIMITS.subtitle)
}

function toCompetitorComparison(
  competitor: AuditEvidence["competitors"][number]
): CompetitorComparison {
  return {
    name: competitor.name,
    category: competitor.category,
    ratingAverage: competitor.ratingAverage,
    ratingCount: competitor.ratingCount,
    screenshotCount: competitor.screenshotCount,
    strengths: competitor.matchReason,
    gap: "Review title keywords, screenshot messaging, and rating proof against this listing.",
  }
}
