-- Enable required extensions
create extension if not exists pgcrypto;

-- Voice messages (per-user history)
create table if not exists public.voice_messages (
  id text primary key,
  user_wallet text not null,
  transcript text not null,
  ai_response text not null,
  duration integer not null,
  created_at timestamptz not null default now()
);
create index if not exists voice_messages_user_created_at_idx on public.voice_messages (user_wallet, created_at desc);

-- Public chat room messages
create table if not exists public.public_messages (
  id uuid primary key default gen_random_uuid(),
  user_wallet text not null,
  username text not null,
  message text not null,
  created_at timestamptz not null default now()
);
create index if not exists public_messages_created_at_idx on public.public_messages (created_at desc);

-- Online users presence
create table if not exists public.online_users (
  user_wallet text primary key,
  username text not null,
  last_seen timestamptz not null default now(),
  is_online boolean not null default false
);
create index if not exists online_users_is_online_idx on public.online_users (is_online);

-- Realtime assistant call events (audit)
create table if not exists public.call_events (
  id uuid primary key default gen_random_uuid(),
  assistant_id text null,
  call_id text null,
  event_type text null,
  role text null,
  content text null,
  raw jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists call_events_call_id_idx on public.call_events (call_id);
create index if not exists call_events_assistant_id_idx on public.call_events (assistant_id);
create index if not exists call_events_event_type_idx on public.call_events (event_type);
create index if not exists call_events_created_at_idx on public.call_events (created_at desc);

-- Simplified call transcripts
create table if not exists public.call_transcripts (
  id uuid primary key default gen_random_uuid(),
  assistant_id text null,
  call_id text null,
  speaker text null,
  text text not null,
  created_at timestamptz not null default now()
);
create index if not exists call_transcripts_call_id_idx on public.call_transcripts (call_id);
create index if not exists call_transcripts_created_at_idx on public.call_transcripts (created_at desc);

-- Realtime publication for tables used with live updates
do $$ begin
  alter publication supabase_realtime add table public.public_messages;
exception when others then
  -- ignore if already added
  null;
end $$;
do $$ begin
  alter publication supabase_realtime add table public.online_users;
exception when others then
  null;
end $$;

-- Row Level Security (RLS) and basic permissive policies
-- NOTE: These are permissive for demo purposes. Tighten for production.
alter table public.voice_messages enable row level security;
alter table public.public_messages enable row level security;
alter table public.online_users enable row level security;
alter table public.call_events enable row level security;
alter table public.call_transcripts enable row level security;

-- voice_messages: allow anyone to insert/select (keyed by provided wallet)
drop policy if exists voice_messages_select_all on public.voice_messages;
create policy voice_messages_select_all on public.voice_messages
  for select using (true);
drop policy if exists voice_messages_insert_all on public.voice_messages;
create policy voice_messages_insert_all on public.voice_messages
  for insert with check (true);

-- public_messages: allow anyone to read/post
drop policy if exists public_messages_select_all on public.public_messages;
create policy public_messages_select_all on public.public_messages
  for select using (true);
drop policy if exists public_messages_insert_all on public.public_messages;
create policy public_messages_insert_all on public.public_messages
  for insert with check (true);

-- online_users: allow anyone to read and upsert their presence (no auth, permissive)
drop policy if exists online_users_select_all on public.online_users;
create policy online_users_select_all on public.online_users
  for select using (true);
drop policy if exists online_users_insert_all on public.online_users;
create policy online_users_insert_all on public.online_users
  for insert with check (true);
drop policy if exists online_users_update_all on public.online_users;
create policy online_users_update_all on public.online_users
  for update using (true) with check (true);

-- call_events / call_transcripts: readable and writeable to store webhooks from app server
drop policy if exists call_events_select_all on public.call_events;
create policy call_events_select_all on public.call_events
  for select using (true);
drop policy if exists call_events_insert_all on public.call_events;
create policy call_events_insert_all on public.call_events
  for insert with check (true);

drop policy if exists call_transcripts_select_all on public.call_transcripts;
create policy call_transcripts_select_all on public.call_transcripts
  for select using (true);
drop policy if exists call_transcripts_insert_all on public.call_transcripts;
create policy call_transcripts_insert_all on public.call_transcripts
  for insert with check (true);
