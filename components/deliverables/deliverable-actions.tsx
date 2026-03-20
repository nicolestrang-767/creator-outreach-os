"use client"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { updateDeliverableStatus } from "@/actions/outreach"
import { Check, X, RotateCcw, Loader2 } from "lucide-react"

export function DeliverableActions({ deliverableId, currentStatus }: { deliverableId: string; currentStatus: string }) {
  const [loading, setLoading] = useState(false)

  async function updateStatus(status: string) {
    setLoading(true)
    try {
      await updateDeliverableStatus(deliverableId, status)
      window.location.reload()
    } finally { setLoading(false) }
  }

  if (loading) return <Loader2 className="h-4 w-4 animate-spin text-gray-400" />

  return (
    <div className="flex items-center gap-1">
      {currentStatus !== "approved" && (
        <Button variant="ghost" size="icon" className="h-7 w-7 text-green-600 hover:text-green-700" onClick={() => updateStatus("approved")} title="Mark Approved">
          <Check className="h-3.5 w-3.5" />
        </Button>
      )}
      {currentStatus === "pending" && (
        <Button variant="ghost" size="icon" className="h-7 w-7 text-orange-500" onClick={() => updateStatus("revision_requested")} title="Request Revision">
          <RotateCcw className="h-3.5 w-3.5" />
        </Button>
      )}
      {currentStatus !== "rejected" && currentStatus !== "approved" && (
        <Button variant="ghost" size="icon" className="h-7 w-7 text-red-500 hover:text-red-600" onClick={() => updateStatus("rejected")} title="Reject">
          <X className="h-3.5 w-3.5" />
        </Button>
      )}
    </div>
  )
}
