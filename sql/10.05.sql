create function my_spending(p_from date, p_to date, p_category text default null)
returns table (total bigint, how_many bigint)
language sql stable security invoker
set search_path = public
as $$
  select coalesce(sum(amount), 0), count(*)
  from expenses
  where user_id = (select auth.uid())
    and spent_on between p_from and p_to
    and (p_category is null or category = p_category);
$$;

revoke execute on function my_spending from public, anon;
grant execute on function my_spending to authenticated;
