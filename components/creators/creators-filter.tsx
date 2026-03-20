"use client"
import { useRouter, useSearchParams } from "next/navigation"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useCallback } from "react"

const SEGMENTS = ["golf","couples","father-son","family","big-and-tall","humor","lifestyle","tournament/travel","premium","budget-friendly","ad-creative-friendly","ugc-first","affiliate-first"]
const STAGES = ["identified","scored","ready_to_contact","contacted","replied","negotiating","gifted","content_received","approved_for_paid","active_affiliate","paused","not_fit"]
const STAGE_LABELS: Record<string, string> = {
  identified:"Identified",scored:"Scored",ready_to_contact:"Ready to Contact",contacted:"Contacted",
  replied:"Replied",negotiating:"Negotiating",gifted:"Gifted",content_received:"Content Received",
  approved_for_paid:"Approved for Paid",active_affiliate:"Active Affiliate",paused:"Paused",not_fit:"Not Fit"
}

export function CreatorsFilter() {
  const router = useRouter()
  const sp = useSearchParams()

  const update = useCallback((key: string, value: string) => {
    const params = new URLSearchParams(sp.toString())
    if (value && value !== "all") params.set(key, value)
    else params.delete(key)
    router.push(`/creators?${params.toString()}`)
  }, [sp, router])

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <Input
        placeholder="Search creators..."
        defaultValue={sp.get("search") ?? ""}
        onChange={(e) => update("search", e.target.value)}
        className="w-52 h-8 text-xs"
      />
      <Select defaultValue={sp.get("stage") ?? "all"} onValueChange={(v) => update("stage", v)}>
        <SelectTrigger className="w-40 h-8 text-xs">
          <SelectValue placeholder="Stage" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Stages</SelectItem>
          {STAGES.map((s) => <SelectItem key={s} value={s}>{STAGE_LABELS[s]}</SelectItem>)}
        </SelectContent>
      </Select>
      <Select defaultValue={sp.get("segment") ?? "all"} onValueChange={(v) => update("segment", v)}>
        <SelectTrigger className="w-40 h-8 text-xs">
          <SelectValue placeholder="Segment" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Segments</SelectItem>
          {SEGMENTS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
        </SelectContent>
      </Select>
      <Select defaultValue={sp.get("scoreBucket") ?? "all"} onValueChange={(v) => update("scoreBucket", v)}>
        <SelectTrigger className="w-40 h-8 text-xs">
          <SelectValue placeholder="Score" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Scores</SelectItem>
          <SelectItem value="contact_asap">Contact ASAP (80+)</SelectItem>
          <SelectItem value="strong_fit">Strong Fit (65-79)</SelectItem>
          <SelectItem value="test_gifting">Test Gifting (45-64)</SelectItem>
          <SelectItem value="hold">Hold (&lt;45)</SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}
