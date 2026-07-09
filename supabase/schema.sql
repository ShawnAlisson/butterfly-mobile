-- Butterfly AI — Supabase schema
-- Run this in the Supabase SQL Editor for your project

create extension if not exists "pgcrypto";

create table if not exists ecosystems (
  id uuid primary key default gen_random_uuid(),
  prompt text not null,
  name text not null,
  description text,
  data jsonb not null,
  confidence numeric(4, 3),
  created_at timestamptz not null default now()
);

create table if not exists simulations (
  id uuid primary key default gen_random_uuid(),
  ecosystem_id uuid references ecosystems(id) on delete set null,
  ecosystem_name text not null,
  decision text not null,
  timeline text not null default '6months',
  result jsonb not null,
  confidence numeric(4, 3),
  created_at timestamptz not null default now()
);

create index if not exists simulations_created_at_idx on simulations (created_at desc);
create index if not exists ecosystems_created_at_idx on ecosystems (created_at desc);

alter table ecosystems enable row level security;
alter table simulations enable row level security;

create policy "Public read ecosystems"
  on ecosystems for select using (true);

create policy "Public insert ecosystems"
  on ecosystems for insert with check (true);

create policy "Public read simulations"
  on simulations for select using (true);

create policy "Public insert simulations"
  on simulations for insert with check (true);

-- Optional: seed demo activity for empty projects
-- insert into simulations (ecosystem_name, decision, timeline, result, confidence)
-- values ('NexusFlow SaaS', 'Launch AI features', '6months', '{"summary":"Demo seed"}', 0.85);
