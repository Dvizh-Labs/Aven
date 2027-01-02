-- Existing rows remain current. Old clients keep their original upsert API.
alter table public.aven_vault
 add column revision bigint not null default 1,
 add column saved_at timestamptz,
 add column history jsonb not null default '[]'::jsonb;
create function public.aven_rotate_versions() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
 new.saved_at := clock_timestamp();
 new.history := '[]'::jsonb;
 new.revision := 1;
 if tg_op='UPDATE' then
  if new.app<>old.app or new.owner<>old.owner then raise exception 'immutable key'; end if;
  if new.payload=old.payload then return old; end if;
  new.revision := old.revision+1;
  new.history := jsonb_build_array(jsonb_build_object('payload',old.payload,'saved_at',old.saved_at,'revision',old.revision));
  if old.history->0 is not null then new.history:=new.history||jsonb_build_array(old.history->0); end if;
  if old.history->1 is not null then new.history:=new.history||jsonb_build_array(old.history->1); end if;
 end if;
 return new;
end $$;
revoke all on function public.aven_rotate_versions() from public, anon, authenticated;
create trigger aven_rotate_versions before insert or update on public.aven_vault
 for each row execute function public.aven_rotate_versions();
notify pgrst, 'reload schema';
