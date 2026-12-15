-- Run once in Supabase: SQL Editor, New query, paste, Run.
-- Reward ideas made from someone's answers now wait for their partner to read, edit and approve them.
-- Rewards that already exist stay visible.
alter table public.admin_rewards add column if not exists approved boolean not null default true;
