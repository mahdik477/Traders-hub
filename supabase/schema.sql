-- TolaTrade account tables. Run this once in the Supabase SQL editor
-- (Dashboard → SQL Editor → New query → paste → Run). Safe to re-run.
--
-- Principles:
--   * We store the minimum: a user id, an email address, and the things a
--     person saves or ticks on the site. No names, no photos, no payment
--     details. Passwords (optional) are held hashed by Supabase Auth itself,
--     never in these tables.
--   * Every table has row-level security switched on, with one policy:
--     a signed-in person can read and write ONLY rows where user_id is
--     their own id (subscriptions is read-only: only the server writes it).
--     Nobody can read anyone else's rows, including through
--     the public (publishable/anon) key shipped to the browser.
--   * A person can delete everything about themselves with one call
--     (delete_my_account), which satisfies "right to be forgotten"
--     requests without an admin.

-- ---------------------------------------------------------------------------
-- profiles: one row per signed-up person
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  user_id          uuid primary key references auth.users (id) on delete cascade,
  email            text,
  -- Set when the person ticks "I'm 18 or over" on first sign-in.
  age_confirmed_at timestamptz,
  created_at       timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- saved_items: the Save button on listing cards and pages
--   kind is one of: firm, course, broker, tool, signal, community, strategy
-- ---------------------------------------------------------------------------
create table if not exists public.saved_items (
  user_id    uuid not null references auth.users (id) on delete cascade,
  kind       text not null check (kind in ('firm','course','broker','tool','signal','community','strategy','coin')),
  item_id    text not null check (char_length(item_id) between 1 and 120),
  saved_at   timestamptz not null default now(),
  primary key (user_id, kind, item_id)
);

-- ---------------------------------------------------------------------------
-- saved_comparisons: a compare-page link the person chose to keep
--   kind is one of: firms, courses, brokers; query is the ?... part
-- ---------------------------------------------------------------------------
create table if not exists public.saved_comparisons (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  kind       text not null check (kind in ('firms','courses','brokers')),
  query      text not null check (char_length(query) between 1 and 2000),
  title      text check (char_length(title) <= 200),
  created_at timestamptz not null default now(),
  unique (user_id, kind, query)
);

-- ---------------------------------------------------------------------------
-- recently_viewed: the last listings the person opened (capped in app code)
-- ---------------------------------------------------------------------------
create table if not exists public.recently_viewed (
  user_id    uuid not null references auth.users (id) on delete cascade,
  kind       text not null check (kind in ('firm','course','broker','tool','signal','community','strategy','coin','learn')),
  item_id    text not null check (char_length(item_id) between 1 and 120),
  viewed_at  timestamptz not null default now(),
  primary key (user_id, kind, item_id)
);

-- ---------------------------------------------------------------------------
-- learning_progress: Learn topics and strategy quizzes marked as done
-- ---------------------------------------------------------------------------
create table if not exists public.learning_progress (
  user_id      uuid not null references auth.users (id) on delete cascade,
  kind         text not null check (kind in ('learn','quiz','guide')),
  item_id      text not null check (char_length(item_id) between 1 and 120),
  completed_at timestamptz not null default now(),
  primary key (user_id, kind, item_id)
);

-- ---------------------------------------------------------------------------
-- alert_preferences: the unticked "email me about price/promo changes" box
--   per prop firm. Only a preference — no emails are sent by anything yet.
-- ---------------------------------------------------------------------------
create table if not exists public.alert_preferences (
  user_id    uuid not null references auth.users (id) on delete cascade,
  firm_id    text not null check (char_length(firm_id) between 1 and 120),
  opted_in   boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, firm_id)
);

-- ---------------------------------------------------------------------------
-- my_stack: "What I'm using" — firms, brokers, courses and tools a person
--   ticks themselves on a listing page. Self-reported, shown only to them
--   in My Hub. kind is one of: firm, broker, course, tool. No free text.
--   (Added 2026-11-12; supabase/migrations/2026-11-12-my-stack.sql.)
-- ---------------------------------------------------------------------------
create table if not exists public.my_stack (
  user_id  uuid not null references auth.users (id) on delete cascade,
  kind     text not null check (kind in ('firm','broker','course','tool')),
  item_id  text not null check (char_length(item_id) between 1 and 120),
  since    timestamptz not null default now(),
  primary key (user_id, kind, item_id)
);

-- Existing databases keep the old kind check until these two lines run.
-- Safe to re-run: drop the check, then add it back with meme communities included.
alter table public.saved_items drop constraint if exists saved_items_kind_check;
alter table public.saved_items add constraint saved_items_kind_check
  check (kind in ('firm','course','broker','tool','signal','community','strategy','coin'));

alter table public.recently_viewed drop constraint if exists recently_viewed_kind_check;
alter table public.recently_viewed add constraint recently_viewed_kind_check
  check (kind in ('firm','course','broker','tool','signal','community','strategy','coin','learn'));

alter table public.learning_progress drop constraint if exists learning_progress_kind_check;
alter table public.learning_progress add constraint learning_progress_kind_check
  check (kind in ('learn','quiz','guide'));

-- ---------------------------------------------------------------------------
-- Row-level security: own rows only, on every table
-- ---------------------------------------------------------------------------
alter table public.profiles          enable row level security;
alter table public.saved_items       enable row level security;
alter table public.saved_comparisons enable row level security;
alter table public.recently_viewed   enable row level security;
alter table public.learning_progress enable row level security;
alter table public.alert_preferences enable row level security;
alter table public.my_stack          enable row level security;

drop policy if exists "own rows" on public.profiles;
create policy "own rows" on public.profiles
  for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own rows" on public.saved_items;
create policy "own rows" on public.saved_items
  for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own rows" on public.saved_comparisons;
create policy "own rows" on public.saved_comparisons
  for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own rows" on public.recently_viewed;
create policy "own rows" on public.recently_viewed
  for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own rows" on public.learning_progress;
create policy "own rows" on public.learning_progress
  for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own rows" on public.alert_preferences;
create policy "own rows" on public.alert_preferences
  for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own rows" on public.my_stack;
create policy "own rows" on public.my_stack
  for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- subscriptions: whether someone is on Pro, copied from Stripe. No card
--   details, ever. People can READ their own row and nothing else: only the
--   site's server (secret key) can write, otherwise anyone could make
--   themselves Pro. One row per person for test mode and one for real
--   payments. (Added 2026-12-27; supabase/migrations/2026-12-27-subscriptions.sql.)
-- ---------------------------------------------------------------------------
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

-- Nothing for anonymous visitors: the anon role gets no policies, so every
-- query without a signed-in session returns zero rows.

-- ---------------------------------------------------------------------------
-- Self-service account deletion ("right to be forgotten").
-- Deleting the auth.users row cascades through every table above.
-- security definer lets the function touch auth.users; it only ever deletes
-- the caller's own row.
-- ---------------------------------------------------------------------------
create or replace function public.delete_my_account()
returns void
language sql
security definer
set search_path = public
as $$
  delete from auth.users where id = auth.uid();
$$;

revoke all on function public.delete_my_account() from public;
grant execute on function public.delete_my_account() to authenticated;
