create table ai_minutes (
  user_id uuid not null references auth.users (id) on delete cascade,
  minute timestamptz not null,
  used int not null,
  primary key (user_id, minute)
);

alter table ai_minutes enable row level security;
grant select, insert, update on ai_minutes to service_role;

create function take_ai_turn(p_user uuid, p_limit int)
returns boolean
language plpgsql
set search_path = public
as $$
begin
  insert into ai_minutes (user_id, minute, used)
  values (p_user, date_trunc('minute', now()), 1)
  on conflict (user_id, minute)
  do update set used = ai_minutes.used + 1
  where ai_minutes.used < p_limit;
  return found;
end;
$$;

create function ai_today(p_user uuid)
returns table (my_calls bigint, all_dollars numeric)
language sql stable
set search_path = public
as $$
  select count(*) filter (where user_id = p_user), coalesce(sum(cost_dollars), 0)
  from ai_calls
  where created_at > now() - interval '1 day';
$$;

create index ai_calls_time on ai_calls (created_at);

revoke execute on function take_ai_turn, ai_today from public, anon, authenticated;
grant execute on function take_ai_turn, ai_today to service_role;
