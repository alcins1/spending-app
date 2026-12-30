delete from expenses;

alter table expenses
  add column user_id uuid not null default auth.uid()
  references auth.users (id) on delete cascade;

create index expenses_user_day on expenses (user_id, spent_on);

grant select, insert, update, delete on expenses to authenticated;

create policy "read my expenses" on expenses
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "add my expenses" on expenses
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "change my expenses" on expenses
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "delete my expenses" on expenses
  for delete to authenticated using ((select auth.uid()) = user_id);
