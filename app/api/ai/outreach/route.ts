import { NextRequest, NextResponse } from "next/server"
import { generateOutreachDraft } from "@/lib/anthropic"
import { saveOutreachDraft } from "@/actions/outreach"
import type { Creator, Campaign, MessageType } from "@/types"

export async function POST(req: NextRequest) {
  try {
    const { creator, campaign, messageType, brandTone, additionalContext } = await req.json() as {
      creator: Creator
      campaign: Campaign | null
      messageType: MessageType
      brandTone?: string
      additionalContext?: string
    }
    const body = await generateOutreachDraft(creator, campaign, messageType, brandTone, additionalContext)
    const saved = await saveOutreachDraft({
      creator_id: creator.id,
      campaign_id: campaign?.id ?? null,
      message_type: messageType,
      body,
    })
    return NextResponse.json({ message: saved })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: "Failed to generate outreach" }, { status: 500 })
  }
}
