begin;
create table public.asedio (
 id uuid primary key,
 fecha timestamptz not null default now(),
 invitacion uuid not null references public.invitaciones,
 desenlace text not null,
 dias smallint not null,
 turnos jsonb not null,
 comentario varchar(500) not null
);
alter table public.asedio enable row level security;
revoke all on public.asedio from public,anon,authenticated;
create function public.enviar_asedio(p_clave text,p_id uuid,p_turnos jsonb,p_final text,p_nota text)
returns boolean language plpgsql security definer set search_path='' as $$
declare inv public.invitaciones%rowtype; t jsonb; n int:=0;
begin
 if auth.uid() is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then return false; end if;
 select * into inv from public.invitaciones where activa and vence>now() and huella=sha256(convert_to(p_clave,'UTF8')) for update;
 if not found or p_id is null or length(p_nota)>500 or jsonb_array_length(p_turnos) not between 1 and 6 or length(p_turnos::text)>12000 then return false; end if;
 if p_final not in ('Pacto de Aurelianum','Brecha en la muralla','Sin provisiones','El ejército se dispersa','Llegaron los refuerzos') then return false; end if;
 for t in select value from jsonb_array_elements(p_turnos) loop
  n:=n+1;
  if (t->>'dia')::int is distinct from n or jsonb_array_length(t->'tropas') is distinct from 3 or jsonb_array_length(t->'ordenes') is distinct from 2 or jsonb_array_length(t->'ordenVisible') is distinct from 6 or not ((t->'ordenVisible') @> (t->'ordenes')) then return false; end if;
 end loop;
 if exists(select from public.asedio where id=p_id and invitacion=inv.id) then return true; end if;
 if (select count(*) from public.asedio where invitacion=inv.id and fecha>now()-interval '1 hour')>=30 then return false; end if;
 begin
  insert into public.asedio(id,invitacion,desenlace,dias,turnos,comentario) values(p_id,inv.id,p_final,n,p_turnos,p_nota);
  if inv.prueba then raise exception sqlstate 'P9001'; end if;
 exception when sqlstate 'P9001' then return true;
 end;
 return true;
end $$;
revoke all on function public.enviar_asedio(text,uuid,jsonb,text,text) from public,anon;
grant execute on function public.enviar_asedio(text,uuid,jsonb,text,text) to authenticated;
commit;
