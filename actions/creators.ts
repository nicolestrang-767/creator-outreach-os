"use server"
import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import type { Creator, OutreachStage } from "@/types"

export async function getCreators(filters?: {
  search?: string
  stage?: string
  segment?: string
  platform?: string
  scoreBucket?: string
}) {
  const supabase = await createClient()
  let query = supabase.from("creators").select("*").order("overall_score", { ascending: false })

  if (filters?.search) {
    query = query.or(`handle.ilike.%${filters.search}%,display_name.ilike.%${filters.search}%,email.ilike.%${filters.search}%`)
  }
  if (filters?.stage) query = query.eq("outreach_stage", filters.stage)
  if (filters?.platform) query = query.eq("platform", filters.platform)
  if (filters?.segment) query = query.contains("segments", [filters.segment])
  if (filters?.scoreBucket === "contact_asap") query = query.gte("overall_score", 80)
  else if (filters?.scoreBucket === "strong_fit") query = query.gte("overall_score", 65).lt("overall_score", 80)
  else if (filters?.scoreBucket === "test_gifting") query = query.gte("overall_score", 45).lt("overall_score", 65)
  else if (filters?.scoreBucket === "hold") query = query.lt("overall_score", 45)

  const { data, error } = await query
  if (error) throw error
  return data as Creator[]
}

export async function getCreator(id: string) {
  const supabase = await createClient()
  const { data, error } = await supabase.from("creators").select("*").eq("id", id).single()
  if (error) throw error
  return data as Creator
}

export async function updateCreatorStage(id: string, stage: OutreachStage) {
  const supabase = await createClient()
  const { error } = await supabase
    .from("creators")
    .update({ outreach_stage: stage, updated_at: new Date().toISOString() })
    .eq("id", id)
  if (error) throw error
  revalidatePath("/creators")
  revalidatePath(`/creators/${id}`)
}

export async function updateCreator(id: string, updates: Partial<Creator>) {
  const supabase = await createClient()
  const { error } = await supabase
    .from("creators")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", id)
  if (error) throw error
  revalidatePath("/creators")
  revalidatePath(`/creators/${id}`)
}

export async function createCreator(data: Omit<Creator, "id" | "created_at" | "updated_at">) {
  const supabase = await createClient()
  const { data: created, error } = await supabase.from("creators").insert(data).select().single()
  if (error) throw error
  revalidatePath("/creators")
  return created as Creator
}

export async function updateCreatorSummary(id: string, summary: string) {
  const supabase = await createClient()
  const { error } = await supabase
    .from("creators")
    .update({ ai_summary: summary, updated_at: new Date().toISOString() })
    .eq("id", id)
  if (error) throw error
  revalidatePath(`/creators/${id}`)
}

export async function getDashboardStats() {
  const supabase = await createClient()

  const [creatorsRes, messagesRes, deliverablesRes] = await Promise.all([
    supabase.from("creators").select("id, outreach_stage, overall_score, created_at, display_name, handle, follower_count, engagement_rate, segments, niche"),
    supabase.from("outreach_messages").select("id, status"),
    supabase.from("deliverables").select("id, due_date, approval_status"),
  ])

  const creators = creatorsRes.data ?? []
  const messages = messagesRes.data ?? []
  const deliverables = deliverablesRes.data ?? []

  const stageCount: Record<string, number> = {}
  creators.forEach((c) => {
    stageCount[c.outreach_stage] = (stageCount[c.outreach_stage] ?? 0) + 1
  })

  const today = new Date().toISOString().split("T")[0]
  const overdue = deliverables.filter(
    (d) => d.due_date && d.due_date < today && d.approval_status === "pending"
  ).length

  const topScored = [...creators]
    .sort((a, b) => (b.overall_score ?? 0) - (a.overall_score ?? 0))
    .slice(0, 5)

  const recentlyAdded = [...creators]
    .sort((a, b) => new Date(b.created_at ?? 0).getTime() - new Date(a.created_at ?? 0).getTime())
    .slice(0, 5)

  return {
    total_creators: creators.length,
    creators_by_stage: stageCount,
    outreach_awaiting_review: messages.filter((m) => m.status === "needs_review").length,
    overdue_deliverables: overdue,
    top_scored_creators: topScored,
    recently_added_creators: recentlyAdded,
  }
}

export async function addCreatorNote(creatorId: string, body: string, author: string = "Team") {
  const supabase = await createClient()
  const { error } = await supabase.from("creator_notes").insert({ creator_id: creatorId, body, author })
  if (error) throw error
  revalidatePath(`/creators/${creatorId}`)
}

export async function getCreatorNotes(creatorId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("creator_notes")
    .select("*")
    .eq("creator_id", creatorId)
    .order("created_at", { ascending: false })
  if (error) throw error
  return data
}

export async function getCreatorOutreach(creatorId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("outreach_messages")
    .select("*, campaigns(name)")
    .eq("creator_id", creatorId)
    .order("created_at", { ascending: false })
  if (error) throw error
  return data
}

export async function getCreatorDeliverables(creatorId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("deliverables")
    .select("*, campaigns(name)")
    .eq("creator_id", creatorId)
    .order("created_at", { ascending: false })
  if (error) throw error
  return data
}

export async function getCreatorProducts(creatorId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("seeded_products")
    .select("*")
    .eq("creator_id", creatorId)
    .order("created_at", { ascending: false })
  if (error) throw error
  return data
}
