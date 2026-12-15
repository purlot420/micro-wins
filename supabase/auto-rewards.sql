-- Run once in Supabase (after two-players.sql): SQL Editor, New query, paste, Run.
-- Lets the app add reward ideas made from a person's own answers, and lets the partner hide ones that feel off.
alter table public.admin_rewards add column if not exists source text not null default 'manual';
alter table public.admin_rewards add column if not exists idea_key text;
alter table public.admin_rewards add column if not exists removed boolean not null default false;
alter table public.admin_rewards drop constraint if exists admin_rewards_idea_unique;
alter table public.admin_rewards add constraint admin_rewards_idea_unique unique (for_who, idea_key);

drop policy if exists "auto rewards insert" on public.admin_rewards;
create policy "auto rewards insert" on public.admin_rewards for insert to authenticated
  with check (source = 'auto' and for_who = public.my_who() and added_by = public.my_who());

drop policy if exists "partner update rewards" on public.admin_rewards;
create policy "partner update rewards" on public.admin_rewards for update to authenticated
  using (for_who <> public.my_who()) with check (for_who <> public.my_who());
