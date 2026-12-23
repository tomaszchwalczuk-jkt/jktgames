-- Account-scoped progress for Imperium glutków. The portal mediates access;
-- no credentials are passed into the sandboxed game.
create table public.jkt_slime_saves (
  game_id uuid not null references public.jkt_items(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  state jsonb not null check (jsonb_typeof(state) = 'object' and pg_column_size(state) <= 500000),
  updated_at timestamptz not null default now(),
  primary key (game_id,user_id),
  constraint jkt_slime_game_only check (game_id = 'efde5e90-2b3c-4da7-a664-d69347b29fd5'::uuid)
);
alter table public.jkt_slime_saves enable row level security;
revoke all on public.jkt_slime_saves from public, anon, authenticated;
grant select, insert, update on public.jkt_slime_saves to authenticated;
create policy "Slime players read own save" on public.jkt_slime_saves
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Slime players insert own save" on public.jkt_slime_saves
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Slime players update own save" on public.jkt_slime_saves
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
