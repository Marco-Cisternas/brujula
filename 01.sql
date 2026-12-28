begin;
create table public.expediciones (
 id uuid primary key default gen_random_uuid(),
 jugador uuid not null default auth.uid() references auth.users on delete cascade,
 ruta smallint[] not null check(cardinality(ruta)=3 and ruta <@ array[0,1,2,3,4]::smallint[]),
 maniobra varchar(60) not null,
 comentario varchar(500) not null default '',
 fecha timestamptz not null default now()
);
alter table public.expediciones enable row level security;
revoke all on public.expediciones from public, anon, authenticated;
grant insert (ruta,maniobra,comentario) on public.expediciones to authenticated;
create policy entrega on public.expediciones for insert to authenticated
 with check (jugador=(select auth.uid()) and (select auth.jwt())->'app_metadata'->>'brujula'='piloto');
-- Solo el propietario consulta entregas mediante el panel de Supabase.
commit;
