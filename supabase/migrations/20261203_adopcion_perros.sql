-- Adopción real: folio, RPCs, reserva de perros y bucket de imágenes.

create or replace function public.generate_adoption_folio()
returns text
language sql
volatile
as $$
  select 'HC-' || upper(substring(replace(gen_random_uuid()::text, '-', '') from 1 for 8));
$$;

alter table public.solicitudes_adopcion
  add column if not exists folio text;

update public.solicitudes_adopcion
set folio = public.generate_adoption_folio()
where folio is null;

alter table public.solicitudes_adopcion
  alter column folio set default public.generate_adoption_folio();

alter table public.solicitudes_adopcion
  alter column folio set not null;

create unique index if not exists solicitudes_folio_unique_idx
  on public.solicitudes_adopcion (folio);

create unique index if not exists solicitudes_una_aprobada_por_perro_idx
  on public.solicitudes_adopcion (perro_id)
  where estado = 'aprobada' and perro_id is not null;

create or replace function public.crear_solicitud_adopcion(
  p_nombre text,
  p_apellido text,
  p_correo text,
  p_telefono text,
  p_ocupacion text,
  p_estado_civil text,
  p_salario_estimado text,
  p_espacio text,
  p_hijos text,
  p_perro_id uuid
)
returns table (
  folio text,
  perro_nombre text,
  albergue_nombre text,
  estado text
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_folio text;
  v_perro_nombre text;
  v_albergue_nombre text;
begin
  if p_perro_id is null then
    raise exception 'Selecciona un perro disponible para adopción.'
      using errcode = '22023';
  end if;

  select p.nombre, a.nombre
    into v_perro_nombre, v_albergue_nombre
  from public.perros p
  join public.albergues a on a.id = p.albergue_id
  where p.id = p_perro_id
    and p.estado = 'disponible'
    and a.estado_registro = 'aprobado';

  if not found then
    raise exception 'El perro ya no está disponible para adopción.'
      using errcode = 'P0001';
  end if;

  insert into public.solicitudes_adopcion as solicitud (
    nombre,
    apellido,
    correo,
    telefono,
    ocupacion,
    estado_civil,
    salario_estimado,
    espacio,
    hijos,
    perro_id
  )
  values (
    trim(p_nombre),
    trim(p_apellido),
    lower(trim(p_correo)),
    trim(p_telefono),
    trim(p_ocupacion),
    p_estado_civil,
    trim(p_salario_estimado),
    p_espacio,
    p_hijos,
    p_perro_id
  )
  returning solicitud.folio into v_folio;

  return query
    select v_folio, v_perro_nombre, v_albergue_nombre, 'pendiente'::text;
end;
$$;

create or replace function public.consultar_solicitud(
  p_correo text,
  p_folio text
)
returns table (
  folio text,
  estado text,
  perro_nombre text,
  albergue_nombre text,
  created_at timestamptz,
  updated_at timestamptz
)
language sql
security definer
set search_path = public
stable
as $$
  select
    s.folio,
    s.estado,
    p.nombre as perro_nombre,
    a.nombre as albergue_nombre,
    s.created_at,
    s.updated_at
  from public.solicitudes_adopcion s
  left join public.perros p on p.id = s.perro_id
  left join public.albergues a on a.id = p.albergue_id
  where lower(trim(s.correo)) = lower(trim(p_correo))
    and upper(trim(s.folio)) = upper(trim(p_folio))
  limit 1;
$$;

create or replace function public.reservar_perro_al_aprobar()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.perro_id is null then
    return new;
  end if;

  if new.estado = 'aprobada' and old.estado is distinct from 'aprobada' then
    update public.perros
    set estado = 'en_proceso'
    where id = new.perro_id
      and estado = 'disponible';
  elsif old.estado = 'aprobada' and new.estado <> 'aprobada' then
    update public.perros
    set estado = 'disponible'
    where id = old.perro_id
      and estado = 'en_proceso'
      and not exists (
        select 1
        from public.solicitudes_adopcion s
        where s.perro_id = old.perro_id
          and s.estado = 'aprobada'
          and s.id <> new.id
      );
  end if;

  return new;
end;
$$;

drop trigger if exists solicitudes_reservar_perro on public.solicitudes_adopcion;
create trigger solicitudes_reservar_perro
after update of estado on public.solicitudes_adopcion
for each row execute function public.reservar_perro_al_aprobar();

create or replace view public.solicitudes_adopcion_detalle as
select
  s.folio,
  s.nombre || ' ' || s.apellido as solicitante,
  s.correo,
  s.telefono,
  s.ocupacion,
  s.estado as estado_solicitud,
  p.nombre as perro,
  a.nombre as albergue,
  s.created_at,
  s.updated_at
from public.solicitudes_adopcion s
left join public.perros p on p.id = s.perro_id
left join public.albergues a on a.id = p.albergue_id;

drop policy if exists "perros_lectura_publica" on public.perros;
create policy "perros_lectura_publica"
on public.perros
for select
to anon, authenticated
using (
  estado = 'disponible'
  and albergue_id is not null
  and exists (
    select 1
    from public.albergues a
    where a.id = perros.albergue_id
      and a.estado_registro = 'aprobado'
  )
);

drop policy if exists "solicitudes_insercion_publica" on public.solicitudes_adopcion;
revoke insert on public.solicitudes_adopcion from anon, authenticated;

revoke all on function public.generate_adoption_folio() from public;
revoke all on function public.reservar_perro_al_aprobar() from public;
revoke all on function public.crear_solicitud_adopcion(
  text, text, text, text, text, text, text, text, text, uuid
) from public;
grant execute on function public.crear_solicitud_adopcion(
  text, text, text, text, text, text, text, text, text, uuid
) to anon, authenticated;

revoke all on function public.consultar_solicitud(text, text) from public;
grant execute on function public.consultar_solicitud(text, text)
  to anon, authenticated;

revoke all on public.solicitudes_adopcion_detalle from anon, authenticated;

insert into storage.buckets (id, name, public)
values ('perros', 'perros', true)
on conflict (id) do update set public = true;

drop policy if exists "perros_imagenes_lectura_publica" on storage.objects;
create policy "perros_imagenes_lectura_publica"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'perros');
