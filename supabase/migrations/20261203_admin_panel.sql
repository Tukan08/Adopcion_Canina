-- Panel de administración: cuentas, RLS, estados de adopción y storage.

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
