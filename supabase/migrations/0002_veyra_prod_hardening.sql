-- VEYRA Waitlist & Founding Membership Card — Production Hardening Migration
-- Builds on 0001_veyra_init.sql (apply sequentially in Supabase SQL Editor or via `supabase db push`).
-- Zero breaking changes; locks down RLS self-update fields and aligns schema with VeyraRepository.

-- 1. Align admin_log with AdminLogRecord.note & add referral code tracking
alter table public.admin_log
  add column if not exists note text not null default '';

alter table public.members
  add column if not exists referred_by_code text;

-- 2. Fast lookup index for latest OTP challenge per member (resend cooldown + verify)
create index if not exists otp_challenges_member_created_idx
  on public.otp_challenges (member_id, created_at desc);

create index if not exists members_role_status_idx
  on public.members (role, status);

-- 3. Prevent authenticated members from mutating privileged columns via PostgREST update
--    (e.g., status, member_no, role, age_group, parental_consent_status, verified_at, auth_user_id)
drop policy if exists members_self_update on public.members;

create or replace function public.guard_member_self_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Service-role and verified AAL2 admins may update all columns
  if coalesce(auth.jwt() ->> 'role', '') = 'service_role' or public.is_veyra_admin() then
    return new;
  end if;

  if new.id <> old.id
    or new.auth_user_id is distinct from old.auth_user_id
    or new.member_no is distinct from old.member_no
    or new.email <> old.email
    or new.role <> old.role
    or new.age_group <> old.age_group
    or new.parental_consent_status <> old.parental_consent_status
    or new.status <> old.status
    or new.created_at <> old.created_at
    or new.verified_at is distinct from old.verified_at then
    raise exception 'Protected member fields cannot be modified directly.';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_guard_member_self_update on public.members;
create trigger trg_guard_member_self_update
  before update on public.members
  for each row
  execute function public.guard_member_self_update();

create policy members_self_update on public.members
  for update using (auth.uid() = auth_user_id)
  with check (auth.uid() = auth_user_id);

-- 4. Deny all direct anon/authenticated access to otp_challenges & events (server-only via service_role)
drop policy if exists otp_challenges_deny_all on public.otp_challenges;
create policy otp_challenges_deny_all on public.otp_challenges
  for all using (false)
  with check (false);

drop policy if exists events_admin_read on public.events;
create policy events_admin_read on public.events
  for select using (public.is_veyra_admin());

-- 5. Return is_under_18_redacted from public QR verification RPC
drop function if exists public.verify_card_by_token(text);

create function public.verify_card_by_token(p_token text)
returns table (
  display_name text,
  role text,
  member_no text,
  status text,
  disclaimer text,
  is_under_18_redacted boolean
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
    'This card confirms waitlist membership, not verified professional credentials.' as disclaimer,
    (m.age_group = 'under_18') as is_under_18_redacted
  from public.cards c
  join public.members m on m.id = c.member_id
  where c.qr_token = p_token
    and m.status <> 'deleted'
  limit 1;
$$;

grant execute on function public.verify_card_by_token(text) to anon, authenticated;
