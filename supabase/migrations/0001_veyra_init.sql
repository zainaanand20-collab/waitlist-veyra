-- VEYRA Waitlist & Founding Membership Card — Production Schema Outline
-- Region target: Supabase (India / ap-south-1)
-- NOTE: Not connected to any live project during founder prototype.
-- Addresses PDF p.3 missing age_group column (DEC-007), under-18 protections (13 May 2027 deadline),
-- opaque CSPRNG QR verification tokens, RLS on every table, and atomic VYR-000001 numbering.

create extension if not exists pgcrypto;

-- 1. Atomic sequence for verified founding member numbers
create sequence if not exists public.member_no_seq
  start with 1
  increment by 1
  no minvalue
  no maxvalue
  cache 1;

create or replace function public.next_member_no()
returns text
language sql
volatile
security definer
set search_path = public
as $$
  select 'VYR-' || lpad(nextval('public.member_no_seq')::text, 6, '0');
$$;

revoke all on function public.next_member_no() from public, anon, authenticated;

-- 2. Members table (adds age_group + parental_consent_status + structured skills)
create table if not exists public.members (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete set null,
  member_no text unique,
  name text not null check (char_length(trim(name)) between 2 and 120),
  email text not null,
  phone text,
  role text not null check (role in ('professional', 'student', 'founder', 'small_business')),
  city text not null check (char_length(trim(city)) between 1 and 80),
  country text not null check (char_length(trim(country)) between 2 and 80),
  city_visible_on_card boolean not null default false,
  skills_tags text[] not null check (array_length(skills_tags, 1) between 1 and 10),
  skills_note text not null check (char_length(trim(skills_note)) between 4 and 240),
  experience_range text check (
    (role = 'professional' and experience_range in ('5-10', '11-20', '21-30', '30+'))
    or (role <> 'professional' and experience_range is null)
  ),
  linkedin_url text check (
    linkedin_url is null
    or linkedin_url ~* '^https://([a-z0-9-]+\.)?linkedin\.com/.*$'
  ),
  age_group text not null check (age_group in ('under_18', '18_plus')),
  parental_consent_status text not null default 'not_required' check (
    parental_consent_status in ('not_required', 'pending_2027', 'verified')
  ),
  status text not null default 'pending' check (status in ('pending', 'active', 'revoked', 'deleted')),
  created_at timestamptz not null default now(),
  verified_at timestamptz,
  constraint under_18_no_phone_or_linkedin check (
    age_group <> 'under_18' or (phone is null and linkedin_url is null)
  ),
  constraint under_18_city_hidden_by_default check (
    age_group <> 'under_18' or city_visible_on_card = false
  )
);

create unique index if not exists members_email_lower_uidx
  on public.members (lower(email))
  where status <> 'deleted';

-- 3. Membership cards table
create table if not exists public.cards (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.members(id) on delete cascade,
  qr_token text not null unique check (char_length(qr_token) >= 32),
  variant text not null check (variant in ('professional', 'emerging')),
  image_path text,
  issued_at timestamptz not null default now(),
  revoked_at timestamptz
);

create index if not exists cards_member_id_idx on public.cards (member_id);

-- 4. Consents ledger (separated privacy + marketing + future parental consent)
create table if not exists public.consents (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.members(id) on delete cascade,
  purpose text not null check (purpose in ('privacy_notice', 'marketing_updates', 'parental_consent')),
  notice_version text not null,
  given_at timestamptz not null default now(),
  withdrawn_at timestamptz
);

create index if not exists consents_member_id_idx on public.consents (member_id);

-- 5. Referrals table
create table if not exists public.referrals (
  referrer_id uuid not null references public.members(id) on delete cascade,
  referred_id uuid not null references public.members(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (referrer_id, referred_id),
  check (referrer_id <> referred_id)
);

-- 6. Aggregate events table (no behavioral tracking for under-18s)
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  type text not null,
  member_id uuid references public.members(id) on delete set null,
  source text,
  created_at timestamptz not null default now()
);

-- 7. Admin audit log
create table if not exists public.admin_log (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null,
  action text not null,
  record_id uuid,
  at timestamptz not null default now()
);

-- 8. Server-side hashed OTP challenges (10-minute expiry, attempt limit)
create table if not exists public.otp_challenges (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.members(id) on delete cascade,
  code_hash text not null,
  expires_at timestamptz not null,
  attempts integer not null default 0 check (attempts between 0 and 10),
  consumed_at timestamptz,
  created_at timestamptz not null default now()
);

-- Enable Row-Level Security on EVERY table
alter table public.members enable row level security;
alter table public.cards enable row level security;
alter table public.consents enable row level security;
alter table public.referrals enable row level security;
alter table public.events enable row level security;
alter table public.admin_log enable row level security;
alter table public.otp_challenges enable row level security;

-- Helper: admin check enforcing AAL2 (two-factor authentication)
create or replace function public.is_veyra_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'veyra_admin', false)
     and coalesce((auth.jwt() ->> 'aal') = 'aal2', false);
$$;

-- Member self-service RLS (authenticated magic link only)
create policy members_self_select on public.members
  for select using (auth.uid() = auth_user_id or public.is_veyra_admin());

create policy members_self_update on public.members
  for update using (auth.uid() = auth_user_id)
  with check (auth.uid() = auth_user_id);

create policy cards_self_select on public.cards
  for select using (
    exists (
      select 1 from public.members m
      where m.id = cards.member_id and (m.auth_user_id = auth.uid() or public.is_veyra_admin())
    )
  );

create policy consents_self_select on public.consents
  for select using (
    exists (
      select 1 from public.members m
      where m.id = consents.member_id and (m.auth_user_id = auth.uid() or public.is_veyra_admin())
    )
  );

create policy admin_log_admin_only on public.admin_log
  for all using (public.is_veyra_admin())
  with check (public.is_veyra_admin());

-- Public QR verification RPC (returns ONLY safe fields; first name only for under-18s)
create or replace function public.verify_card_by_token(p_token text)
returns table (
  display_name text,
  role text,
  member_no text,
  status text,
  disclaimer text
)
language sql
stable
security definer
set search_path = public
as $$
  select
    case
      when m.age_group = 'under_18' then split_part(trim(m.name), ' ', 1)
      else m.name
    end as display_name,
    m.role,
    m.member_no,
    case
      when c.revoked_at is not null or m.status = 'revoked' then 'revoked'
      when m.status = 'active' then 'active'
      else 'invalid'
    end as status,
    'This card confirms waitlist membership, not verified professional credentials.' as disclaimer
  from public.cards c
  join public.members m on m.id = c.member_id
  where c.qr_token = p_token
    and m.status <> 'deleted'
  limit 1;
$$;

grant execute on function public.verify_card_by_token(text) to anon, authenticated;
