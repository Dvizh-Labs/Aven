create table public.aven_profiles (
 owner uuid primary key default auth.uid() references auth.users(id) on delete cascade,
 display_name text not null check(char_length(trim(display_name)) between 1 and 40)
);
create table public.aven_feedback (
 owner uuid default auth.uid() references auth.users(id) on delete cascade,
 id uuid default gen_random_uuid(),
 product text not null check(product in ('Pulse','Glide','Web')),
 message text not null check(char_length(trim(message)) between 1 and 2000),
 created_at timestamptz not null default now(),
 primary key(owner,id)
);
create table public.aven_beta (
 owner uuid references auth.users(id) on delete cascade,
 product text check(product in ('Pulse','Glide','Web')),
 primary key(owner,product)
);
alter table public.aven_profiles enable row level security;
alter table public.aven_feedback enable row level security;
alter table public.aven_beta enable row level security;
revoke all on public.aven_profiles,public.aven_feedback,public.aven_beta from public,anon,authenticated;
grant select,insert,update,delete on public.aven_profiles to authenticated;
grant select,delete,insert(product,message) on public.aven_feedback to authenticated;
grant select on public.aven_beta to authenticated;
create policy own_profile on public.aven_profiles for all to authenticated using ((select auth.uid())=owner) with check ((select auth.uid())=owner);
create policy own_feedback on public.aven_feedback for all to authenticated using ((select auth.uid())=owner) with check ((select auth.uid())=owner);
create policy own_beta on public.aven_beta for select to authenticated using ((select auth.uid())=owner);

