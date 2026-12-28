begin;
create schema if not exists brujula_privada;
revoke all on schema brujula_privada from public, anon, authenticated;
create function brujula_privada.admitir() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.is_anonymous is not true or not exists(
   select from public.invitaciones where activa and vence>now()
   and encode(sha256(huella),'hex')=new.raw_user_meta_data->>'acceso'
 ) then raise exception 'Se requiere una invitación activa'; end if;
 new.raw_user_meta_data:=new.raw_user_meta_data-'acceso';
 return new;
end $$;
revoke all on function brujula_privada.admitir() from public,anon,authenticated;
create trigger brujula_acceso before insert on auth.users for each row execute function brujula_privada.admitir();
commit;
