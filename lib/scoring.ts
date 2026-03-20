import type { Creator } from "@/types"

export interface ScoringWeights {
  golf_relevance: number
  brand_fit: number
  paid_media_potential: number
  content_quality: number
  personality_fit: number
}

export const DEFAULT_WEIGHTS: ScoringWeights = {
  golf_relevance: 0.25,
  brand_fit: 0.30,
  paid_media_potential: 0.20,
  content_quality: 0.15,
  personality_fit: 0.10,
}

export function computeOverallScore(creator: Partial<Creator>, weights = DEFAULT_WEIGHTS): number {
  const scores = {
    golf_relevance: creator.golf_relevance_score ?? 0,
    brand_fit: creator.brand_fit_score ?? 0,
    paid_media_potential: creator.paid_media_potential_score ?? 0,
    content_quality: creator.content_quality_score ?? 0,
    personality_fit: creator.personality_fit_score ?? 0,
  }

  const total =
    scores.golf_relevance * weights.golf_relevance +
    scores.brand_fit * weights.brand_fit +
    scores.paid_media_potential * weights.paid_media_potential +
    scores.content_quality * weights.content_quality +
    scores.personality_fit * weights.personality_fit

  return Math.round(total)
}

export function deriveSubScores(creator: Partial<Creator>): Record<string, number> {
  const segments = creator.segments ?? []
  const niche = (creator.niche ?? "").toLowerCase()
  const followers = creator.follower_count ?? 0
  const engRate = creator.engagement_rate ?? 0

  // Golf relevance: does niche/segments align with golf?
  const golfKeywords = ["golf", "tournament", "course", "swing", "handicap", "putting"]
  const golfHit = golfKeywords.some(k => niche.includes(k) || segments.includes("golf") || segments.includes("tournament/travel"))
  const golf_relevance_score = golfHit ? Math.min(100, 60 + engRate * 4) : Math.max(10, 40 - engRate * 2)

  // Brand fit: lifestyle, humor, couples, father-son
  const brandSegments = ["lifestyle", "humor", "couples", "father-son", "family", "golf", "big-and-tall"]
  const brandMatches = segments.filter(s => brandSegments.includes(s)).length
  const brand_fit_score = Math.min(100, brandMatches * 20 + (creator.open_to_affiliate ? 10 : 0) + (creator.open_to_gifting ? 5 : 0))

  // Paid media potential: whitelisting + ugc willingness + follower range
  const paid_media_potential_score = Math.min(100,
    (creator.open_to_whitelisting ? 30 : 0) +
    (creator.open_to_ugc_only ? 20 : 0) +
    (creator.open_to_collab_post ? 15 : 0) +
    (followers > 50000 ? 20 : followers > 10000 ? 10 : 5) +
    (engRate > 5 ? 15 : engRate > 3 ? 8 : 3)
  )

  // Content quality: proxy via engagement + style tags
  const styleTags = creator.content_style_tags ?? []
  const qualityKeywords = ["high-production", "cinematic", "authentic", "funny", "storytelling"]
  const qualityHit = styleTags.filter(t => qualityKeywords.some(k => t.toLowerCase().includes(k))).length
  const content_quality_score = Math.min(100, 40 + qualityHit * 15 + (engRate > 4 ? 15 : 5))

  // Personality fit: humor, authentic, on-camera
  const personalityKeywords = ["humor", "authentic", "relatable", "on-camera", "lifestyle"]
  const personalityHit = styleTags.filter(t => personalityKeywords.some(k => t.toLowerCase().includes(k))).length
  const personality_fit_score = Math.min(100, 50 + personalityHit * 15)

  return {
    golf_relevance_score: Math.round(golf_relevance_score),
    brand_fit_score: Math.round(brand_fit_score),
    paid_media_potential_score: Math.round(paid_media_potential_score),
    content_quality_score: Math.round(content_quality_score),
    personality_fit_score: Math.round(personality_fit_score),
  }
}
