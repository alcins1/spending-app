create table homework (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 100),
  due_on date not null,
  created_at timestamptz not null default now()
);

create index homework_user on homework (user_id);
alter table homework enable row level security;
grant select, insert, update, delete on homework to authenticated;

create policy "my homework" on homework
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
