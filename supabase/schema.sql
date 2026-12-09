-- ==========================================================================
-- Contacto — Supabase
-- Ejecuta este archivo en el SQL Editor de tu proyecto.
-- --------------------------------------------------------------------------
-- Permite INSERT anónimo (el formulario público) y bloquea cualquier lectura,
-- edición o borrado. La anon key puede vivir en el cliente sin riesgo: RLS es
-- la que decide qué puede hacer.
-- ==========================================================================

create extension if not exists pgcrypto;

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  message text not null,
  source text not null default 'portfolio',
  user_agent text
);

comment on table public.contact_messages is
  'Mensajes del formulario de contacto del portafolio.';

alter table public.contact_messages enable row level security;

-- Sin políticas de SELECT, UPDATE o DELETE: nadie puede leer ni modificar
-- mensajes desde el cliente, ni siquiera con la anon key.
drop policy if exists "public can submit contact messages" on public.contact_messages;

create policy "public can submit contact messages"
on public.contact_messages
for insert
to anon, authenticated
with check (
  char_length(name) between 2 and 80
  and char_length(email) between 3 and 160
  and email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
  and char_length(message) between 10 and 2000
  and source = 'portfolio'
);

revoke all on public.contact_messages from anon, authenticated;
grant insert on public.contact_messages to anon, authenticated;

-- ==========================================================================
-- Verificación rápida (opcional)
-- --------------------------------------------------------------------------
-- select tablename, rowsecurity from pg_tables
-- where schemaname = 'public' and tablename = 'contact_messages';
--
-- select polname, cmd, roles from pg_policies
-- where tablename = 'contact_messages';
-- ==========================================================================
