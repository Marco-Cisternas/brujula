begin;
create table public.invitaciones (
 id uuid primary key default gen_random_uuid(),
 huella bytea unique not null,
 activa boolean not null default true,
 vence timestamptz not null default now()+interval '90 days',
 prueba boolean not null default false
);
alter table public.invitaciones enable row level security;
revoke all on public.invitaciones from public, anon, authenticated;
alter table public.expediciones add column invitacion uuid references public.invitaciones;
revoke insert(ruta,maniobra,comentario) on public.expediciones from authenticated;
create function public.enviar_bitacora(p_clave text,p_id uuid,p_ruta smallint[],p_plan text,p_nota text)
returns boolean language plpgsql security definer set search_path='' as $$
declare inv public.invitaciones%rowtype;
begin
 if auth.uid() is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then return false; end if;
 select * into inv from public.invitaciones where activa and vence>now() and huella=sha256(convert_to(p_clave,'UTF8')) for update;
 if not found or p_id is null or p_nota is null or length(p_nota)>500 or cardinality(p_ruta)<>3 or (select count(distinct x) from unnest(p_ruta) x where x between 0 and 4)<>3 then return false; end if;
 if not exists(select from (values ('Señal de radio',1,4),('Paso seguro',2,3),('Balizas flotantes',0,1),('Bote de apoyo',0,2),('Ruta antigua',3,4)) as m(nombre,a,b) where nombre=p_plan and a=any(p_ruta) and b=any(p_ruta)) then return false; end if;
 if exists(select from public.expediciones where id=p_id and invitacion=inv.id) then return true; end if;
 if (select count(*) from public.expediciones where invitacion=inv.id and fecha>now()-interval '1 hour')>=30 then return false; end if;
 begin
  insert into public.expediciones(id,jugador,ruta,maniobra,comentario,invitacion) values(p_id,auth.uid(),p_ruta,p_plan,p_nota,inv.id);
  if inv.prueba then raise exception sqlstate 'P9001'; end if;
 exception when sqlstate 'P9001' then return true;
 end;
 return true;
end $$;
revoke all on function public.enviar_bitacora(text,uuid,smallint[],text,text) from public,anon;
grant execute on function public.enviar_bitacora(text,uuid,smallint[],text,text) to authenticated;
commit;
