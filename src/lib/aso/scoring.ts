import { ASO_DIMENSIONS, SCORE_TOTAL_WEIGHT } from "./constants"
import type { DimensionId, DimensionScore } from "@/types"

export function getDimensionMeta(id: DimensionId) {
  return ASO_DIMENSIONS.find((dimension) => dimension.id === id)
}

export function calculateWeightedScore(id: DimensionId, score: number) {
  const dimension = getDimensionMeta(id)

  if (!dimension) {
    return 0
  }

  return roundScore((score / 10) * dimension.weight)
}

export function calculateOverallScore(scoreCard: DimensionScore[]) {
  const weightedTotal = scoreCard.reduce(
    (total, dimension) => total + dimension.weightedScore,
    0
  )

  return Math.round((weightedTotal / SCORE_TOTAL_WEIGHT) * 100)
}

export function roundScore(value: number) {
  return Math.round(value * 10) / 10
}

export function normalizeScoreCard(scoreCard: DimensionScore[]) {
  return scoreCard.map((dimension) => {
    const meta = getDimensionMeta(dimension.id)
    return {
      ...dimension,
      // Overwrite weight from constants so LLM decimal output (0.2 vs 20) doesn't leak through
      weight: meta?.weight ?? dimension.weight,
      weightedScore: calculateWeightedScore(dimension.id, dimension.score),
    }
  })
}
