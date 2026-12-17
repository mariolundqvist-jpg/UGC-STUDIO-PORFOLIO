create table if not exists leads (
  id bigserial primary key,
  role text not null check (role in ('brand', 'creator')),
  name text not null,
  email text not null,
  company text not null,
  market text not null,
  message text not null default '',
  plan text,
  billing text,
  created_at timestamptz not null default now()
);

create index if not exists leads_created_at_idx on leads (created_at desc);
create index if not exists leads_email_idx on leads (email);

create table if not exists creator_profiles (
  owner_sub text primary key,
  display_name text not null default '',
  bio text not null default '',
  email text not null default '',
  tiktok text not null default '',
  instagram text not null default '',
  youtube text not null default '',
  website text not null default '',
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists creator_videos (
  id bigserial primary key,
  owner_sub text not null,
  title text not null,
  description text not null default '',
  external_url text not null default '',
  content_type text,
  file_bytes bytea,
  created_at timestamptz not null default now()
);

create index if not exists creator_videos_owner_idx on creator_videos (owner_sub, created_at desc);
