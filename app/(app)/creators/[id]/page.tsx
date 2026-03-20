import { notFound } from "next/navigation"
import { Header } from "@/components/layout/header"
import { getCreator, getCreatorNotes, getCreatorOutreach, getCreatorDeliverables, getCreatorProducts } from "@/actions/creators"
import { getCampaigns } from "@/actions/campaigns"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { StageBadge } from "@/components/creators/stage-badge"
import { ScoreRing } from "@/components/creators/score-ring"
import { CreatorActions } from "@/components/creators/creator-actions"
import { formatNumber, formatDate, scoreToColor } from "@/lib/utils"
import { Mail, Package, FileText, TrendingUp, MessageSquare } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default async function CreatorDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  let creator
  try {
    creator = await getCreator(id)
  } catch {
    notFound()
  }

  const [notes, outreach, deliverables, products, campaigns] = await Promise.all([
    getCreatorNotes(id),
    getCreatorOutreach(id),
    getCreatorDeliverables(id),
    getCreatorProducts(id),
    getCampaigns(),
  ])

  const subScores = [
    { label: "Golf Relevance", value: creator.golf_relevance_score },
    { label: "Brand Fit", value: creator.brand_fit_score },
    { label: "Paid Media Potential", value: creator.paid_media_potential_score },
    { label: "Content Quality", value: creator.content_quality_score },
    { label: "Personality Fit", value: creator.personality_fit_score },
  ]

  return (
    <div className="flex flex-col flex-1">
      <Header title={`@${creator.handle}`} subtitle={creator.display_name} />
      <main className="flex-1 p-6 space-y-5">
        {/* Top row */}
        <div className="grid grid-cols-4 gap-5">
          {/* Profile card */}
          <Card className="col-span-2">
            <CardContent className="pt-5">
              <div className="flex items-start gap-4">
                <div className="h-14 w-14 rounded-full bg-slate-800 text-white flex items-center justify-center text-xl font-bold shrink-0">
                  {creator.display_name?.charAt(0) ?? "?"}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-lg font-bold text-gray-900">@{creator.handle}</h2>
                      <p className="text-sm text-gray-500">{creator.display_name}</p>
                    </div>
                    <StageBadge stage={creator.outreach_stage as any} />
                  </div>
                  <p className="text-sm text-gray-600 mt-2">{creator.niche ?? "—"}</p>
                  {creator.email && (
                    <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                      <Mail className="h-3 w-3" />{creator.email}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-1 mt-3">
                    {(creator.segments ?? []).map((s) => (
                      <Badge key={s} variant="outline" className="text-xs">{s}</Badge>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t">
                <div className="text-center">
                  <p className="text-lg font-bold text-gray-900">{creator.follower_count ? formatNumber(creator.follower_count) : "—"}</p>
                  <p className="text-xs text-gray-400">Followers</p>
                </div>
                <div className="text-center">
                  <p className="text-lg font-bold text-gray-900">{creator.avg_views ? formatNumber(creator.avg_views) : "—"}</p>
                  <p className="text-xs text-gray-400">Avg Views</p>
                </div>
                <div className="text-center">
                  <p className="text-lg font-bold text-gray-900">{creator.engagement_rate ? `${creator.engagement_rate}%` : "—"}</p>
                  <p className="text-xs text-gray-400">Eng Rate</p>
                </div>
              </div>

              <div className="mt-3 pt-3 border-t">
                <p className="text-xs text-gray-500 mb-2 font-medium">Open To</p>
                <div className="flex flex-wrap gap-1.5">
                  {creator.open_to_gifting && <Badge variant="secondary" className="text-xs">Gifting</Badge>}
                  {creator.open_to_affiliate && <Badge variant="secondary" className="text-xs">Affiliate</Badge>}
                  {creator.open_to_whitelisting && <Badge variant="secondary" className="text-xs">Whitelisting</Badge>}
                  {creator.open_to_collab_post && <Badge variant="secondary" className="text-xs">Collab Post</Badge>}
                  {creator.open_to_ugc_only && <Badge variant="secondary" className="text-xs">UGC Only</Badge>}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Scoring */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-gray-400" />
                Brand Fit Score
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex justify-center mb-4">
                <ScoreRing score={creator.overall_score} size="lg" />
              </div>
              <div className="space-y-2">
                {subScores.map(({ label, value }) => (
                  <div key={label} className="flex items-center gap-2">
                    <p className="text-xs text-gray-500 w-32 shrink-0">{label}</p>
                    <div className="flex-1 bg-gray-100 rounded-full h-1.5">
                      <div
                        className={`h-1.5 rounded-full ${value && value >= 80 ? "bg-green-500" : value && value >= 60 ? "bg-yellow-500" : "bg-orange-400"}`}
                        style={{ width: `${value ?? 0}%` }}
                      />
                    </div>
                    <span className={`text-xs font-medium w-6 text-right ${scoreToColor(value ?? 0)}`}>{value ?? "—"}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <CreatorActions creator={creator} campaigns={campaigns} />
            </CardContent>
          </Card>
        </div>

        {/* AI Summary */}
        {creator.ai_summary && (
          <Card>
            <CardContent className="pt-4">
              <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-2">AI Brand Fit Summary</p>
              <p className="text-sm text-gray-700 leading-relaxed">{creator.ai_summary}</p>
            </CardContent>
          </Card>
        )}

        {/* Tabs */}
        <Tabs defaultValue="outreach">
          <TabsList>
            <TabsTrigger value="outreach" className="text-xs">
              <Mail className="h-3.5 w-3.5 mr-1.5" />Outreach ({outreach.length})
            </TabsTrigger>
            <TabsTrigger value="deliverables" className="text-xs">
              <Package className="h-3.5 w-3.5 mr-1.5" />Deliverables ({deliverables.length})
            </TabsTrigger>
            <TabsTrigger value="products" className="text-xs">
              <Package className="h-3.5 w-3.5 mr-1.5" />Seeded Products ({products.length})
            </TabsTrigger>
            <TabsTrigger value="notes" className="text-xs">
              <MessageSquare className="h-3.5 w-3.5 mr-1.5" />Notes ({notes.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="outreach" className="mt-4">
            <div className="space-y-3">
              {outreach.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-8">No outreach messages yet.</p>
              ) : outreach.map((msg: any) => (
                <Card key={msg.id}>
                  <CardContent className="pt-4">
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">{msg.message_type.replace(/_/g," ")}</Badge>
                        <Badge variant={
                          msg.status === "approved" || msg.status === "sent" ? "success" :
                          msg.status === "needs_review" ? "warning" :
                          msg.status === "replied" ? "default" : "outline"
                        } className="text-xs capitalize">{msg.status.replace(/_/g," ")}</Badge>
                        {msg.campaigns?.name && <Badge variant="secondary" className="text-xs">{msg.campaigns.name}</Badge>}
                      </div>
                      <span className="text-xs text-gray-400 shrink-0">{formatDate(msg.created_at)}</span>
                    </div>
                    {msg.subject && <p className="text-sm font-medium text-gray-800 mb-1">{msg.subject}</p>}
                    <p className="text-sm text-gray-600 whitespace-pre-wrap leading-relaxed">{msg.body}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="deliverables" className="mt-4">
            <div className="space-y-2">
              {deliverables.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-8">No deliverables tracked yet.</p>
              ) : deliverables.map((d: any) => (
                <div key={d.id} className="flex items-center justify-between px-4 py-3 border rounded-lg bg-white">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{d.deliverable_type.replace(/_/g," ")} × {d.quantity}</p>
                    <p className="text-xs text-gray-400">{d.campaigns?.name ?? "—"} · Due {formatDate(d.due_date)}</p>
                    {d.notes && <p className="text-xs text-gray-500 mt-0.5">{d.notes}</p>}
                  </div>
                  <div className="flex gap-2">
                    <Badge variant={d.approval_status === "approved" ? "success" : d.approval_status === "rejected" ? "destructive" : "outline"} className="text-xs capitalize">
                      {d.approval_status}
                    </Badge>
                    <Badge variant="secondary" className="text-xs capitalize">{d.usage_status.replace(/_/g," ")}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="products" className="mt-4">
            <div className="space-y-2">
              {products.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-8">No products seeded yet.</p>
              ) : products.map((p: any) => (
                <div key={p.id} className="flex items-center justify-between px-4 py-3 border rounded-lg bg-white">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{p.product_name}</p>
                    <p className="text-xs text-gray-400">
                      {p.variant && `${p.variant} · `}Qty: {p.quantity}
                      {p.sku && ` · SKU: ${p.sku}`}
                    </p>
                  </div>
                  <div className="text-right text-xs text-gray-500">
                    {p.shipped_date && <p>Shipped: {formatDate(p.shipped_date)}</p>}
                    {p.delivered_date && <p className="text-green-600">Delivered: {formatDate(p.delivered_date)}</p>}
                    {p.shipped_date && !p.delivered_date && <p className="text-yellow-600">In Transit</p>}
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="notes" className="mt-4">
            <div className="space-y-2">
              {notes.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-8">No notes yet.</p>
              ) : notes.map((n: any) => (
                <div key={n.id} className="px-4 py-3 border rounded-lg bg-white">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium text-gray-700">{n.author}</span>
                    <span className="text-xs text-gray-400">{formatDate(n.created_at)}</span>
                  </div>
                  <p className="text-sm text-gray-600">{n.body}</p>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
