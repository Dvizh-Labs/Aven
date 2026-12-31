begin;
create table if not exists public.aven_vault (
 owner uuid not null references auth.users(id) on delete cascade,
 app text not null check (app in ('Glide','Pulse','Presets')),
 payload jsonb not null check (octet_length(payload::text)<=1200000),
 primary key (owner,app),
 check (case when app='Presets' then jsonb_typeof(payload)='array'
   else jsonb_typeof(payload)='object' and payload @> jsonb_build_object('app',app,'schema',1) end)
);
alter table public.aven_vault enable row level security;
revoke all on public.aven_vault from public, anon, authenticated;
grant select,insert,update,delete on public.aven_vault to authenticated;
drop policy if exists own_vault on public.aven_vault;
create policy own_vault on public.aven_vault for all to authenticated
 using ((select auth.uid())=owner) with check ((select auth.uid())=owner);
commit;
