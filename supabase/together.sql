-- Run once in Supabase (after the other two): SQL Editor, New query, paste, Run.
-- Shared rewards: each of you puts in half of the price. When both halves are in, it is unlocked.
create table if not exists public.shared_pledges (
  id uuid primary key default gen_random_uuid(),
  shared_id text not null,
  who text not null check (who in ('lovisa', 'birk')),
  amount int not null check (amount > 0),
  done boolean not null default false,
  created_at timestamptz not null default now(),
  unique (shared_id, who)
);
alter table public.shared_pledges enable row level security;
drop policy if exists "read pledges" on public.shared_pledges;
drop policy if exists "add own pledge" on public.shared_pledges;
drop policy if exists "update own pledge" on public.shared_pledges;
drop policy if exists "remove pledges" on public.shared_pledges;
create policy "read pledges" on public.shared_pledges for select to authenticated using (true);
create policy "add own pledge" on public.shared_pledges for insert to authenticated with check (who = public.my_who());
create policy "update own pledge" on public.shared_pledges for update to authenticated using (who = public.my_who()) with check (who = public.my_who());
create policy "remove pledges" on public.shared_pledges for delete to authenticated using (true);
grant select, insert, update, delete on public.shared_pledges to authenticated;
