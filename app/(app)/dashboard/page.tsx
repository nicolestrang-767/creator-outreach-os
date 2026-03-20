import { Header } from "@/components/layout/header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { getDashboardStats } from "@/actions/creators"
import { getCampaigns } from "@/actions/campaigns"
import { formatNumber, scoreToColor, scoreToBucket } from "@/lib/utils"
import { Users, Mail, Megaphone, AlertCircle, TrendingUp, Star } from "lucide-react"
import Link from "next/link"

const STAGE_LABELS: Record<string, string> = {
  identified: "Identified",
  scored: "Scored",
  ready_to_contact: "Ready to Contact",
  contacted: "Contacted",
  replied: "Replied",
  negotiating: "Negotiating",
  gifted: "Gifted",
  content_received: "Content Received",
  approved_for_paid: "Approved for Paid",
  active_affiliate: "Active Affiliate",
  paused: "Paused",
  not_fit: "Not Fit",
}

export default async function DashboardPage() {
  const [stats, campaigns] = await Promise.all([getDashboardStats(), getCampaigns()])
  const activeCampaigns = campaigns.filter((c) => c.active)

  const stageEntries = Object.entries(stats.creators_by_stage)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)

  return (
    <div className="flex flex-col flex-1">
      <Header title="Dashboard" subtitle="Creator Outreach OS — Sunday Swagger" />
      <main className="flex-1 p-6 space-y-6">
        {/* Stat cards */}
        <div className="grid grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Total Creators</p>
                  <p className="text-3xl font-bold text-gray-900 mt-1">{stats.total_creators}</p>
                </div>
                <div className="h-10 w-10 rounded-lg bg-blue-50 flex items-center justify-center">
                  <Users className="h-5 w-5 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Active Campaigns</p>
                  <p className="text-3xl font-bold text-gray-900 mt-1">{activeCampaigns.length}</p>
                </div>
                <div className="h-10 w-10 rounded-lg bg-green-50 flex items-center justify-center">
                  <Megaphone className="h-5 w-5 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Awaiting Review</p>
                  <p className="text-3xl font-bold text-gray-900 mt-1">{stats.outreach_awaiting_review}</p>
                </div>
                <div className="h-10 w-10 rounded-lg bg-yellow-50 flex items-center justify-center">
                  <Mail className="h-5 w-5 text-yellow-600" />
                </div>
              </div>
              {stats.outreach_awaiting_review > 0 && (
                <Link href="/outreach?status=needs_review" className="text-xs text-yellow-600 hover:underline mt-2 block">
                  Review messages →
                </Link>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Overdue Deliverables</p>
                  <p className="text-3xl font-bold text-gray-900 mt-1">{stats.overdue_deliverables}</p>
                </div>
                <div className="h-10 w-10 rounded-lg bg-red-50 flex items-center justify-center">
                  <AlertCircle className="h-5 w-5 text-red-500" />
                </div>
              </div>
              {stats.overdue_deliverables > 0 && (
                <Link href="/deliverables" className="text-xs text-red-500 hover:underline mt-2 block">
                  View overdue →
                </Link>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-3 gap-6">
          {/* Pipeline by stage */}
          <Card className="col-span-1">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-gray-400" />
                Pipeline by Stage
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {stageEntries.map(([stage, count]) => (
                <Link key={stage} href={`/creators?stage=${stage}`} className="flex items-center justify-between py-1.5 px-2 rounded hover:bg-gray-50 group">
                  <span className="text-sm text-gray-700 group-hover:text-gray-900">{STAGE_LABELS[stage] ?? stage}</span>
                  <Badge variant="secondary" className="text-xs">{count}</Badge>
                </Link>
              ))}
              {stageEntries.length === 0 && (
                <p className="text-sm text-gray-400 text-center py-4">No creators yet</p>
              )}
            </CardContent>
          </Card>

          {/* Top scored creators */}
          <Card className="col-span-2">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Star className="h-4 w-4 text-gray-400" />
                Top Scored Creators
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {stats.top_scored_creators.map((creator: any) => (
                  <Link key={creator.id} href={`/creators/${creator.id}`} className="flex items-center gap-3 py-2 px-2 rounded hover:bg-gray-50 group">
                    <div className="h-8 w-8 rounded-full bg-slate-800 text-white flex items-center justify-center text-xs font-semibold shrink-0">
                      {creator.display_name?.charAt(0) ?? "?"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate group-hover:text-slate-800">@{creator.handle}</p>
                      <p className="text-xs text-gray-400 truncate">{creator.niche ?? "—"}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className={`text-sm font-bold ${scoreToColor(creator.overall_score ?? 0)}`}>
                        {creator.overall_score ?? "—"}
                      </p>
                      <p className="text-xs text-gray-400">{scoreToBucket(creator.overall_score ?? 0)}</p>
                    </div>
                  </Link>
                ))}
                {stats.top_scored_creators.length === 0 && (
                  <p className="text-sm text-gray-400 text-center py-4">No creators scored yet</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Active campaigns */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Megaphone className="h-4 w-4 text-gray-400" />
                Active Campaigns
              </CardTitle>
              <Link href="/campaigns" className="text-xs text-blue-600 hover:underline">View all →</Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-3">
              {activeCampaigns.slice(0, 3).map((c) => (
                <Link key={c.id} href={`/campaigns/${c.id}`} className="border rounded-lg p-3 hover:bg-gray-50 group">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <p className="text-sm font-medium text-gray-900 group-hover:text-slate-800 leading-tight">{c.name}</p>
                    <Badge variant="success" className="text-xs shrink-0">Active</Badge>
                  </div>
                  <p className="text-xs text-gray-500 mb-1">{c.type.replace(/_/g, " ")}</p>
                  {c.product_focus && <p className="text-xs text-gray-400 truncate">{c.product_focus}</p>}
                </Link>
              ))}
              {activeCampaigns.length === 0 && (
                <p className="text-sm text-gray-400 col-span-3 text-center py-4">No active campaigns</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Recently added */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Users className="h-4 w-4 text-gray-400" />
                Recently Added Creators
              </CardTitle>
              <Link href="/creators" className="text-xs text-blue-600 hover:underline">View all →</Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-5 gap-3">
              {stats.recently_added_creators.map((creator: any) => (
                <Link key={creator.id} href={`/creators/${creator.id}`} className="border rounded-lg p-3 text-center hover:bg-gray-50 group">
                  <div className="h-10 w-10 rounded-full bg-slate-800 text-white flex items-center justify-center text-sm font-semibold mx-auto mb-2">
                    {creator.display_name?.charAt(0) ?? "?"}
                  </div>
                  <p className="text-xs font-medium text-gray-900 truncate">@{creator.handle}</p>
                  <p className="text-xs text-gray-400 truncate">{creator.niche ?? "—"}</p>
                  {creator.overall_score && (
                    <p className={`text-xs font-semibold mt-1 ${scoreToColor(creator.overall_score)}`}>
                      {creator.overall_score}/100
                    </p>
                  )}
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
