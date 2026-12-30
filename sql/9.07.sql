create table ai_calls (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  task text not null,
  ok boolean not null default false,
  tokens int not null default 0,
  cost_dollars numeric(12, 8) not null default 0,
  created_at timestamptz not null default now()
);

create index ai_calls_user_time on ai_calls (user_id, created_at);
alter table ai_calls enable row level security;
grant select, insert, update on ai_calls to service_role;
