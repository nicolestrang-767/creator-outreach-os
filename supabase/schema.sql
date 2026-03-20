-- Creator Outreach OS - Database Schema

-- Creators
create table if not exists creators (
  id uuid primary key default gen_random_uuid(),
  handle text not null unique,
  display_name text not null,
  platform text not null default 'tiktok',
  email text,
  niche text,
  audience_tags text[] default '{}',
  follower_count integer,
  avg_views integer,
  avg_likes integer,
  engagement_rate decimal(5,2),
  content_style_tags text[] default '{}',
  geography text,
  notes text,
  status text not null default 'active',
  source text,
  last_contacted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Scoring
  golf_relevance_score integer,
  brand_fit_score integer,
  paid_media_potential_score integer,
  content_quality_score integer,
  personality_fit_score integer,
  overall_score integer,
  -- Segments
  segments text[] default '{}',
  -- Collaboration preferences
  open_to_gifting boolean not null default false,
  open_to_affiliate boolean not null default false,
  open_to_whitelisting boolean not null default false,
  open_to_collab_post boolean not null default false,
  open_to_ugc_only boolean not null default false,
  -- Outreach tracking
  outreach_stage text not null default 'identified',
  -- AI
  ai_summary text
);

-- Campaigns
create table if not exists campaigns (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type text not null,
  objective text,
  description text,
  product_focus text,
  audience_focus text,
  usage_type text,
  start_date date,
  end_date date,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Creator <> Campaign junction
create table if not exists campaign_creators (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references campaigns(id) on delete cascade,
  creator_id uuid not null references creators(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(campaign_id, creator_id)
);

-- Outreach messages
create table if not exists outreach_messages (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references creators(id) on delete cascade,
  campaign_id uuid references campaigns(id) on delete set null,
  message_type text not null default 'initial_outreach',
  subject text,
  body text not null,
  status text not null default 'draft',
  generated_at timestamptz not null default now(),
  approved_at timestamptz,
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Deliverables
create table if not exists deliverables (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references creators(id) on delete cascade,
  campaign_id uuid references campaigns(id) on delete set null,
  deliverable_type text not null,
  quantity integer not null default 1,
  due_date date,
  received_date date,
  approval_status text not null default 'pending',
  usage_status text not null default 'unused',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Seeded products
create table if not exists seeded_products (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references creators(id) on delete cascade,
  product_name text not null,
  sku text,
  variant text,
  quantity integer not null default 1,
  shipped_date date,
  delivered_date date,
  notes text,
  created_at timestamptz not null default now()
);

-- Creator notes
create table if not exists creator_notes (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references creators(id) on delete cascade,
  campaign_id uuid references campaigns(id) on delete set null,
  body text not null,
  author text not null default 'Team',
  created_at timestamptz not null default now()
);

-- Rights and usage
create table if not exists rights_usage (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references creators(id) on delete cascade,
  campaign_id uuid references campaigns(id) on delete set null,
  usage_type text not null,
  usage_length text,
  paid_media_allowed boolean not null default false,
  whitelisting_allowed boolean not null default false,
  collab_post_allowed boolean not null default false,
  raw_asset_usage_allowed boolean not null default false,
  notes text,
  created_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_creators_outreach_stage on creators(outreach_stage);
create index if not exists idx_creators_overall_score on creators(overall_score desc);
create index if not exists idx_creators_platform on creators(platform);
create index if not exists idx_outreach_messages_status on outreach_messages(status);
create index if not exists idx_outreach_messages_creator on outreach_messages(creator_id);
create index if not exists idx_deliverables_creator on deliverables(creator_id);
create index if not exists idx_deliverables_campaign on deliverables(campaign_id);
