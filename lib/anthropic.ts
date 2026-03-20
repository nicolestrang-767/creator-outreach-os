import Anthropic from "@anthropic-ai/sdk"
import type { Creator, Campaign, MessageType } from "@/types"

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

const BRAND_CONTEXT = `
Sunday Swagger is a premium golf lifestyle apparel brand known for stylish, fun, and high-quality golf wear.
The brand targets golfers who want to look great on and off the course — from weekend warriors to tournament players.
Key brand values: confidence, humor, premium quality, lifestyle, community.
Target creator segments: golf humor, couples golf, father-son golf, big-and-tall golfers, lifestyle golf, UGC creators.
Brand tone: friendly, confident, not salesy, genuine, fun — like a message from someone who actually follows their content.
`

export async function generateCreatorSummary(creator: Creator): Promise<string> {
  const prompt = `${BRAND_CONTEXT}

You are a brand partnerships manager at Sunday Swagger. Analyze this creator and write a 2-3 sentence internal brand fit summary:

Creator: @${creator.handle} (${creator.display_name})
Platform: ${creator.platform}
Niche: ${creator.niche}
Followers: ${creator.follower_count?.toLocaleString()}
Engagement rate: ${creator.engagement_rate}%
Segments: ${creator.segments?.join(", ")}
Content tags: ${creator.content_style_tags?.join(", ")}
Open to: ${[
    creator.open_to_gifting && "gifting",
    creator.open_to_affiliate && "affiliate",
    creator.open_to_whitelisting && "whitelisting",
    creator.open_to_ugc_only && "UGC",
  ].filter(Boolean).join(", ")}
Notes: ${creator.notes ?? "none"}

Write a concise internal summary of why (or why not) this creator is a good fit for Sunday Swagger. Be specific.`

  const msg = await client.messages.create({
    model: "claude-opus-4-6",
    max_tokens: 300,
    messages: [{ role: "user", content: prompt }],
  })

  return (msg.content[0] as { type: string; text: string }).text
}

export async function generateOutreachDraft(
  creator: Creator,
  campaign: Campaign | null,
  messageType: MessageType,
  brandTone?: string,
  additionalContext?: string
): Promise<string> {
  const toneInstructions = brandTone ?? "friendly, genuine, confident, not salesy, like a real person"
  const offerSummary = campaign
    ? `Campaign: ${campaign.name} (${campaign.type}). ${campaign.description ?? ""}`
    : "General introduction / gifting offer"

  const lengthGuide = messageType === "dm"
    ? "Keep it under 3 sentences — very short DM style."
    : "Write a full email-length message, 3-5 short paragraphs."

  const prompt = `${BRAND_CONTEXT}

You are writing outreach for Sunday Swagger's creator partnerships team.

Creator: @${creator.handle} (${creator.display_name})
Niche: ${creator.niche}
Platform: ${creator.platform}
Segments: ${creator.segments?.join(", ")}
Content style: ${creator.content_style_tags?.join(", ")}
${additionalContext ? `Additional context: ${additionalContext}` : ""}

Offer: ${offerSummary}
Message type: ${messageType === "follow_up" ? "Follow-up to a previous message that wasn't replied to" : "First outreach"}
Tone: ${toneInstructions}

${lengthGuide}

Rules:
- Do NOT use "I hope this message finds you well" or similar clichés
- Reference something specific about their content or niche
- Make the offer clear but not pushy
- End with a soft call to action
- Sound like a real human, not a template
- Do not use excessive exclamation points

Write only the message body. No subject line unless it's an email.`

  const msg = await client.messages.create({
    model: "claude-opus-4-6",
    max_tokens: 600,
    messages: [{ role: "user", content: prompt }],
  })

  return (msg.content[0] as { type: string; text: string }).text
}

export async function generateSegmentSuggestion(creator: Creator): Promise<string[]> {
  const allSegments = [
    "golf", "couples", "father-son", "family", "big-and-tall",
    "humor", "lifestyle", "tournament/travel", "premium", "budget-friendly",
    "ad-creative-friendly", "ugc-first", "affiliate-first"
  ]

  const prompt = `${BRAND_CONTEXT}

Given this creator profile, which of these segments best describe them? Return a JSON array of segment names only.

Creator: @${creator.handle}
Niche: ${creator.niche}
Audience tags: ${creator.audience_tags?.join(", ")}
Content style: ${creator.content_style_tags?.join(", ")}
Notes: ${creator.notes ?? "none"}

Available segments: ${allSegments.join(", ")}

Respond with ONLY a JSON array like: ["golf", "humor"]`

  const msg = await client.messages.create({
    model: "claude-opus-4-6",
    max_tokens: 100,
    messages: [{ role: "user", content: prompt }],
  })

  try {
    const text = (msg.content[0] as { type: string; text: string }).text
    return JSON.parse(text)
  } catch {
    return []
  }
}

export async function suggestCampaignMatches(creator: Creator, campaigns: Campaign[]): Promise<string[]> {
  const prompt = `${BRAND_CONTEXT}

Which of these campaigns is the best fit for this creator? Return a JSON array of campaign IDs.

Creator: @${creator.handle}
Niche: ${creator.niche}
Segments: ${creator.segments?.join(", ")}
Open to: ${[
    creator.open_to_gifting && "gifting",
    creator.open_to_affiliate && "affiliate",
    creator.open_to_whitelisting && "whitelisting",
    creator.open_to_ugc_only && "UGC",
  ].filter(Boolean).join(", ")}

Campaigns:
${campaigns.map(c => `- ID: ${c.id}, Name: ${c.name}, Type: ${c.type}, Focus: ${c.product_focus ?? "general"}`).join("\n")}

Respond with ONLY a JSON array of IDs like: ["id1", "id2"]`

  const msg = await client.messages.create({
    model: "claude-opus-4-6",
    max_tokens: 100,
    messages: [{ role: "user", content: prompt }],
  })

  try {
    const text = (msg.content[0] as { type: string; text: string }).text
    return JSON.parse(text)
  } catch {
    return []
  }
}
