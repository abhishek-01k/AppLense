import type { useAsoAudit } from "@/hooks/use-aso-audit"
import type {
  AppPreview,
  AsoAudit,
  CompetitorComparison,
  Recommendation,
} from "@/types/aso"

export type AuditStatus =
  | "idle"
  | "previewing"
  | "awaiting-confirmation"
  | "auditing"
  | "complete"
  | "error"

export type ChatMessage = {
  id: string
  role: "user" | "assistant"
  content: string
}

export type ChatEntry =
  | {
      id: string
      type: "message"
      message: ChatMessage
    }
  | {
      id: string
      type: "preview"
      preview: AppPreview
    }
  | {
      id: string
      type: "audit"
      audit: AsoAudit
    }

export type UseAsoAuditResult = ReturnType<typeof useAsoAudit>

export type AppPreviewCardProps = {
  preview: AppPreview
  isAuditing: boolean
  onConfirm: (appUrl: string) => void
}

export type ScoreCardProps = {
  audit: AsoAudit
}

export type RecommendationSectionProps = {
  title: string
  description: string
  recommendations: Recommendation[]
}

export type CompetitorTableProps = {
  competitors: CompetitorComparison[]
}

export type ProgressTimelineProps = {
  items: string[]
  percent: number
  isRunning: boolean
}
