begin;
create table public.convoy (
 id uuid primary key,
 fecha timestamptz not null default now(),
 invitacion uuid not null references public.invitaciones,
 decisiones text[] not null,
 orden jsonb not null,
 desenlace text not null,
 luz int not null,
 grano int not null,
 carros int not null,
 comentario varchar(500) not null
);
alter table public.convoy enable row level security;
revoke all on public.convoy from public,anon,authenticated;
create function public.enviar_convoy(p_clave text,p_id uuid,p_decisiones text[],p_orden jsonb,p_final text,p_luz int,p_grano int,p_carros int,p_nota text)
returns boolean language plpgsql security definer set search_path='' as $$
declare inv public.invitaciones%rowtype;
begin
 if auth.uid() is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then return false; end if;
 select * into inv from public.invitaciones where activa and vence>now() and huella=sha256(convert_to(p_clave,'UTF8')) for update;
 if not found or p_id is null or length(p_nota)>500 or cardinality(p_decisiones)<>5 or jsonb_array_length(p_orden)<>5 or length(p_orden::text)>2500 then return false; end if;
 for i in 1..5 loop
  if jsonb_array_length(p_orden->(i-1))<>3 or not ((p_orden->(i-1)) ? p_decisiones[i]) or length(p_decisiones[i])>80 then return false; end if;
 end loop;
 if p_luz not between -6 and 5 or p_grano not between 0 and 10 or p_carros not in (5,6) or p_final<>(case when p_luz<0 then 'Después del ocaso' when p_carros<6 then 'Carga rescatada' when p_grano<2 then 'La última ración' else 'Convoy intacto' end) then return false; end if;
 if exists(select from public.convoy where id=p_id and invitacion=inv.id) then return true; end if;
 if (select count(*) from public.convoy where invitacion=inv.id and fecha>now()-interval '1 hour')>=30 then return false; end if;
 begin
  insert into public.convoy(id,invitacion,decisiones,orden,desenlace,luz,grano,carros,comentario) values(p_id,inv.id,p_decisiones,p_orden,p_final,p_luz,p_grano,p_carros,p_nota);
  if inv.prueba then raise exception sqlstate 'P9001'; end if;
 exception when sqlstate 'P9001' then return true;
 end;
 return true;
end $$;
revoke all on function public.enviar_convoy(text,uuid,text[],jsonb,text,int,int,int,text) from public,anon;
grant execute on function public.enviar_convoy(text,uuid,text[],jsonb,text,int,int,int,text) to authenticated;
commit;
