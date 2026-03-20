"use client"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { updateCreatorStage, addCreatorNote } from "@/actions/creators"
import type { Creator, Campaign, OutreachStage } from "@/types"
import { Loader2, Sparkles, MessageSquare, Plus } from "lucide-react"

const STAGES: OutreachStage[] = [
  "identified","scored","ready_to_contact","contacted","replied","negotiating","gifted","content_received","approved_for_paid","active_affiliate","paused","not_fit"
]
const STAGE_LABELS: Record<string, string> = {
  identified:"Identified",scored:"Scored",ready_to_contact:"Ready to Contact",contacted:"Contacted",
  replied:"Replied",negotiating:"Negotiating",gifted:"Gifted",content_received:"Content Received",
  approved_for_paid:"Approved for Paid",active_affiliate:"Active Affiliate",paused:"Paused",not_fit:"Not Fit"
}

interface CreatorActionsProps {
  creator: Creator
  campaigns: Campaign[]
}

export function CreatorActions({ creator, campaigns }: CreatorActionsProps) {
  const [generatingDraft, setGeneratingDraft] = useState(false)
  const [generatingSummary, setGeneratingSummary] = useState(false)
  const [newNote, setNewNote] = useState("")
  const [addingNote, setAddingNote] = useState(false)
  const [selectedCampaign, setSelectedCampaign] = useState<string>("")
  const [stageChanging, setStageChanging] = useState(false)

  async function handleStageChange(stage: string) {
    setStageChanging(true)
    try {
      await updateCreatorStage(creator.id, stage as OutreachStage)
    } finally {
      setStageChanging(false)
    }
  }

  async function handleGenerateDraft() {
    setGeneratingDraft(true)
    try {
      const campaign = campaigns.find(c => c.id === selectedCampaign) ?? null
      await fetch("/api/ai/outreach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ creator, campaign, messageType: "initial_outreach" }),
      })
      window.location.reload()
    } finally {
      setGeneratingDraft(false)
    }
  }

  async function handleGenerateSummary() {
    setGeneratingSummary(true)
    try {
      await fetch("/api/ai/summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ creator }),
      })
      window.location.reload()
    } finally {
      setGeneratingSummary(false)
    }
  }

  async function handleAddNote() {
    if (!newNote.trim()) return
    setAddingNote(true)
    try {
      await addCreatorNote(creator.id, newNote.trim())
      setNewNote("")
      window.location.reload()
    } finally {
      setAddingNote(false)
    }
  }

  return (
    <div className="space-y-3">
      <div>
        <p className="text-xs text-gray-500 mb-1.5 font-medium">Outreach Stage</p>
        <Select defaultValue={creator.outreach_stage} onValueChange={handleStageChange} disabled={stageChanging}>
          <SelectTrigger className="h-8 text-xs w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STAGES.map((s) => <SelectItem key={s} value={s} className="text-xs">{STAGE_LABELS[s]}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div>
        <p className="text-xs text-gray-500 mb-1.5 font-medium">Generate Outreach Draft</p>
        <Select value={selectedCampaign} onValueChange={setSelectedCampaign}>
          <SelectTrigger className="h-8 text-xs w-full mb-1.5">
            <SelectValue placeholder="Select campaign (optional)" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none" className="text-xs">No campaign</SelectItem>
            {campaigns.map((c) => <SelectItem key={c.id} value={c.id} className="text-xs">{c.name}</SelectItem>)}
          </SelectContent>
        </Select>
        <Button size="sm" className="w-full text-xs" onClick={handleGenerateDraft} disabled={generatingDraft}>
          {generatingDraft ? <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5 mr-1.5" />}
          Generate Draft
        </Button>
      </div>

      <Button size="sm" variant="outline" className="w-full text-xs" onClick={handleGenerateSummary} disabled={generatingSummary}>
        {generatingSummary ? <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5 mr-1.5" />}
        {creator.ai_summary ? "Regenerate Summary" : "Generate AI Summary"}
      </Button>

      <div>
        <p className="text-xs text-gray-500 mb-1.5 font-medium">Add Note</p>
        <Textarea
          placeholder="Internal note..."
          value={newNote}
          onChange={(e) => setNewNote(e.target.value)}
          className="text-xs min-h-[60px] mb-1.5"
        />
        <Button size="sm" variant="outline" className="w-full text-xs" onClick={handleAddNote} disabled={addingNote || !newNote.trim()}>
          {addingNote ? <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" /> : <Plus className="h-3.5 w-3.5 mr-1.5" />}
          Add Note
        </Button>
      </div>
    </div>
  )
}
