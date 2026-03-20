import { Badge } from "@/components/ui/badge"
import type { OutreachStage } from "@/types"

const STAGE_CONFIG: Record<OutreachStage, { label: string; variant: "default" | "secondary" | "outline" | "destructive" | "success" | "warning" }> = {
  identified: { label: "Identified", variant: "outline" },
  scored: { label: "Scored", variant: "secondary" },
  ready_to_contact: { label: "Ready to Contact", variant: "warning" },
  contacted: { label: "Contacted", variant: "secondary" },
  replied: { label: "Replied", variant: "success" },
  negotiating: { label: "Negotiating", variant: "warning" },
  gifted: { label: "Gifted", variant: "secondary" },
  content_received: { label: "Content Received", variant: "success" },
  approved_for_paid: { label: "Approved for Paid", variant: "default" },
  active_affiliate: { label: "Active Affiliate", variant: "default" },
  paused: { label: "Paused", variant: "outline" },
  not_fit: { label: "Not Fit", variant: "destructive" },
}

export function StageBadge({ stage }: { stage: OutreachStage }) {
  const config = STAGE_CONFIG[stage] ?? { label: stage, variant: "outline" as const }
  return <Badge variant={config.variant as any}>{config.label}</Badge>
}
