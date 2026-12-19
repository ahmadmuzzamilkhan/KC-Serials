-- K&C Serials v9 migration
-- Adds public drama view counts and a narrowly scoped RPC.

alter table public.dramas
  add column if not exists views bigint not null default 0;

create or replace function public.increment_drama_views(drama_id_input uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.dramas
  set views = views + 1
  where id = drama_id_input
    and is_published = true;
$$;

revoke all on function public.increment_drama_views(uuid) from public;
grant execute on function public.increment_drama_views(uuid) to anon, authenticated;