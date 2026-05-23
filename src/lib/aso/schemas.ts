import { z } from "zod"

import { ASO_DIMENSIONS } from "./constants"

export const dimensionIdSchema = z.enum(
  ASO_DIMENSIONS.map((dimension) => dimension.id) as [
    (typeof ASO_DIMENSIONS)[number]["id"],
    ...(typeof ASO_DIMENSIONS)[number]["id"][],
  ]
)

export const parsedAppStoreUrlSchema = z.object({
  originalUrl: z.string().url(),
  trackId: z.string().regex(/^\d+$/),
  country: z.string().length(2),
})

export const appPreviewSchema = z.object({
  trackId: z.string(),
  country: z.string(),
  name: z.string(),
  developer: z.string(),
  iconUrl: z.string().url().optional(),
  category: z.string(),
  genres: z.array(z.string()).default([]),
  appStoreUrl: z.string().url(),
  ratingAverage: z.number().nullable(),
  ratingCount: z.number().nullable(),
})

export const appStoreMetadataSchema = appPreviewSchema.extend({
  subtitle: z.string().nullable(),
  description: z.string(),
  releaseNotes: z.string().nullable(),
  version: z.string().nullable(),
  price: z.number().nullable(),
  currency: z.string().nullable(),
  screenshots: z.array(z.string().url()),
  ipadScreenshots: z.array(z.string().url()),
  appletvScreenshots: z.array(z.string().url()),
  artworkUrls: z.array(z.string().url()),
  supportedDevices: z.array(z.string()),
  languageCodes: z.array(z.string()),
  contentRating: z.string().nullable(),
  sellerName: z.string().nullable(),
  minimumOsVersion: z.string().nullable(),
  currentVersionRatingAverage: z.number().nullable(),
  currentVersionRatingCount: z.number().nullable(),
  updatedAt: z.string().nullable(),
  fetchedAt: z.string(),
})

export const pageSupplementSchema = z.object({
  subtitle: z.string().nullable(),
  promotionalText: z.string().nullable(),
  hasAppPreviewVideo: z.boolean(),
  visibleText: z.string(),
})

export const competitorSchema = z.object({
  trackId: z.string(),
  name: z.string(),
  developer: z.string(),
  category: z.string(),
  ratingAverage: z.number().nullable(),
  ratingCount: z.number().nullable(),
  iconUrl: z.string().url().optional(),
  appStoreUrl: z.string().url(),
  screenshotCount: z.number(),
  matchReason: z.string(),
})

export const auditEvidenceSchema = z.object({
  metadata: appStoreMetadataSchema,
  pageSupplement: pageSupplementSchema,
  competitors: z.array(competitorSchema),
})

export const dimensionScoreSchema = z.object({
  id: dimensionIdSchema,
  label: z.string(),
  weight: z.number(),
  score: z.number().min(0).max(10),
  weightedScore: z.number().min(0).max(100),
  rationale: z.string(),
  evidence: z.array(z.string()).default([]),
})

export const recommendationSchema = z.object({
  title: z.string(),
  priority: z.enum(["high", "medium", "low"]),
  impact: z.enum(["high", "medium", "low"]),
  effort: z.enum(["low", "medium", "high"]),
  evidence: z.string(),
  recommendation: z.string(),
  before: z.string().nullable().optional(),
  after: z.string().nullable().optional(),
})

export const competitorComparisonSchema = z.object({
  name: z.string(),
  category: z.string(),
  ratingAverage: z.number().nullable(),
  ratingCount: z.number().nullable(),
  screenshotCount: z.number(),
  strengths: z.string(),
  gap: z.string(),
})

export const asoAuditSchema = z.object({
  appName: z.string(),
  developer: z.string(),
  country: z.string(),
  overallScore: z.number().min(0).max(100),
  summary: z.string(),
  scoreCard: z.array(dimensionScoreSchema).length(10),
  quickWins: z.array(recommendationSchema).min(3).max(5),
  highImpactChanges: z.array(recommendationSchema).min(3).max(5),
  strategicRecommendations: z.array(recommendationSchema).min(3).max(5),
  competitorComparison: z.array(competitorComparisonSchema).max(3),
  caveats: z.array(z.string()).default([]),
})

export const auditRequestSchema = z.object({
  appUrl: z.string().url(),
})

export const streamEventSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("status"),
    message: z.string(),
    progress: z.number().min(0).max(100).optional(),
  }),
  z.object({
    type: z.literal("preview"),
    preview: appPreviewSchema,
  }),
  z.object({
    type: z.literal("audit"),
    audit: asoAuditSchema,
  }),
  z.object({
    type: z.literal("error"),
    message: z.string(),
  }),
])
