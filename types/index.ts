export type Platform = "tiktok" | "instagram" | "youtube" | "twitter"
export type CreatorStatus = "active" | "inactive" | "paused" | "blacklisted"
export type OutreachStage =
  | "identified"
  | "scored"
  | "ready_to_contact"
  | "contacted"
  | "replied"
  | "negotiating"
  | "gifted"
  | "content_received"
  | "approved_for_paid"
  | "active_affiliate"
  | "paused"
  | "not_fit"

export type MessageStatus = "draft" | "needs_review" | "approved" | "sent" | "replied" | "archived"
export type MessageType = "initial_outreach" | "follow_up" | "dm" | "email"
export type CampaignType = "affiliate_push" | "gifting" | "ugc_content" | "whitelisting" | "collab_post" | "seasonal_launch"
export type DeliverableType = "ugc_video" | "collab_post" | "raw_clips" | "photos" | "testimonial" | "ad_usage_rights" | "other"
export type ApprovalStatus = "pending" | "approved" | "rejected" | "revision_requested"
export type UsageStatus = "unused" | "in_use" | "expired"

export interface Creator {
  id: string
  handle: string
  display_name: string
  platform: Platform
  email: string | null
  niche: string | null
  audience_tags: string[]
  follower_count: number | null
  avg_views: number | null
  avg_likes: number | null
  engagement_rate: number | null
  content_style_tags: string[]
  geography: string | null
  notes: string | null
  status: CreatorStatus
  source: string | null
  last_contacted_at: string | null
  created_at: string
  updated_at: string
  // Scoring
  golf_relevance_score: number | null
  brand_fit_score: number | null
  paid_media_potential_score: number | null
  content_quality_score: number | null
  personality_fit_score: number | null
  overall_score: number | null
  // Segments
  segments: string[]
  // Collaboration preferences
  open_to_gifting: boolean
  open_to_affiliate: boolean
  open_to_whitelisting: boolean
  open_to_collab_post: boolean
  open_to_ugc_only: boolean
  // Outreach stage
  outreach_stage: OutreachStage
  // AI summary
  ai_summary: string | null
}

export interface Campaign {
  id: string
  name: string
  type: CampaignType
  objective: string | null
  description: string | null
  product_focus: string | null
  audience_focus: string | null
  usage_type: string | null
  start_date: string | null
  end_date: string | null
  active: boolean
  created_at: string
  updated_at: string
}

export interface OutreachMessage {
  id: string
  creator_id: string
  campaign_id: string | null
  message_type: MessageType
  subject: string | null
  body: string
  status: MessageStatus
  generated_at: string
  approved_at: string | null
  sent_at: string | null
  created_at: string
  updated_at: string
  creator?: Creator
  campaign?: Campaign
}

export interface Deliverable {
  id: string
  creator_id: string
  campaign_id: string | null
  deliverable_type: DeliverableType
  quantity: number
  due_date: string | null
  received_date: string | null
  approval_status: ApprovalStatus
  usage_status: UsageStatus
  notes: string | null
  created_at: string
  updated_at: string
  creator?: Creator
  campaign?: Campaign
}

export interface SeededProduct {
  id: string
  creator_id: string
  product_name: string
  sku: string | null
  variant: string | null
  quantity: number
  shipped_date: string | null
  delivered_date: string | null
  notes: string | null
  created_at: string
}

export interface CreatorNote {
  id: string
  creator_id: string
  campaign_id: string | null
  body: string
  author: string
  created_at: string
}

export interface RightsUsage {
  id: string
  creator_id: string
  campaign_id: string | null
  usage_type: string
  usage_length: string | null
  paid_media_allowed: boolean
  whitelisting_allowed: boolean
  collab_post_allowed: boolean
  raw_asset_usage_allowed: boolean
  notes: string | null
  created_at: string
}

export interface DashboardStats {
  total_creators: number
  creators_by_stage: Record<string, number>
  active_campaigns: number
  outreach_awaiting_review: number
  overdue_deliverables: number
  top_scored_creators: Creator[]
  recently_added_creators: Creator[]
}
