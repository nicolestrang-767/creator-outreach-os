import { Header } from "@/components/layout/header"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Settings, Zap, Database, Weight, MessageSquare } from "lucide-react"

export default function SettingsPage() {
  return (
    <div className="flex flex-col flex-1">
      <Header title="Settings" subtitle="Configuration and preferences" />
      <main className="flex-1 p-6 max-w-3xl space-y-5">

        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2"><Zap className="h-4 w-4" />API Configuration</CardTitle>
            <CardDescription>Set via environment variables in .env.local</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { key: "NEXT_PUBLIC_SUPABASE_URL", desc: "Supabase project URL", required: true },
              { key: "NEXT_PUBLIC_SUPABASE_ANON_KEY", desc: "Supabase anon public key", required: true },
              { key: "SUPABASE_SERVICE_ROLE_KEY", desc: "Supabase service role key (seed only)", required: true },
              { key: "ANTHROPIC_API_KEY", desc: "Anthropic API key for AI features", required: true },
            ].map(({ key, desc, required }) => (
              <div key={key} className="flex items-center justify-between py-2 border-b last:border-0">
                <div>
                  <p className="text-sm font-mono font-medium text-gray-800">{key}</p>
                  <p className="text-xs text-gray-500">{desc}</p>
                </div>
                <Badge variant={required ? "secondary" : "outline"} className="text-xs">
                  {required ? "Required" : "Optional"}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2"><Weight className="h-4 w-4" />Scoring Weights</CardTitle>
            <CardDescription>Edit in lib/scoring.ts — DEFAULT_WEIGHTS</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {[
              { label: "Golf Relevance", weight: "25%", file: "golf_relevance" },
              { label: "Brand Fit", weight: "30%", file: "brand_fit" },
              { label: "Paid Media Potential", weight: "20%", file: "paid_media_potential" },
              { label: "Content Quality", weight: "15%", file: "content_quality" },
              { label: "Personality Fit", weight: "10%", file: "personality_fit" },
            ].map(({ label, weight, file }) => (
              <div key={file} className="flex items-center justify-between py-1.5">
                <p className="text-sm text-gray-700">{label}</p>
                <div className="flex items-center gap-3">
                  <div className="w-32 bg-gray-100 rounded-full h-1.5">
                    <div className="h-1.5 rounded-full bg-slate-600" style={{ width: weight }} />
                  </div>
                  <span className="text-sm font-semibold text-gray-700 w-10 text-right">{weight}</span>
                </div>
              </div>
            ))}
            <p className="text-xs text-gray-400 pt-2">To adjust weights, edit <code className="bg-gray-100 px-1 rounded">lib/scoring.ts</code> and redeploy.</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2"><MessageSquare className="h-4 w-4" />Brand Tone & AI Defaults</CardTitle>
            <CardDescription>Outreach prompt defaults — edit in lib/anthropic.ts</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-gray-600">
            <div>
              <p className="font-medium text-gray-800 mb-1">Current Brand Context</p>
              <p className="text-xs bg-gray-50 rounded-lg p-3 leading-relaxed text-gray-600">
                Sunday Swagger is a premium golf lifestyle apparel brand. Brand tone: friendly, confident, not salesy, genuine, fun — like a message from someone who actually follows their content. Target segments: golf humor, couples golf, father-son, big-and-tall, lifestyle golf, UGC creators.
              </p>
            </div>
            <p className="text-xs text-gray-400">To update brand tone or prompt templates, edit the <code className="bg-gray-100 px-1 rounded">BRAND_CONTEXT</code> constant in <code className="bg-gray-100 px-1 rounded">lib/anthropic.ts</code>.</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2"><Database className="h-4 w-4" />Database</CardTitle>
            <CardDescription>Supabase schema and seed data</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-gray-600">
            <p>Schema: <code className="bg-gray-100 px-1 rounded text-xs">supabase/schema.sql</code></p>
            <p>Seed script: <code className="bg-gray-100 px-1 rounded text-xs">scripts/seed.ts</code> — run with <code className="bg-gray-100 px-1 rounded text-xs">npm run seed</code></p>
            <p>Tables: <code className="bg-gray-100 px-1 rounded text-xs">creators</code>, <code className="bg-gray-100 px-1 rounded text-xs">campaigns</code>, <code className="bg-gray-100 px-1 rounded text-xs">campaign_creators</code>, <code className="bg-gray-100 px-1 rounded text-xs">outreach_messages</code>, <code className="bg-gray-100 px-1 rounded text-xs">deliverables</code>, <code className="bg-gray-100 px-1 rounded text-xs">seeded_products</code>, <code className="bg-gray-100 px-1 rounded text-xs">creator_notes</code>, <code className="bg-gray-100 px-1 rounded text-xs">rights_usage</code></p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2"><Settings className="h-4 w-4" />Future Sending Integrations</CardTitle>
            <CardDescription>Where to plug in external sending channels</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-gray-600">
            <div>
              <p className="font-semibold text-gray-800 mb-1">Gmail / Email</p>
              <p className="text-xs">Hook into <code className="bg-gray-100 px-1 rounded">actions/outreach.ts → updateMessageStatus</code>. When status is set to <code className="bg-gray-100 px-1 rounded">sent</code>, trigger a Gmail API send via OAuth. Add a <code className="bg-gray-100 px-1 rounded">GOOGLE_CLIENT_ID</code> + <code className="bg-gray-100 px-1 rounded">GOOGLE_CLIENT_SECRET</code> env var pair.</p>
            </div>
            <Separator />
            <div>
              <p className="font-semibold text-gray-800 mb-1">TikTok Shop Invite</p>
              <p className="text-xs">Add a <code className="bg-gray-100 px-1 rounded">tiktok_shop_invite_url</code> field to the creator record. On "Mark Sent" for affiliate outreach, show a reminder to manually send the TikTok Shop invite link.</p>
            </div>
            <Separator />
            <div>
              <p className="font-semibold text-gray-800 mb-1">Analytics Feedback Loop</p>
              <p className="text-xs">Add a <code className="bg-gray-100 px-1 rounded">performance_metrics</code> JSON column to <code className="bg-gray-100 px-1 rounded">deliverables</code>. Sync from TikTok Shop affiliate dashboard or a third-party analytics tool.</p>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
