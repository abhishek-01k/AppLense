import type { z } from "zod"

import type {
  appPreviewSchema,
  appStoreMetadataSchema,
  asoAuditSchema,
  auditEvidenceSchema,
  auditRequestSchema,
  competitorComparisonSchema,
  competitorSchema,
  dimensionIdSchema,
  dimensionScoreSchema,
  pageSupplementSchema,
  parsedAppStoreUrlSchema,
  recommendationSchema,
  streamEventSchema,
} from "@/lib/aso/schemas"

export type DimensionId = z.infer<typeof dimensionIdSchema>

export type ParsedAppStoreUrl = z.infer<typeof parsedAppStoreUrlSchema>

export type AppPreview = z.infer<typeof appPreviewSchema>

export type AppStoreMetadata = z.infer<typeof appStoreMetadataSchema>

export type PageSupplement = z.infer<typeof pageSupplementSchema>

export type Competitor = z.infer<typeof competitorSchema>

export type AuditEvidence = z.infer<typeof auditEvidenceSchema>

export type DimensionScore = z.infer<typeof dimensionScoreSchema>

export type Recommendation = z.infer<typeof recommendationSchema>

export type CompetitorComparison = z.infer<typeof competitorComparisonSchema>

export type AsoAudit = z.infer<typeof asoAuditSchema>

export type AuditRequest = z.infer<typeof auditRequestSchema>

export type AsoStreamEvent = z.infer<typeof streamEventSchema>
