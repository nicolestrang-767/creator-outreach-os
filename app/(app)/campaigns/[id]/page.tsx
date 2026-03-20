import { notFound } from "next/navigation"
import { Header } from "@/components/layout/header"
import { getCampaign, getCampaignCreators } from "@/actions/campaigns"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { formatDate, formatNumber, scoreToColor } from "@/lib/utils"
import { Users, Calendar, Target } from "lucide-react"
import Link from "next/link"

const TYPE_LABELS: Record<string, string> = {
  affiliate_push: "Affiliate Push", gifting: "Gifting", ugc_content: "UGC Content",
  whitelisting: "Whitelisting", collab_post: "Collab Post", seasonal_launch: "Seasonal Launch",
}

export default async function CampaignDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  let campaign, creators
  try {
    [campaign, creators] = await Promise.all([getCampaign(id), getCampaignCreators(id)])
  } catch { notFound() }

  return (
    <div className="flex flex-col flex-1">
      <Header title={campaign.name} subtitle={TYPE_LABELS[campaign.type] ?? campaign.type} />
      <main className="flex-1 p-6 space-y-5">
        <div className="grid grid-cols-3 gap-5">
          <Card className="col-span-2">
            <CardContent className="pt-5 space-y-4">
              <div className="flex items-center gap-2">
                <Badge variant={campaign.active ? "success" : "outline"}>{campaign.active ? "Active" : "Inactive"}</Badge>
                <Badge variant="secondary">{TYPE_LABELS[campaign.type] ?? campaign.type}</Badge>
              </div>
              {campaign.description && <p className="text-sm text-gray-600">{campaign.description}</p>}
              <div className="grid grid-cols-2 gap-4 pt-2">
                {campaign.objective && (
                  <div><p className="text-xs text-gray-400 mb-1">Objective</p><p className="text-sm text-gray-700">{campaign.objective}</p></div>
                )}
                {campaign.product_focus && (
                  <div><p className="text-xs text-gray-400 mb-1">Product Focus</p><p className="text-sm text-gray-700">{campaign.product_focus}</p></div>
                )}
                {campaign.audience_focus && (
                  <div><p className="text-xs text-gray-400 mb-1">Audience Focus</p><p className="text-sm text-gray-700">{campaign.audience_focus}</p></div>
                )}
                {campaign.usage_type && (
                  <div><p className="text-xs text-gray-400 mb-1">Usage Type</p><p className="text-sm text-gray-700">{campaign.usage_type.replace(/_/g," ")}</p></div>
                )}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-5 space-y-3">
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4 text-gray-400" />
                <span className="text-gray-500">Start:</span>
                <span className="font-medium">{formatDate(campaign.start_date)}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4 text-gray-400" />
                <span className="text-gray-500">End:</span>
                <span className="font-medium">{formatDate(campaign.end_date)}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Users className="h-4 w-4 text-gray-400" />
                <span className="text-gray-500">Creators:</span>
                <span className="font-medium">{creators.length}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Target className="h-4 w-4 text-gray-400" />
                <span className="text-gray-500">Created:</span>
                <span className="font-medium">{formatDate(campaign.created_at)}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Users className="h-4 w-4 text-gray-400" />
              Linked Creators ({creators.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {creators.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-6">No creators linked to this campaign yet.</p>
            ) : (
              <div className="border rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-gray-50">
                      <th className="text-left px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Creator</th>
                      <th className="text-left px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Niche</th>
                      <th className="text-right px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Followers</th>
                      <th className="text-right px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Score</th>
                      <th className="text-left px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Segments</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {creators.map((c: any) => (
                      <tr key={c.id} className="hover:bg-gray-50">
                        <td className="px-4 py-2.5">
                          <Link href={`/creators/${c.id}`} className="flex items-center gap-2 group">
                            <div className="h-7 w-7 rounded-full bg-slate-800 text-white flex items-center justify-center text-xs font-semibold">
                              {c.display_name?.charAt(0) ?? "?"}
                            </div>
                            <div>
                              <p className="font-medium text-gray-900 group-hover:text-blue-600">@{c.handle}</p>
                            </div>
                          </Link>
                        </td>
                        <td className="px-4 py-2.5 text-xs text-gray-500">{c.niche ?? "—"}</td>
                        <td className="px-4 py-2.5 text-right text-sm font-medium">{c.follower_count ? formatNumber(c.follower_count) : "—"}</td>
                        <td className="px-4 py-2.5 text-right">
                          <span className={`text-sm font-bold ${scoreToColor(c.overall_score ?? 0)}`}>{c.overall_score ?? "—"}</span>
                        </td>
                        <td className="px-4 py-2.5">
                          <div className="flex flex-wrap gap-1">
                            {(c.segments ?? []).slice(0, 2).map((s: string) => (
                              <Badge key={s} variant="outline" className="text-xs py-0 px-1.5">{s}</Badge>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
