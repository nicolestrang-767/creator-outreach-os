"use server"
import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import type { Campaign } from "@/types"

export async function getCampaigns() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("campaigns")
    .select("*")
    .order("created_at", { ascending: false })
  if (error) throw error
  return data as Campaign[]
}

export async function getCampaign(id: string) {
  const supabase = await createClient()
  const { data, error } = await supabase.from("campaigns").select("*").eq("id", id).single()
  if (error) throw error
  return data as Campaign
}

export async function createCampaign(data: Omit<Campaign, "id" | "created_at" | "updated_at">) {
  const supabase = await createClient()
  const { data: created, error } = await supabase.from("campaigns").insert(data).select().single()
  if (error) throw error
  revalidatePath("/campaigns")
  return created as Campaign
}

export async function updateCampaign(id: string, updates: Partial<Campaign>) {
  const supabase = await createClient()
  const { error } = await supabase
    .from("campaigns")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", id)
  if (error) throw error
  revalidatePath("/campaigns")
  revalidatePath(`/campaigns/${id}`)
}

export async function getCampaignCreators(campaignId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("campaign_creators")
    .select("*, creators(*)")
    .eq("campaign_id", campaignId)
  if (error) throw error
  return data?.map((row) => row.creators) ?? []
}

export async function linkCreatorToCampaign(campaignId: string, creatorId: string) {
  const supabase = await createClient()
  const { error } = await supabase
    .from("campaign_creators")
    .upsert({ campaign_id: campaignId, creator_id: creatorId }, { onConflict: "campaign_id,creator_id" })
  if (error) throw error
  revalidatePath(`/campaigns/${campaignId}`)
}
