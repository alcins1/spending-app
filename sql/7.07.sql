create table categories (
  name text primary key,
  label text not null
);

insert into categories (name, label) values
  ('food', 'Food and drinks'),
  ('travel', 'Travel and taxis'),
  ('bills', 'Bills'),
  ('other', 'Everything else');

alter table categories enable row level security;
grant select on categories to service_role;

alter table expenses
  add constraint expenses_category_fkey foreign key (category) references categories (name);
