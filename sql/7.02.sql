create table expenses (
  id bigint generated always as identity primary key,
  title text not null check (char_length(title) between 1 and 60),
  amount int not null check (amount between 1 and 10000000),
  category text not null default 'other',
  spent_on date not null default (now() at time zone 'America/New_York')::date,
  created_at timestamptz not null default now()
);

alter table expenses enable row level security;
grant select, insert, update, delete on expenses to service_role;
