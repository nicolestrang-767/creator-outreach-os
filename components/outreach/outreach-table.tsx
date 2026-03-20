"use client"
import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { updateMessageStatus, updateMessageBody } from "@/actions/outreach"
import { formatDate } from "@/lib/utils"
import { Check, X, Send, RotateCcw, Edit2, Loader2 } from "lucide-react"
import Link from "next/link"
import type { MessageStatus } from "@/types"

type Message = {
  id: string
  creator_id: string
  campaign_id: string | null
  message_type: string
  subject: string | null
  body: string
  status: string
  created_at: string
  creators: { handle: string; display_name: string; niche: string; segments: string[]; platform: string } | null
  campaigns: { name: string } | null
}

const STATUS_VARIANT: Record<string, any> = {
  draft: "outline", needs_review: "warning", approved: "success",
  sent: "default", replied: "default", archived: "secondary"
}

export function OutreachTable({ messages }: { messages: Message[] }) {
  const [editing, setEditing] = useState<Message | null>(null)
  const [editBody, setEditBody] = useState("")
  const [editSubject, setEditSubject] = useState("")
  const [saving, setSaving] = useState(false)
  const [updating, setUpdating] = useState<string | null>(null)

  function openEdit(msg: Message) {
    setEditing(msg)
    setEditBody(msg.body)
    setEditSubject(msg.subject ?? "")
  }

  async function handleSaveEdit() {
    if (!editing) return
    setSaving(true)
    try {
      await updateMessageBody(editing.id, editBody, editSubject || undefined)
      setEditing(null)
      window.location.reload()
    } finally { setSaving(false) }
  }

  async function handleStatus(id: string, status: MessageStatus) {
    setUpdating(id + status)
    try {
      await updateMessageStatus(id, status)
      window.location.reload()
    } finally { setUpdating(null) }
  }

  if (messages.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center border rounded-lg bg-white">
        <p className="text-gray-400 font-medium">No messages in this category</p>
        <p className="text-sm text-gray-300 mt-1">Generated outreach drafts will appear here.</p>
      </div>
    )
  }

  return (
    <>
      <div className="border rounded-lg overflow-hidden bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-gray-50">
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Creator</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Type</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Preview</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Campaign</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Date</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {messages.map((msg) => (
              <tr key={msg.id} className="hover:bg-gray-50">
                <td className="px-4 py-3">
                  <Link href={`/creators/${msg.creator_id}`} className="hover:underline">
                    <p className="font-medium text-gray-900">@{msg.creators?.handle ?? "—"}</p>
                    <p className="text-xs text-gray-400">{msg.creators?.niche ?? ""}</p>
                  </Link>
                </td>
                <td className="px-4 py-3">
                  <Badge variant="outline" className="text-xs capitalize">
                    {msg.message_type.replace(/_/g, " ")}
                  </Badge>
                </td>
                <td className="px-4 py-3 max-w-xs">
                  {msg.subject && <p className="text-xs font-medium text-gray-700 mb-0.5 truncate">{msg.subject}</p>}
                  <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">{msg.body}</p>
                </td>
                <td className="px-4 py-3 text-xs text-gray-500">
                  {msg.campaigns?.name ?? "—"}
                </td>
                <td className="px-4 py-3">
                  <Badge variant={STATUS_VARIANT[msg.status] ?? "outline"} className="text-xs capitalize">
                    {msg.status.replace(/_/g, " ")}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-xs text-gray-400">{formatDate(msg.created_at)}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(msg)} title="Edit">
                      <Edit2 className="h-3.5 w-3.5" />
                    </Button>
                    {msg.status === "needs_review" && (
                      <>
                        <Button
                          variant="ghost" size="icon" className="h-7 w-7 text-green-600 hover:text-green-700"
                          onClick={() => handleStatus(msg.id, "approved")}
                          disabled={!!updating}
                          title="Approve"
                        >
                          {updating === msg.id + "approved" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                        </Button>
                        <Button
                          variant="ghost" size="icon" className="h-7 w-7 text-red-500 hover:text-red-600"
                          onClick={() => handleStatus(msg.id, "archived")}
                          disabled={!!updating}
                          title="Reject"
                        >
                          <X className="h-3.5 w-3.5" />
                        </Button>
                      </>
                    )}
                    {msg.status === "approved" && (
                      <Button
                        variant="ghost" size="icon" className="h-7 w-7 text-blue-600 hover:text-blue-700"
                        onClick={() => handleStatus(msg.id, "sent")}
                        disabled={!!updating}
                        title="Mark Sent"
                      >
                        {updating === msg.id + "sent" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                      </Button>
                    )}
                    {msg.status === "sent" && (
                      <Button
                        variant="ghost" size="icon" className="h-7 w-7 text-purple-600"
                        onClick={() => handleStatus(msg.id, "replied")}
                        disabled={!!updating}
                        title="Mark Replied"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Edit dialog */}
      <Dialog open={!!editing} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Message — @{editing?.creators?.handle}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <p className="text-xs font-medium text-gray-600 mb-1">Subject (email only)</p>
              <Input
                value={editSubject}
                onChange={(e) => setEditSubject(e.target.value)}
                placeholder="Subject line..."
                className="text-sm"
              />
            </div>
            <div>
              <p className="text-xs font-medium text-gray-600 mb-1">Message Body</p>
              <Textarea
                value={editBody}
                onChange={(e) => setEditBody(e.target.value)}
                className="min-h-[240px] text-sm leading-relaxed"
              />
            </div>
            <p className="text-xs text-gray-400">Saving will move this message back to "Needs Review" for re-approval.</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            <Button onClick={handleSaveEdit} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />}
              Save & Queue for Review
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
