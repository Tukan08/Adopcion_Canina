create extension if not exists pgcrypto;

create table if not exists public.albergues (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  nombre text not null,
  direccion text not null,
  municipio text not null,
  estado text not null,
  ciudad text not null,
  lat numeric(9, 6),
  lng numeric(9, 6),
  distancia_km numeric(6, 1) not null default 0 check (distancia_km >= 0),
  horario text not null,
  calificacion numeric(2, 1) check (calificacion between 0 and 5),
  costo text not null check (costo in ('sin_cuota', 'cuota_simbolica')),
  telefono text,
  correo text,
  descripcion text,
  responsable text,
  estado_registro text not null default 'pendiente' check (estado_registro in ('pendiente', 'aprobado', 'rechazado')),
  fuente_url text,
  direccion_aproximada boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint albergues_coordenadas_check check ((lat is null and lng is null) or (lat is not null and lng is not null)),
  constraint albergues_lat_check check (lat is null or lat between -90 and 90),
  constraint albergues_lng_check check (lng is null or lng between -180 and 180)
);

create table if not exists public.perros (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  nombre text not null,
  edad text not null,
  tamano text not null check (tamano in ('pequeno', 'mediano', 'grande')),
  descripcion text not null,
  rasgos text[] not null default '{}',
  imagen_url text,
  estado text not null default 'disponible' check (estado in ('disponible', 'en_proceso', 'adoptado')),
  albergue_id uuid references public.albergues(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.tips_cuidados (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  titulo text not null,
  categoria text not null,
  descripcion text not null,
  detalle text not null,
  icono text not null,
  categorias text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.solicitudes_adopcion (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  apellido text not null,
  correo text not null,
  telefono text not null,
  ocupacion text not null,
  estado_civil text not null check (estado_civil in ('soltero', 'casado', 'union_libre', 'otro')),
  salario_estimado text not null,
  espacio text not null check (espacio in ('casa_patio', 'departamento', 'sin_espacio')),
  hijos text not null check (hijos in ('si', 'no')),
  perro_id uuid references public.perros(id) on delete set null,
  estado text not null default 'pendiente' check (estado in ('pendiente', 'revisando', 'aprobada', 'rechazada')),
  notas text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.rescatistas (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  apellido text not null,
  correo text not null,
  telefono text not null,
  albergue_id uuid not null references public.albergues(id) on delete restrict,
  mensaje text,
  estado text not null default 'pendiente' check (estado in ('pendiente', 'aprobado', 'rechazado')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.albergues
  add column if not exists lat numeric(9, 6),
  add column if not exists lng numeric(9, 6),
  add column if not exists correo text,
  add column if not exists descripcion text,
  add column if not exists responsable text,
  add column if not exists estado_registro text not null default 'pendiente',
  add column if not exists fuente_url text,
  add column if not exists direccion_aproximada boolean not null default false;

alter table public.albergues
  alter column calificacion drop not null,
  alter column calificacion drop default;

alter table public.albergues drop constraint if exists albergues_estado_registro_check;
alter table public.albergues
  add constraint albergues_estado_registro_check
  check (estado_registro in ('pendiente', 'aprobado', 'rechazado'));

alter table public.albergues drop constraint if exists albergues_coordenadas_check;
alter table public.albergues
  add constraint albergues_coordenadas_check
  check ((lat is null and lng is null) or (lat is not null and lng is not null));

alter table public.albergues drop constraint if exists albergues_lat_check;
alter table public.albergues
  add constraint albergues_lat_check
  check (lat is null or lat between -90 and 90);

alter table public.albergues drop constraint if exists albergues_lng_check;
alter table public.albergues
  add constraint albergues_lng_check
  check (lng is null or lng between -180 and 180);

create index if not exists albergues_estado_registro_idx on public.albergues (estado_registro);
create index if not exists albergues_ubicacion_idx on public.albergues (lat, lng);
create index if not exists perros_estado_idx on public.perros (estado);
create index if not exists perros_albergue_idx on public.perros (albergue_id);
create index if not exists rescatistas_albergue_idx on public.rescatistas (albergue_id);
create index if not exists rescatistas_estado_idx on public.rescatistas (estado);
create index if not exists solicitudes_estado_idx on public.solicitudes_adopcion (estado);
create index if not exists solicitudes_created_at_idx on public.solicitudes_adopcion (created_at desc);
create index if not exists tips_categorias_idx on public.tips_cuidados using gin (categorias);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists albergues_set_updated_at on public.albergues;
create trigger albergues_set_updated_at
before update on public.albergues
for each row execute function public.set_updated_at();

drop trigger if exists perros_set_updated_at on public.perros;
create trigger perros_set_updated_at
before update on public.perros
for each row execute function public.set_updated_at();

drop trigger if exists tips_set_updated_at on public.tips_cuidados;
create trigger tips_set_updated_at
before update on public.tips_cuidados
for each row execute function public.set_updated_at();

drop trigger if exists solicitudes_set_updated_at on public.solicitudes_adopcion;
create trigger solicitudes_set_updated_at
before update on public.solicitudes_adopcion
for each row execute function public.set_updated_at();

drop trigger if exists rescatistas_set_updated_at on public.rescatistas;
create trigger rescatistas_set_updated_at
before update on public.rescatistas
for each row execute function public.set_updated_at();

alter table public.albergues enable row level security;
alter table public.perros enable row level security;
alter table public.tips_cuidados enable row level security;
alter table public.solicitudes_adopcion enable row level security;
alter table public.rescatistas enable row level security;

drop policy if exists "albergues_lectura_publica" on public.albergues;
create policy "albergues_lectura_publica"
on public.albergues
for select
to anon, authenticated
using (estado_registro = 'aprobado');

drop policy if exists "albergues_insercion_publica" on public.albergues;
create policy "albergues_insercion_publica"
on public.albergues
for insert
to anon, authenticated
with check (estado_registro = 'pendiente');

drop policy if exists "perros_lectura_publica" on public.perros;
create policy "perros_lectura_publica"
on public.perros
for select
to anon, authenticated
using (true);

drop policy if exists "tips_lectura_publica" on public.tips_cuidados;
create policy "tips_lectura_publica"
on public.tips_cuidados
for select
to anon, authenticated
using (true);

drop policy if exists "solicitudes_insercion_publica" on public.solicitudes_adopcion;
create policy "solicitudes_insercion_publica"
on public.solicitudes_adopcion
for insert
to anon, authenticated
with check (estado = 'pendiente');

drop policy if exists "rescatistas_insercion_publica" on public.rescatistas;
create policy "rescatistas_insercion_publica"
on public.rescatistas
for insert
to anon, authenticated
with check (
  estado = 'pendiente'
  and exists (
    select 1
    from public.albergues
    where albergues.id = rescatistas.albergue_id
      and albergues.estado_registro = 'aprobado'
  )
);

grant usage on schema public to anon, authenticated;
grant select on public.albergues to anon, authenticated;
grant insert on public.albergues to anon, authenticated;
grant select on public.perros to anon, authenticated;
grant select on public.tips_cuidados to anon, authenticated;
grant insert on public.solicitudes_adopcion to anon, authenticated;
grant insert on public.rescatistas to anon, authenticated;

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


-- Administración y panel de gestión.


create table if not exists public.administradores (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  correo text,
  rol text not null default 'admin' check (rol in ('admin', 'superadmin')),
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists administradores_correo_unique_idx
  on public.administradores (lower(correo))
  where correo is not null;

drop trigger if exists administradores_set_updated_at on public.administradores;
create trigger administradores_set_updated_at
before update on public.administradores
for each row execute function public.set_updated_at();

insert into public.administradores (nombre, correo, rol)
select
  candidato.nombre,
  candidato.correo,
  candidato.rol
from (
  values
    ('Zaid Benitez', 'zaidenriqueb@gmail.com', 'superadmin'),
    ('Alexandro Mata', 'mataalexandro75@gmail.com', 'admin'),
    ('Lucia Romero', 'monsejromero@gmail.com', 'admin'),
    ('Rodrigo Palma', 'judahebreo@gmail.com', 'admin'),
    ('Oscar Rocha', 'oscarrochasanchez2@gmail.com', 'admin')
) as candidato(nombre, correo, rol)
where not exists (
  select 1
  from public.administradores existente
  where existente.nombre = candidato.nombre
);

alter table public.administradores enable row level security;

create or replace function public.es_administrador()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    auth.uid() is not null
    and exists (
      select 1
      from public.administradores a
      where a.activo
        and a.correo is not null
        and lower(a.correo) = lower(coalesce(auth.jwt() ->> 'email', ''))
    );
$$;

revoke all on function public.es_administrador() from public;
grant execute on function public.es_administrador() to authenticated;

drop policy if exists "administradores_lectura_admin" on public.administradores;
create policy "administradores_lectura_admin"
on public.administradores
for select
to authenticated
using (public.es_administrador());

drop policy if exists "perros_admin_select" on public.perros;
create policy "perros_admin_select"
on public.perros
for select
to authenticated
using (public.es_administrador());

drop policy if exists "perros_admin_insert" on public.perros;
create policy "perros_admin_insert"
on public.perros
for insert
to authenticated
with check (public.es_administrador());

drop policy if exists "perros_admin_update" on public.perros;
create policy "perros_admin_update"
on public.perros
for update
to authenticated
using (public.es_administrador())
with check (public.es_administrador());

drop policy if exists "solicitudes_admin_select" on public.solicitudes_adopcion;
create policy "solicitudes_admin_select"
on public.solicitudes_adopcion
for select
to authenticated
using (public.es_administrador());

drop policy if exists "solicitudes_admin_update" on public.solicitudes_adopcion;
create policy "solicitudes_admin_update"
on public.solicitudes_adopcion
for update
to authenticated
using (public.es_administrador())
with check (public.es_administrador());

drop policy if exists "rescatistas_admin_select" on public.rescatistas;
create policy "rescatistas_admin_select"
on public.rescatistas
for select
to authenticated
using (public.es_administrador());

drop policy if exists "rescatistas_admin_update" on public.rescatistas;
create policy "rescatistas_admin_update"
on public.rescatistas
for update
to authenticated
using (public.es_administrador())
with check (public.es_administrador());

drop policy if exists "albergues_admin_select" on public.albergues;
create policy "albergues_admin_select"
on public.albergues
for select
to authenticated
using (public.es_administrador());

drop policy if exists "albergues_admin_update" on public.albergues;
create policy "albergues_admin_update"
on public.albergues
for update
to authenticated
using (public.es_administrador())
with check (public.es_administrador());

grant select on public.administradores to authenticated;
grant select, insert, update on public.perros to authenticated;
grant select, update on public.solicitudes_adopcion to authenticated;
grant select, update on public.rescatistas to authenticated;
grant select, update on public.albergues to authenticated;

drop policy if exists "perros_imagenes_admin_insert" on storage.objects;
create policy "perros_imagenes_admin_insert"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'perros'
  and public.es_administrador()
);

drop policy if exists "perros_imagenes_admin_update" on storage.objects;
create policy "perros_imagenes_admin_update"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'perros'
  and public.es_administrador()
)
with check (
  bucket_id = 'perros'
  and public.es_administrador()
);

drop policy if exists "perros_imagenes_admin_delete" on storage.objects;
create policy "perros_imagenes_admin_delete"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'perros'
  and public.es_administrador()
);

alter table public.solicitudes_adopcion
  drop constraint if exists solicitudes_adopcion_estado_check;
alter table public.solicitudes_adopcion
  add constraint solicitudes_adopcion_estado_check
  check (
    estado in (
      'pendiente',
      'revisando',
      'aprobada',
      'rechazada',
      'cancelada',
      'completada'
    )
  );

drop index if exists public.solicitudes_una_aprobada_por_perro_idx;
create unique index solicitudes_una_aprobada_por_perro_idx
  on public.solicitudes_adopcion (perro_id)
  where estado in ('aprobada', 'completada') and perro_id is not null;

create or replace function public.reservar_perro_al_aprobar()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_estado_perro text;
begin
  if new.estado in ('aprobada', 'completada') and new.perro_id is null then
    raise exception 'Asigna un perrito antes de aprobar o completar la solicitud.'
      using errcode = 'P0001';
  end if;

  if new.perro_id is null then
    return new;
  end if;

  if new.estado = 'aprobada' and old.estado is distinct from 'aprobada' then
    select estado
      into v_estado_perro
    from public.perros
    where id = new.perro_id
    for update;

    if v_estado_perro = 'adoptado' then
      raise exception 'El perro ya fue marcado como adoptado.'
        using errcode = 'P0001';
    end if;

    update public.perros
    set estado = 'en_proceso'
    where id = new.perro_id
      and estado = 'disponible';
  elsif new.estado = 'completada' and old.estado is distinct from 'completada' then
    update public.perros
    set estado = 'adoptado'
    where id = new.perro_id;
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
  elsif old.estado = 'completada' and new.estado <> 'completada' then
    update public.perros
    set estado = 'disponible'
    where id = old.perro_id
      and estado = 'adoptado'
      and not exists (
        select 1
        from public.solicitudes_adopcion s
        where s.perro_id = old.perro_id
          and s.estado = 'completada'
          and s.id <> new.id
      );
  end if;

  return new;
end;
$$;

create or replace function public.admin_asignar_perro(
  p_solicitud_id uuid,
  p_perro_id uuid
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_solicitud public.solicitudes_adopcion%rowtype;
  v_estado_perro text;
begin
  if not public.es_administrador() then
    raise exception 'No autorizado.'
      using errcode = '42501';
  end if;

  select *
    into v_solicitud
  from public.solicitudes_adopcion
  where id = p_solicitud_id
  for update;

  if not found then
    raise exception 'La solicitud no existe.'
      using errcode = 'P0001';
  end if;

  select estado
    into v_estado_perro
  from public.perros
  where id = p_perro_id
  for update;

  if v_estado_perro is null then
    raise exception 'El perro no existe.'
      using errcode = 'P0001';
  end if;

  if v_estado_perro <> 'disponible' then
    raise exception 'El perro ya no está disponible.'
      using errcode = 'P0001';
  end if;

  update public.solicitudes_adopcion
  set perro_id = p_perro_id
  where id = p_solicitud_id;

  if v_solicitud.estado = 'aprobada' then
    update public.perros
    set estado = 'en_proceso'
    where id = p_perro_id;
  elsif v_solicitud.estado = 'completada' then
    update public.perros
    set estado = 'adoptado'
    where id = p_perro_id;
  end if;
end;
$$;

revoke all on function public.admin_asignar_perro(uuid, uuid) from public;
grant execute on function public.admin_asignar_perro(uuid, uuid) to authenticated;
