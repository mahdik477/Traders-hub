-- TolaTrade: Pro subscriptions. Run once in Supabase → SQL Editor.
-- Safe to re-run. Adds one table; changes nothing that exists.
--
-- Whether someone is on Pro, copied from Stripe. No card details, ever.
-- People can READ their own row and nothing else: only the site's server
-- (secret key) can write, otherwise anyone could make themselves Pro.
-- One row per person for test mode and one for real payments.

create table if not exists public.subscriptions (
  user_id            uuid not null references auth.users (id) on delete cascade,
  livemode           boolean not null,
  stripe_customer_id text not null unique,
  status             text not null,
  current_period_end timestamptz,
  cancel_at          timestamptz,
  updated_at         timestamptz not null default now(),
  primary key (user_id, livemode)
);

alter table public.subscriptions enable row level security;

revoke all on public.subscriptions from anon, authenticated;
grant select on public.subscriptions to authenticated;
grant select, insert, update, delete on public.subscriptions to service_role;
-- The payment page checks the 18+ confirmation before selling anything.
grant select on public.profiles to service_role;

drop policy if exists "read own row" on public.subscriptions;
create policy "read own row" on public.subscriptions
  for select to authenticated
  using (auth.uid() = user_id);

-- Saves what Stripe said. p_read_at is when Stripe was ASKED: if two updates
-- overlap, the answer to the later question wins, so an old "active" can never
-- overwrite a newer "canceled".
create or replace function public.save_subscription(
  p_user_id uuid, p_livemode boolean, p_customer text, p_status text,
  p_period_end timestamptz, p_cancel_at timestamptz, p_read_at timestamptz
) returns void
language sql
set search_path = public
as $$
  insert into public.subscriptions as s
    (user_id, livemode, stripe_customer_id, status, current_period_end, cancel_at, updated_at)
  values (p_user_id, p_livemode, p_customer, p_status, p_period_end, p_cancel_at, p_read_at)
  on conflict (user_id, livemode) do update set
    stripe_customer_id = excluded.stripe_customer_id,
    status             = excluded.status,
    current_period_end = excluded.current_period_end,
    cancel_at          = excluded.cancel_at,
    updated_at         = excluded.updated_at
  where s.updated_at <= excluded.updated_at;
$$;

revoke all on function public.save_subscription(uuid, boolean, text, text, timestamptz, timestamptz, timestamptz)
  from public, anon, authenticated;
grant execute on function public.save_subscription(uuid, boolean, text, text, timestamptz, timestamptz, timestamptz)
  to service_role;
