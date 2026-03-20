# Creator Outreach OS

An internal creator CRM and AI outreach assistant built for Sunday Swagger's brand partnerships team. Manages TikTok affiliate and UGC creator relationships from discovery through active partnership.

## Stack

- **Next.js 15** (App Router, Server Actions, RSC)
- **TypeScript** end-to-end
- **Tailwind CSS** + **shadcn/ui** components
- **Supabase** (PostgreSQL + Auth)
- **Anthropic Claude** for AI-generated outreach and creator summaries

## Features

- Creator database with scoring engine (brand fit, golf relevance, paid media potential)
- AI-generated outreach drafts — initial, follow-up, DM, email formats
- Human approval workflow — no message goes to "ready to send" without review
- Campaign management with creator linking
- Deliverable tracking with overdue alerts
- Product seeding tracker
- Pipeline view by outreach stage
- Notes system with author attribution
- CSV import ready (hook in at `/creators/import`)

## Setup

### 1. Clone and install

```bash
git clone <repo>
cd creator-outreach-os
npm install
```

### 2. Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Go to the SQL Editor and run `supabase/schema.sql`
3. Copy your project URL and keys

### 3. Environment variables

```bash
cp .env.local.example .env.local
```

Fill in:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
ANTHROPIC_API_KEY=your-anthropic-api-key
```

### 4. Seed demo data

```bash
npm run seed
```

This seeds 20 creators, 5 campaigns, 15 outreach messages, 10 deliverables, seeded products, and internal notes.

### 5. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — redirects to `/dashboard`.

---

## Folder Structure

```
app/
  (app)/              # Authenticated app shell
    dashboard/
    creators/
      [id]/
    campaigns/
      [id]/
    outreach/
    deliverables/
    settings/
  api/
    ai/
      summary/        # POST → AI creator summary
      outreach/       # POST → AI outreach draft generation
actions/
  creators.ts         # Creator CRUD + dashboard stats
  campaigns.ts        # Campaign CRUD
  outreach.ts         # Outreach messages + deliverables
components/
  layout/
    sidebar.tsx
    header.tsx
  ui/                 # shadcn-style primitives
  creators/
    stage-badge.tsx
    score-ring.tsx
    creator-actions.tsx
    creators-filter.tsx
  outreach/
    outreach-table.tsx
  deliverables/
    deliverable-actions.tsx
lib/
  utils.ts            # cn, formatNumber, formatDate, score helpers
  scoring.ts          # Weighted scoring engine + sub-score derivation
  anthropic.ts        # AI prompts: summary, outreach, segments, campaign match
  supabase/
    client.ts         # Browser client
    server.ts         # Server client (cookie-based)
types/
  index.ts            # All TypeScript types
supabase/
  schema.sql          # Full DB schema
scripts/
  seed.ts             # Demo data seed script
```

---

## AI Prompt Templates

All AI prompts live in `lib/anthropic.ts`. Four functions:

### `generateCreatorSummary(creator)`
Produces a 2-3 sentence internal brand fit summary. Considers niche, engagement, segments, and collaboration openness.

### `generateOutreachDraft(creator, campaign, messageType, brandTone?, context?)`
Generates personalized outreach in four formats: `initial_outreach`, `follow_up`, `dm`, `email`. Tone-matched to Sunday Swagger's voice. Never auto-sends — always saves as `needs_review`.

### `generateSegmentSuggestion(creator)`
Returns an array of segment tags from the predefined list (golf, couples, humor, etc.).

### `suggestCampaignMatches(creator, campaigns)`
Returns IDs of campaigns that are a good fit for the creator.

---

## Approval Workflow

Every AI-generated message is saved with status `needs_review`. The flow:

```
draft → needs_review → approved → sent → replied
                    ↘ archived (rejected)
```

A message **cannot** be marked `sent` until it has been `approved`. Sending is always manual — the team marks it sent after sending through their preferred channel (email, DM, TikTok, etc.).

---

## Scoring Engine

Configured in `lib/scoring.ts`. Default weights:

| Sub-score | Weight |
|---|---|
| Brand Fit | 30% |
| Golf Relevance | 25% |
| Paid Media Potential | 20% |
| Content Quality | 15% |
| Personality Fit | 10% |

Buckets:
- **Contact ASAP** — 80+
- **Strong Fit** — 65–79
- **Test Gifting** — 45–64
- **Hold** — <45

To adjust weights, edit `DEFAULT_WEIGHTS` in `lib/scoring.ts`.

---

## Security Notes

- No auto-sending of any kind
- All AI outputs require human approval before being marked ready
- API keys stored in environment variables only
- No scraping, no spam automation, no platform rule bypassing
- Sending is always manual and human-mediated

---

## Future Extensions

### Gmail Integration
Add OAuth via `googleapis` npm package. In `actions/outreach.ts`, when `updateMessageStatus` transitions to `sent`, trigger `gmail.users.messages.send()` with the approved message body. Add `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` to env vars. Store `gmail_thread_id` on the message for reply tracking.

### TikTok Shop Invite Workflow Hooks
Add a `tiktok_shop_invite_url` column to `creators`. When a creator reaches `active_affiliate` stage, surface a reminder to send the TikTok Shop affiliate invite link manually. Future: integrate TikTok Shop's Creator Marketplace API when available.

### Analytics / Performance Feedback Loop
Add a `performance_metrics` JSONB column to `deliverables` for storing view counts, click-throughs, and conversion data. Build a scheduled sync from TikTok Shop affiliate dashboard via their reporting API. Surface ROI per creator on the creator detail page.

### Contract Workflow Integration
Add a `contracts` table with fields for rate, deliverables, usage rights, and signature status. Integrate with DocuSign or HelloSign API for e-signature. Link contract to campaign and creator. Auto-populate from outreach negotiation notes.
