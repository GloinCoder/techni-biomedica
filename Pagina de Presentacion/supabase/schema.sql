-- =============================================================================
-- Techni Biomédica — Schema + RLS (idempotente)
-- Ejecutar en el SQL Editor de Supabase.
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- Helpers
-- -----------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- profiles (antes de is_admin: las funciones SQL validan relaciones al crear)
-- -----------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text unique,
  email text not null,
  full_name text not null default '',
  organization text,
  segment text check (
    segment in (
      'Clinica_Sanatorio',
      'Centro_Imagenes',
      'Odontologia',
      'Veterinaria',
      'Hospital_Publico',
      'Profesional_Independiente'
    )
  ),
  phone text,
  role text not null default 'client' check (role in ('client', 'admin')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint profiles_username_lowercase check (
    username is null or username = lower(username)
  )
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated, anon, service_role;

create index if not exists profiles_username_idx on public.profiles (username);
create index if not exists profiles_email_idx on public.profiles (email);
create index if not exists profiles_role_idx on public.profiles (role);

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

-- Auto-crear perfil en signup. role SIEMPRE = 'client' (nunca desde metadata).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  meta_full_name text;
  meta_organization text;
  meta_segment text;
  meta_phone text;
  meta_username text;
begin
  meta_full_name := nullif(trim(coalesce(new.raw_user_meta_data->>'full_name', '')), '');
  meta_organization := nullif(trim(coalesce(new.raw_user_meta_data->>'organization', '')), '');
  meta_segment := nullif(trim(coalesce(new.raw_user_meta_data->>'segment', '')), '');
  meta_phone := nullif(trim(coalesce(new.raw_user_meta_data->>'phone', '')), '');
  meta_username := nullif(lower(trim(coalesce(new.raw_user_meta_data->>'username', ''))), '');

  insert into public.profiles (
    id,
    email,
    full_name,
    organization,
    segment,
    phone,
    username,
    role
  )
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(meta_full_name, ''),
    meta_organization,
    case
      when meta_segment in (
        'Clinica_Sanatorio',
        'Centro_Imagenes',
        'Odontologia',
        'Veterinaria',
        'Hospital_Publico',
        'Profesional_Independiente'
      ) then meta_segment
      else null
    end,
    meta_phone,
    meta_username,
    'client'
  )
  on conflict (id) do update
  set
    email = excluded.email,
    full_name = case
      when excluded.full_name <> '' then excluded.full_name
      else public.profiles.full_name
    end,
    organization = coalesce(excluded.organization, public.profiles.organization),
    segment = coalesce(excluded.segment, public.profiles.segment),
    phone = coalesce(excluded.phone, public.profiles.phone),
    username = coalesce(excluded.username, public.profiles.username),
    updated_at = timezone('utc', now());
    -- role intencionalmente NO se actualiza desde el signup

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Anti-escalada: nadie (excepto service_role) puede cambiar `role`.
create or replace function public.prevent_profile_role_escalation()
returns trigger
language plpgsql
as $$
begin
  if new.role is distinct from old.role then
    if auth.role() is distinct from 'service_role' then
      raise exception 'No está permitido modificar el rol del perfil.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_prevent_role_escalation on public.profiles;
create trigger profiles_prevent_role_escalation
before update on public.profiles
for each row execute function public.prevent_profile_role_escalation();

alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin"
on public.profiles
for select
to authenticated
using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_update_own_non_role" on public.profiles;
create policy "profiles_update_own_non_role"
on public.profiles
for update
to authenticated
using (id = auth.uid() or public.is_admin())
with check (id = auth.uid() or public.is_admin());

-- -----------------------------------------------------------------------------
-- rate_limits (solo service_role vía RPC security definer)
-- -----------------------------------------------------------------------------

create table if not exists public.rate_limits (
  key text primary key,
  window_started_at timestamptz not null,
  request_count integer not null default 0,
  updated_at timestamptz not null default timezone('utc', now())
);

alter table public.rate_limits enable row level security;
-- Sin políticas: acceso solo con service_role (bypassa RLS) o funciones security definer.

create or replace function public.check_rate_limit(
  p_key text,
  p_max_requests integer,
  p_window_seconds integer
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_now timestamptz := timezone('utc', now());
  v_row public.rate_limits%rowtype;
  v_allowed boolean;
  v_remaining integer;
  v_retry_after integer := 0;
  v_window_end timestamptz;
begin
  if p_key is null or length(trim(p_key)) = 0 then
    raise exception 'p_key es obligatorio';
  end if;

  if p_max_requests is null or p_max_requests < 1 then
    raise exception 'p_max_requests inválido';
  end if;

  if p_window_seconds is null or p_window_seconds < 1 then
    raise exception 'p_window_seconds inválido';
  end if;

  insert into public.rate_limits as rl (key, window_started_at, request_count, updated_at)
  values (p_key, v_now, 1, v_now)
  on conflict (key) do update
  set
    window_started_at = case
      when rl.window_started_at <= v_now - make_interval(secs => p_window_seconds)
        then v_now
      else rl.window_started_at
    end,
    request_count = case
      when rl.window_started_at <= v_now - make_interval(secs => p_window_seconds)
        then 1
      else rl.request_count + 1
    end,
    updated_at = v_now
  returning * into v_row;

  v_window_end := v_row.window_started_at + make_interval(secs => p_window_seconds);
  v_allowed := v_row.request_count <= p_max_requests;
  v_remaining := greatest(p_max_requests - v_row.request_count, 0);

  if not v_allowed then
    v_retry_after := greatest(ceil(extract(epoch from (v_window_end - v_now)))::integer, 1);
  end if;

  return jsonb_build_object(
    'allowed', v_allowed,
    'remaining', v_remaining,
    'retry_after_seconds', v_retry_after
  );
end;
$$;

revoke all on function public.check_rate_limit(text, integer, integer) from public;
revoke all on function public.check_rate_limit(text, integer, integer) from anon, authenticated;
grant execute on function public.check_rate_limit(text, integer, integer) to service_role;

-- -----------------------------------------------------------------------------
-- equipment (catálogo público)
-- -----------------------------------------------------------------------------

create table if not exists public.equipment (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  brand text not null check (brand in ('GBA', 'Tridiagnos', 'Otro')),
  specialty text,
  modality text,
  short_description text,
  highlights jsonb not null default '[]'::jsonb,
  technical_specs jsonb not null default '{}'::jsonb,
  room_requirements jsonb not null default '{}'::jsonb,
  preinstall_doc_url text,
  brochure_url text,
  image_urls text[] not null default '{}',
  is_featured boolean not null default false,
  is_published boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists equipment_set_updated_at on public.equipment;
create trigger equipment_set_updated_at
before update on public.equipment
for each row execute function public.set_updated_at();

alter table public.equipment enable row level security;

drop policy if exists "equipment_public_read_published" on public.equipment;
create policy "equipment_public_read_published"
on public.equipment
for select
to anon, authenticated
using (is_published = true or public.is_admin());

drop policy if exists "equipment_admin_write" on public.equipment;
create policy "equipment_admin_write"
on public.equipment
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- equipment_pricing (EXCLUSIVO admin)
-- -----------------------------------------------------------------------------

create table if not exists public.equipment_pricing (
  equipment_id uuid primary key references public.equipment (id) on delete cascade,
  list_price_usd numeric(12, 2),
  cost_price_usd numeric(12, 2),
  commission_percent numeric(5, 2),
  default_financing_notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists equipment_pricing_set_updated_at on public.equipment_pricing;
create trigger equipment_pricing_set_updated_at
before update on public.equipment_pricing
for each row execute function public.set_updated_at();

alter table public.equipment_pricing enable row level security;

drop policy if exists "equipment_pricing_admin_only" on public.equipment_pricing;
create policy "equipment_pricing_admin_only"
on public.equipment_pricing
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- CRM: accounts, opportunities, site_surveys (EXCLUSIVO admin)
-- -----------------------------------------------------------------------------

create table if not exists public.accounts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  segment text,
  organization text,
  city text,
  contact_name text,
  contact_email text,
  contact_phone text,
  notes text,
  owner_admin_id uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists accounts_set_updated_at on public.accounts;
create trigger accounts_set_updated_at
before update on public.accounts
for each row execute function public.set_updated_at();

alter table public.accounts enable row level security;

drop policy if exists "accounts_admin_only" on public.accounts;
create policy "accounts_admin_only"
on public.accounts
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create table if not exists public.opportunities (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.accounts (id) on delete cascade,
  title text not null,
  stage text not null default 'prospecto',
  estimated_value_usd numeric(12, 2),
  notes text,
  next_followup_date date,
  owner_admin_id uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists opportunities_set_updated_at on public.opportunities;
create trigger opportunities_set_updated_at
before update on public.opportunities
for each row execute function public.set_updated_at();

alter table public.opportunities enable row level security;

drop policy if exists "opportunities_admin_only" on public.opportunities;
create policy "opportunities_admin_only"
on public.opportunities
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create table if not exists public.site_surveys (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.accounts (id) on delete cascade,
  opportunity_id uuid references public.opportunities (id) on delete set null,
  survey_data jsonb not null default '{}'::jsonb,
  status text not null default 'draft',
  scheduled_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists site_surveys_set_updated_at on public.site_surveys;
create trigger site_surveys_set_updated_at
before update on public.site_surveys
for each row execute function public.set_updated_at();

alter table public.site_surveys enable row level security;

drop policy if exists "site_surveys_admin_only" on public.site_surveys;
create policy "site_surveys_admin_only"
on public.site_surveys
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- quotes
-- -----------------------------------------------------------------------------

create table if not exists public.quotes (
  id uuid primary key default gen_random_uuid(),
  quote_number text not null unique,
  share_token text not null unique default encode(gen_random_bytes(24), 'hex'),
  account_id uuid references public.accounts (id) on delete set null,
  client_user_id uuid references auth.users (id) on delete set null,
  opportunity_id uuid references public.opportunities (id) on delete set null,
  items jsonb not null default '[]'::jsonb,
  total_usd numeric(12, 2),
  financing_terms text,
  warranty_terms text,
  roi_snapshot jsonb not null default '{}'::jsonb,
  valid_until date,
  status text not null default 'draft',
  viewed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists quotes_set_updated_at on public.quotes;
create trigger quotes_set_updated_at
before update on public.quotes
for each row execute function public.set_updated_at();

alter table public.quotes enable row level security;

drop policy if exists "quotes_admin_all" on public.quotes;
create policy "quotes_admin_all"
on public.quotes
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "quotes_client_read_own" on public.quotes;
create policy "quotes_client_read_own"
on public.quotes
for select
to authenticated
using (client_user_id = auth.uid());

-- -----------------------------------------------------------------------------
-- client_quote_requests
-- -----------------------------------------------------------------------------

create table if not exists public.client_quote_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  items jsonb not null default '[]'::jsonb,
  project_name text,
  notes text,
  status text not null default 'submitted',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists client_quote_requests_set_updated_at on public.client_quote_requests;
create trigger client_quote_requests_set_updated_at
before update on public.client_quote_requests
for each row execute function public.set_updated_at();

alter table public.client_quote_requests enable row level security;

drop policy if exists "client_quote_requests_owner_select" on public.client_quote_requests;
create policy "client_quote_requests_owner_select"
on public.client_quote_requests
for select
to authenticated
using (user_id = auth.uid() or public.is_admin());

drop policy if exists "client_quote_requests_owner_insert" on public.client_quote_requests;
create policy "client_quote_requests_owner_insert"
on public.client_quote_requests
for insert
to authenticated
with check (user_id = auth.uid());

drop policy if exists "client_quote_requests_admin_update" on public.client_quote_requests;
create policy "client_quote_requests_admin_update"
on public.client_quote_requests
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- biomedical_assets + service_records (Mi Parque Biomédico)
-- -----------------------------------------------------------------------------

create table if not exists public.biomedical_assets (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  brand text,
  model text,
  serial_number text,
  location text,
  notes text,
  installed_at date,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists biomedical_assets_set_updated_at on public.biomedical_assets;
create trigger biomedical_assets_set_updated_at
before update on public.biomedical_assets
for each row execute function public.set_updated_at();

alter table public.biomedical_assets enable row level security;

drop policy if exists "biomedical_assets_owner_read" on public.biomedical_assets;
create policy "biomedical_assets_owner_read"
on public.biomedical_assets
for select
to authenticated
using (owner_user_id = auth.uid() or public.is_admin());

drop policy if exists "biomedical_assets_admin_write" on public.biomedical_assets;
create policy "biomedical_assets_admin_write"
on public.biomedical_assets
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create table if not exists public.service_records (
  id uuid primary key default gen_random_uuid(),
  asset_id uuid not null references public.biomedical_assets (id) on delete cascade,
  owner_user_id uuid not null references auth.users (id) on delete cascade,
  service_type text not null,
  summary text,
  performed_at date,
  technician_notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists service_records_set_updated_at on public.service_records;
create trigger service_records_set_updated_at
before update on public.service_records
for each row execute function public.set_updated_at();

alter table public.service_records enable row level security;

drop policy if exists "service_records_owner_read" on public.service_records;
create policy "service_records_owner_read"
on public.service_records
for select
to authenticated
using (owner_user_id = auth.uid() or public.is_admin());

drop policy if exists "service_records_admin_write" on public.service_records;
create policy "service_records_admin_write"
on public.service_records
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());
