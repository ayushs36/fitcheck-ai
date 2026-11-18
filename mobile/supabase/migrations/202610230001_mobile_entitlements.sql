-- Recovered from deployed Supabase migration history on 2026-11-16.
-- Statements are original; semicolon separators reconstructed. NOT applied by this audit.

begin;

create table if not exists public.mobile_entitlements (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plus_active boolean not null default false,
  source_event_id text not null,
  source_event_at timestamptz not null,
  updated_at timestamptz not null default now()
);

alter table public.mobile_entitlements enable row level security;

create policy "mobile_entitlements_select_own" on public.mobile_entitlements
  for select to authenticated
  using ((select auth.uid()) = user_id);

create or replace function public.record_mobile_plus_entitlement(
  target_user_id uuid,
  next_active boolean,
  next_event_id text,
  next_event_at timestamptz
) returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.mobile_entitlements (user_id, plus_active, source_event_id, source_event_at)
  values (target_user_id, next_active, next_event_id, next_event_at)
  on conflict (user_id) do update set
    plus_active = excluded.plus_active,
    source_event_id = excluded.source_event_id,
    source_event_at = excluded.source_event_at,
    updated_at = now()
  where excluded.source_event_at >= mobile_entitlements.source_event_at;
end;
$$;

revoke all on function public.record_mobile_plus_entitlement(uuid, boolean, text, timestamptz) from public;

grant execute on function public.record_mobile_plus_entitlement(uuid, boolean, text, timestamptz) to service_role;

commit;
