import { Header } from "@/components/layout/header"
import { getOutreachMessages } from "@/actions/outreach"
import { OutreachTable } from "@/components/outreach/outreach-table"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { cn } from "@/lib/utils"

const STATUS_TABS = [
  { key: "all", label: "All" },
  { key: "needs_review", label: "Needs Review" },
  { key: "approved", label: "Approved" },
  { key: "sent", label: "Sent" },
  { key: "replied", label: "Replied" },
  { key: "draft", label: "Drafts" },
]

interface SearchParams { status?: string }

export default async function OutreachPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams
  const status = params.status ?? "all"
  const messages = await getOutreachMessages(status !== "all" ? { status } : undefined)

  const counts: Record<string, number> = {}
  for (const tab of STATUS_TABS) {
    if (tab.key === "all") counts.all = messages.length
  }

  return (
    <div className="flex flex-col flex-1">
      <Header title="Outreach" subtitle="Review, approve, and track outreach messages" />
      <main className="flex-1 p-6">
        {/* Status tabs */}
        <div className="flex items-center gap-1 mb-5 border-b">
          {STATUS_TABS.map((tab) => (
            <Link
              key={tab.key}
              href={tab.key === "all" ? "/outreach" : `/outreach?status=${tab.key}`}
              className={cn(
                "flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors",
                status === tab.key
                  ? "border-slate-900 text-slate-900"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              )}
            >
              {tab.label}
              {tab.key === "needs_review" && messages.filter(m => m.status === "needs_review").length > 0 && (
                <Badge variant="warning" className="text-xs px-1.5 py-0">
                  {messages.filter(m => m.status === "needs_review").length}
                </Badge>
              )}
            </Link>
          ))}
        </div>

        <OutreachTable messages={messages} />
      </main>
    </div>
  )
}
