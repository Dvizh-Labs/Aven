begin;
do $$
declare a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid();
begin
insert into auth.users(id) values(a),(b);
insert into public.aven_beta values(a,'Pulse');
set local role authenticated;
perform set_config('request.jwt.claim.sub',a::text,true);
insert into public.aven_profiles(display_name) values('Test');
insert into public.aven_feedback(product,message) values('Web','Test');
insert into public.aven_vault values(a,'Presets','[]'),(a,'Glide','{"app":"Glide","schema":1}'),(a,'Pulse','{"app":"Pulse","schema":1}');
if (select count(*) from public.aven_vault)<>3 or (select count(*) from public.aven_beta)<>1 then raise exception 'own data'; end if;
perform set_config('request.jwt.claim.sub',b::text,true);
if exists(select from public.aven_vault) or exists(select from public.aven_profiles) or exists(select from public.aven_feedback) or exists(select from public.aven_beta) then raise exception 'isolation';end if;
update public.aven_profiles set display_name='wrong' where owner=a;
if found then raise exception 'update';end if;
delete from public.aven_vault where owner=a;
if found then raise exception 'delete';end if;
begin insert into public.aven_vault values(a,'Presets','[]');raise exception 'insert';exception when insufficient_privilege then null;end;
begin insert into public.aven_beta values(b,'Pulse');raise exception 'beta';exception when insufficient_privilege then null;end;
set local role anon;
begin perform 1 from public.aven_vault;raise exception 'anon';exception when insufficient_privilege then null;end;
end $$;
rollback;
