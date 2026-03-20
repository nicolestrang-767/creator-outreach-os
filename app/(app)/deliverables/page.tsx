import { Header } from "@/components/layout/header"
import { getDeliverables } from "@/actions/outreach"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { DeliverableActions } from "@/components/deliverables/deliverable-actions"
import { formatDate } from "@/lib/utils"
import { Package, AlertCircle } from "lucide-react"
import Link from "next/link"

const TYPE_LABELS: Record<string, string> = {
  ugc_video: "UGC Video", collab_post: "Collab Post", raw_clips: "Raw Clips",
  photos: "Photos", testimonial: "Testimonial", ad_usage_rights: "Ad Usage Rights", other: "Other"
}

const APPROVAL_VARIANT: Record<string, any> = {
  pending: "warning", approved: "success", rejected: "destructive", revision_requested: "outline"
}

export default async function DeliverablesPage() {
  const deliverables = await getDeliverables()
  const today = new Date().toISOString().split("T")[0]
  const overdue = deliverables.filter((d: any) => d.due_date && d.due_date < today && d.approval_status === "pending")

  return (
    <div className="flex flex-col flex-1">
      <Header title="Deliverables" subtitle={`${deliverables.length} total · ${overdue.length} overdue`} />
      <main className="flex-1 p-6 space-y-4">
        {overdue.length > 0 && (
          <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
            <AlertCircle className="h-4 w-4 text-red-500 shrink-0" />
            <p className="text-sm text-red-700">
              <span className="font-semibold">{overdue.length} overdue deliverable{overdue.length > 1 ? "s" : ""}</span> — follow up with creators.
            </p>
          </div>
        )}

        {deliverables.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Package className="h-10 w-10 text-gray-300 mb-3" />
            <p className="text-gray-500 font-medium">No deliverables tracked</p>
          </div>
        ) : (
          <div className="border rounded-lg overflow-hidden bg-white">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Creator</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Deliverable</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Campaign</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Due</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Received</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Approval</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Usage</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {deliverables.map((d: any) => {
                  const isOverdue = d.due_date && d.due_date < today && d.approval_status === "pending"
                  return (
                    <tr key={d.id} className={`hover:bg-gray-50 ${isOverdue ? "bg-red-50/30" : ""}`}>
                      <td className="px-4 py-3">
                        <Link href={`/creators/${d.creator_id}`} className="hover:underline">
                          <p className="font-medium text-gray-900">@{d.creators?.handle ?? "—"}</p>
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-900">{TYPE_LABELS[d.deliverable_type] ?? d.deliverable_type}</p>
                        <p className="text-xs text-gray-400">Qty: {d.quantity}</p>
                        {d.notes && <p className="text-xs text-gray-400 mt-0.5">{d.notes}</p>}
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-500">{d.campaigns?.name ?? "—"}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs ${isOverdue ? "text-red-600 font-semibold" : "text-gray-600"}`}>
                          {formatDate(d.due_date)}
                          {isOverdue && " ⚠"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-500">{formatDate(d.received_date)}</td>
                      <td className="px-4 py-3">
                        <Badge variant={APPROVAL_VARIANT[d.approval_status] ?? "outline"} className="text-xs capitalize">
                          {d.approval_status.replace(/_/g," ")}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="secondary" className="text-xs capitalize">
                          {d.usage_status.replace(/_/g," ")}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <DeliverableActions deliverableId={d.id} currentStatus={d.approval_status} />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  )
}
