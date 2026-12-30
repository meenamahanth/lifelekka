-- One versioned snapshot per signed-in user for the pilot.
create table public.diaries (
  owner uuid primary key references auth.users(id) on delete cascade,
  revision uuid not null default gen_random_uuid(),
  body jsonb not null check (
    jsonb_typeof(body) = 'object'
    and body ?& array['accounts','entries','budgets','trips','demo']
    and jsonb_typeof(body->'accounts') = 'array'
    and jsonb_typeof(body->'entries') = 'array'
    and jsonb_typeof(body->'budgets') = 'object'
    and jsonb_typeof(body->'trips') = 'array'
    and body->'demo' = 'false'::jsonb
    and octet_length(body::text) <= 4000000
  )
);
alter table public.diaries enable row level security;
revoke all on public.diaries from public, anon, authenticated;
grant select, insert, update(body, revision) on public.diaries to authenticated;
create policy read_diary on public.diaries for select to authenticated
  using ((select auth.uid()) = owner);
create policy create_diary on public.diaries for insert to authenticated
  with check ((select auth.uid()) = owner);
create policy edit_diary on public.diaries for update to authenticated
  using ((select auth.uid()) = owner) with check ((select auth.uid()) = owner);
