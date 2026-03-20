"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Header } from "@/components/layout/header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createCreator } from "@/actions/creators"
import { Loader2, ArrowLeft } from "lucide-react"
import Link from "next/link"

const SEGMENTS = ["golf","couples","father-son","family","big-and-tall","humor","lifestyle","tournament/travel","premium","budget-friendly","ad-creative-friendly","ugc-first","affiliate-first"]

export default function NewCreatorPage() {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [selectedSegments, setSelectedSegments] = useState<string[]>([])
  const [form, setForm] = useState({
    handle: "", display_name: "", platform: "tiktok", email: "", niche: "",
    follower_count: "", avg_views: "", avg_likes: "", engagement_rate: "",
    geography: "", notes: "", source: "",
    open_to_gifting: false, open_to_affiliate: false, open_to_whitelisting: false,
    open_to_collab_post: false, open_to_ugc_only: false,
  })

  function toggleSegment(s: string) {
    setSelectedSegments(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s])
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      const created = await createCreator({
        handle: form.handle,
        display_name: form.display_name,
        platform: form.platform as any,
        email: form.email || null,
        niche: form.niche || null,
        audience_tags: [],
        follower_count: form.follower_count ? parseInt(form.follower_count) : null,
        avg_views: form.avg_views ? parseInt(form.avg_views) : null,
        avg_likes: form.avg_likes ? parseInt(form.avg_likes) : null,
        engagement_rate: form.engagement_rate ? parseFloat(form.engagement_rate) : null,
        content_style_tags: [],
        geography: form.geography || null,
        notes: form.notes || null,
        status: "active",
        source: form.source || null,
        last_contacted_at: null,
        golf_relevance_score: null,
        brand_fit_score: null,
        paid_media_potential_score: null,
        content_quality_score: null,
        personality_fit_score: null,
        overall_score: null,
        segments: selectedSegments,
        open_to_gifting: form.open_to_gifting,
        open_to_affiliate: form.open_to_affiliate,
        open_to_whitelisting: form.open_to_whitelisting,
        open_to_collab_post: form.open_to_collab_post,
        open_to_ugc_only: form.open_to_ugc_only,
        outreach_stage: "identified",
        ai_summary: null,
      })
      router.push(`/creators/${created.id}`)
    } finally { setSaving(false) }
  }

  const f = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(prev => ({ ...prev, [k]: e.target.value }))

  return (
    <div className="flex flex-col flex-1">
      <Header title="Add Creator" />
      <main className="flex-1 p-6 max-w-2xl">
        <Link href="/creators" className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 mb-5">
          <ArrowLeft className="h-4 w-4" />Back to Creators
        </Link>
        <form onSubmit={handleSubmit} className="space-y-5">
          <Card>
            <CardHeader><CardTitle className="text-sm">Profile</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div><Label className="text-xs">Handle *</Label><Input value={form.handle} onChange={f("handle")} placeholder="@handle" required className="mt-1" /></div>
                <div><Label className="text-xs">Display Name *</Label><Input value={form.display_name} onChange={f("display_name")} placeholder="Name" required className="mt-1" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs">Platform</Label>
                  <Select defaultValue="tiktok" onValueChange={(v) => setForm(p => ({ ...p, platform: v }))}>
                    <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="tiktok">TikTok</SelectItem>
                      <SelectItem value="instagram">Instagram</SelectItem>
                      <SelectItem value="youtube">YouTube</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div><Label className="text-xs">Email</Label><Input value={form.email} onChange={f("email")} type="email" placeholder="email@example.com" className="mt-1" /></div>
              </div>
              <div><Label className="text-xs">Niche</Label><Input value={form.niche} onChange={f("niche")} placeholder="e.g. Golf lifestyle and travel" className="mt-1" /></div>
              <div><Label className="text-xs">Geography</Label><Input value={form.geography} onChange={f("geography")} placeholder="United States" className="mt-1" /></div>
              <div><Label className="text-xs">Source</Label><Input value={form.source} onChange={f("source")} placeholder="organic_discovery, referral, etc." className="mt-1" /></div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-sm">Metrics</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-2 gap-3">
              <div><Label className="text-xs">Followers</Label><Input value={form.follower_count} onChange={f("follower_count")} type="number" placeholder="0" className="mt-1" /></div>
              <div><Label className="text-xs">Avg Views</Label><Input value={form.avg_views} onChange={f("avg_views")} type="number" placeholder="0" className="mt-1" /></div>
              <div><Label className="text-xs">Avg Likes</Label><Input value={form.avg_likes} onChange={f("avg_likes")} type="number" placeholder="0" className="mt-1" /></div>
              <div><Label className="text-xs">Engagement Rate %</Label><Input value={form.engagement_rate} onChange={f("engagement_rate")} type="number" step="0.1" placeholder="0.0" className="mt-1" /></div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-sm">Segments</CardTitle></CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {SEGMENTS.map((s) => (
                  <button key={s} type="button" onClick={() => toggleSegment(s)}
                    className={`px-2.5 py-1 rounded-full text-xs border transition-colors ${selectedSegments.includes(s) ? "bg-slate-800 text-white border-slate-800" : "text-gray-600 border-gray-200 hover:border-gray-400"}`}>
                    {s}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-sm">Collaboration Preferences</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { key: "open_to_gifting", label: "Open to Gifting" },
                  { key: "open_to_affiliate", label: "Open to Affiliate" },
                  { key: "open_to_whitelisting", label: "Open to Whitelisting" },
                  { key: "open_to_collab_post", label: "Open to Collab Post" },
                  { key: "open_to_ugc_only", label: "UGC Only" },
                ].map(({ key, label }) => (
                  <label key={key} className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={(form as any)[key]} onChange={(e) => setForm(p => ({ ...p, [key]: e.target.checked }))} className="rounded" />
                    <span className="text-sm text-gray-700">{label}</span>
                  </label>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-sm">Notes</CardTitle></CardHeader>
            <CardContent>
              <Textarea value={form.notes} onChange={f("notes")} placeholder="Internal notes about this creator..." className="min-h-[80px]" />
            </CardContent>
          </Card>

          <div className="flex gap-3">
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />}
              Add Creator
            </Button>
            <Button type="button" variant="outline" asChild><Link href="/creators">Cancel</Link></Button>
          </div>
        </form>
      </main>
    </div>
  )
}
