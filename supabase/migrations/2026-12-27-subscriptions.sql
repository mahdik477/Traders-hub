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
