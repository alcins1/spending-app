create extension if not exists vector with schema extensions;

create table notes (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  content text not null check (char_length(content) between 1 and 1000),
  embedding extensions.vector(768) not null,
  created_at timestamptz not null default now()
);

create index notes_user on notes (user_id);
alter table notes enable row level security;
grant select, insert, delete on notes to authenticated;

create policy "my notes" on notes
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create function match_notes(p_embedding extensions.vector(768), p_count int default 4)
returns table (id bigint, content text)
language sql stable security invoker
set search_path = public, extensions
as $$
  select n.id, n.content
  from notes n
  where n.user_id = (select auth.uid())
  order by n.embedding <=> p_embedding
  limit least(p_count, 10);
$$;

revoke execute on function match_notes from public, anon;
grant execute on function match_notes to authenticated;
