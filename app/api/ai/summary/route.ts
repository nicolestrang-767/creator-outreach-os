import { NextRequest, NextResponse } from "next/server"
import { generateCreatorSummary } from "@/lib/anthropic"
import { updateCreatorSummary } from "@/actions/creators"
import type { Creator } from "@/types"

export async function POST(req: NextRequest) {
  try {
    const { creator } = await req.json() as { creator: Creator }
    const summary = await generateCreatorSummary(creator)
    await updateCreatorSummary(creator.id, summary)
    return NextResponse.json({ summary })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: "Failed to generate summary" }, { status: 500 })
  }
}
