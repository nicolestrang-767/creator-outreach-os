"use server"
import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import type { OutreachMessage, MessageStatus } from "@/types"

export async function getOutreachMessages(filters?: { status?: string; creatorId?: string; campaignId?: string }) {
  const supabase = await createClient()
  let query = supabase
    .from("outreach_messages")
    .select("*, creators(handle, display_name, niche, segments, platform), campaigns(name)")
    .order("created_at", { ascending: false })

  if (filters?.status) query = query.eq("status", filters.status)
  if (filters?.creatorId) query = query.eq("creator_id", filters.creatorId)
  if (filters?.campaignId) query = query.eq("campaign_id", filters.campaignId)

  const { data, error } = await query
  if (error) throw error
  return data as (OutreachMessage & { creators: { handle: string; display_name: string; niche: string; segments: string[]; platform: string } | null; campaigns: { name: string } | null })[]
}

export async function updateMessageStatus(id: string, status: MessageStatus) {
  const supabase = await createClient()
  const updates: Record<string, unknown> = { status, updated_at: new Date().toISOString() }
  if (status === "approved") updates.approved_at = new Date().toISOString()
  if (status === "sent") updates.sent_at = new Date().toISOString()

  const { error } = await supabase.from("outreach_messages").update(updates).eq("id", id)
  if (error) throw error
  revalidatePath("/outreach")
}

export async function updateMessageBody(id: string, body: string, subject?: string) {
  const supabase = await createClient()
  const { error } = await supabase
    .from("outreach_messages")
    .update({ body, subject: subject ?? null, status: "needs_review", updated_at: new Date().toISOString() })
    .eq("id", id)
  if (error) throw error
  revalidatePath("/outreach")
}

export async function saveOutreachDraft(data: {
  creator_id: string
  campaign_id?: string | null
  message_type: string
  subject?: string | null
  body: string
}) {
  const supabase = await createClient()
  const { data: created, error } = await supabase
    .from("outreach_messages")
    .insert({ ...data, status: "needs_review", generated_at: new Date().toISOString() })
    .select()
    .single()
  if (error) throw error
  revalidatePath("/outreach")
  return created as OutreachMessage
}

export async function getDeliverables(filters?: { creatorId?: string; campaignId?: string; status?: string }) {
  const supabase = await createClient()
  let query = supabase
    .from("deliverables")
    .select("*, creators(handle, display_name), campaigns(name)")
    .order("due_date", { ascending: true })

  if (filters?.creatorId) query = query.eq("creator_id", filters.creatorId)
  if (filters?.campaignId) query = query.eq("campaign_id", filters.campaignId)
  if (filters?.status) query = query.eq("approval_status", filters.status)

  const { data, error } = await query
  if (error) throw error
  return data
}

export async function updateDeliverableStatus(id: string, approvalStatus: string) {
  const supabase = await createClient()
  const updates: Record<string, unknown> = { approval_status: approvalStatus, updated_at: new Date().toISOString() }
  if (approvalStatus === "approved") updates.received_date = new Date().toISOString().split("T")[0]
  const { error } = await supabase.from("deliverables").update(updates).eq("id", id)
  if (error) throw error
  revalidatePath("/deliverables")
}
