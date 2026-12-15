-- Run once in Supabase: SQL Editor, New query, paste, Run.
-- Turns the app into a two-player app: Birk and Lovisa both play, each sees the other's daily points
-- and redeemed rewards (never their answers), and each adds rewards for the other.

-- Who is asking: Birk (signed in with his email) or Lovisa.
create or replace function public.my_who() returns text
language sql stable as $$ select case when public.is_admin() then 'birk' else 'lovisa' end $$;

-- Your full data is private to you. (Birk can no longer read her answers.)
alter table public.player_state add column if not exists who text;
drop policy if exists "own or admin read" on public.player_state;
drop policy if exists "own read" on public.player_state;
create policy "own read" on public.player_state for select using (user_id = auth.uid());

-- The small public summary each person shares: points per day, streak, redeemed rewards.
create table if not exists public.player_summary (
  who text primary key check (who in ('lovisa', 'birk')),
  summary jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.player_summary enable row level security;
drop policy if exists "all read summary" on public.player_summary;
drop policy if exists "own summary insert" on public.player_summary;
drop policy if exists "own summary update" on public.player_summary;
drop policy if exists "admin delete summary" on public.player_summary;
create policy "all read summary" on public.player_summary for select to authenticated using (true);
create policy "own summary insert" on public.player_summary for insert to authenticated with check (who = public.my_who());
create policy "own summary update" on public.player_summary for update to authenticated using (who = public.my_who()) with check (who = public.my_who());
create policy "admin delete summary" on public.player_summary for delete to authenticated using (public.is_admin());
grant select, insert, update, delete on public.player_summary to authenticated;

-- Rewards: each row is a reward added by one person for the other.
alter table public.admin_rewards add column if not exists for_who text not null default 'lovisa';
alter table public.admin_rewards add column if not exists added_by text not null default 'birk';
drop policy if exists "admin write rewards" on public.admin_rewards;
drop policy if exists "partner add rewards" on public.admin_rewards;
drop policy if exists "partner remove rewards" on public.admin_rewards;
create policy "partner add rewards" on public.admin_rewards for insert to authenticated
  with check (added_by = public.my_who() and for_who <> public.my_who());
create policy "partner remove rewards" on public.admin_rewards for delete to authenticated
  using (for_who <> public.my_who());
-- ("all read rewards" stays: both people can read the reward lists.)
