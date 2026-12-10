-- Run once in Supabase: SQL Editor, New query, paste, Run. Lets the admin page wipe Lovisa's data.
create table if not exists app_control (
  id int primary key check (id = 1),
  reset_at timestamptz
);
insert into app_control (id) values (1) on conflict do nothing;
alter table app_control enable row level security;
create policy "all read control" on app_control for select to authenticated using (true);
create policy "admin write control" on app_control for all using (is_admin()) with check (is_admin());
grant select, insert, update on public.app_control to authenticated;

create policy "admin delete state" on player_state for delete using (is_admin());
grant delete on public.player_state to authenticated;
