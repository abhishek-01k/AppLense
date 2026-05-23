import { describe, expect, it } from "vitest"

import { calculateOverallScore, calculateWeightedScore } from "./scoring"

describe("ASO scoring helpers", () => {
  it("calculates weighted score for a dimension", () => {
    expect(calculateWeightedScore("title", 8)).toBe(16)
  })

  it("normalizes the total weighted score to 100", () => {
    expect(
      calculateOverallScore([
        {
          id: "title",
          label: "Title",
          weight: 20,
          score: 10,
          weightedScore: 20,
          rationale: "",
          evidence: [],
        },
        {
          id: "subtitle",
          label: "Subtitle",
          weight: 15,
          score: 10,
          weightedScore: 15,
          rationale: "",
          evidence: [],
        },
        {
          id: "keywordField",
          label: "Keyword Field",
          weight: 15,
          score: 10,
          weightedScore: 15,
          rationale: "",
          evidence: [],
        },
        {
          id: "description",
          label: "Description",
          weight: 10,
          score: 10,
          weightedScore: 10,
          rationale: "",
          evidence: [],
        },
        {
          id: "screenshots",
          label: "Screenshots",
          weight: 15,
          score: 10,
          weightedScore: 15,
          rationale: "",
          evidence: [],
        },
        {
          id: "appPreview",
          label: "App Preview",
          weight: 5,
          score: 10,
          weightedScore: 5,
          rationale: "",
          evidence: [],
        },
        {
          id: "ratingsReviews",
          label: "Ratings & Reviews",
          weight: 15,
          score: 10,
          weightedScore: 15,
          rationale: "",
          evidence: [],
        },
        {
          id: "icon",
          label: "Icon",
          weight: 5,
          score: 10,
          weightedScore: 5,
          rationale: "",
          evidence: [],
        },
        {
          id: "conversionSignals",
          label: "Conversion Signals",
          weight: 5,
          score: 10,
          weightedScore: 5,
          rationale: "",
          evidence: [],
        },
        {
          id: "competitivePosition",
          label: "Competitive Position",
          weight: 5,
          score: 10,
          weightedScore: 5,
          rationale: "",
          evidence: [],
        },
      ])
    ).toBe(100)
  })
})
