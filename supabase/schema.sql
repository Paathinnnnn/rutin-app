-- =============================================================================
-- RUTIN — Daily Life Organizer
-- PostgreSQL Schema & Row Level Security (RLS) for Supabase
-- =============================================================================
-- Cara pakai:
-- 1. Buka Supabase Dashboard -> SQL Editor -> New Query
-- 2. Tempel (paste) seluruh isi file ini, lalu klik Run.
-- 3. (Opsional) Jalankan supabase/seed.sql setelah membuat akun pertama.
--
-- Catatan keamanan:
-- - Seluruh autentikasi dikelola Supabase Auth (`auth.users`).
-- - Tidak ada kolom `password_hash` di tabel publik.
-- - Semua tabel mengaktifkan Row Level Security (RLS) berbasis `auth.uid()`.
-- - Jangan pernah memakai `service_role` key pada kode frontend.
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- Utility trigger: update kolom `updated_aat` secara otomatis
-- -------------------------------a----------------------------------------------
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
-- 1. PROFILES (metadata publik pengguna, terhubung ke auth.users)
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '',
  email text not null,
  avatar_url text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Upgrade aman untuk database yang sudah ada (tambah kolom profil modern)
alter table public.profiles add column if not exists username text default '';
alter table public.profiles add column if not exists bio text default '';
alter table public.profiles add column if not exists role_title text default '';
alter table public.profiles add column if not exists location text default '';
alter table public.profiles add column if not exists website text default '';
alter table public.profiles add column if not exists banner_theme text default 'royal';
alter table public.profiles add column if not exists avatar_accent text default 'blue';

-- Bucket Storage opsional untuk foto profil (`avatars`) dengan RLS berbasis user folder
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

drop policy if exists "avatars_public_read" on storage.objects;
create policy "avatars_public_read"
  on storage.objects for select
  using (bucket_id = 'avatars');

drop policy if exists "avatars_upload_own" on storage.objects;
create policy "avatars_upload_own"
  on storage.objects for insert
  with check (
    bucket_id = 'avatars'
    and auth.role() = 'authenticated'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "avatars_update_own" on storage.objects;
create policy "avatars_update_own"
  on storage.objects for update
  using (
    bucket_id = 'avatars'
    and auth.role() = 'authenticated'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "avatars_delete_own" on storage.objects;
create policy "avatars_delete_own"
  on storage.objects for delete
  using (
    bucket_id = 'avatars'
    and auth.role() = 'authenticated'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- -----------------------------------------------------------------------------
-- 2. CATEGORIES (kategori aktivitas milik masing-masing pengguna)
-- -----------------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 60),
  color text check (color is null or color ~ '^#[0-9A-Fa-f]{6}$'),
  created_at timestamptz not null default timezone('utc', now()),
  unique (user_id, name)
);

create index if not exists idx_categories_user_id on public.categories (user_id);

alter table public.categories enable row level security;

drop policy if exists "categories_crud_own" on public.categories;
create policy "categories_crud_own"
  on public.categories for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Trigger otomatis membuat baris profile & kategori awal saat user mendaftar
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name, email)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'name'), ''), split_part(new.email, '@', 1)),
    new.email
  )
  on conflict (id) do nothing;

  insert into public.categories (user_id, name, color)
  values
    (new.id, 'Pekerjaan', '#3478F6'),
    (new.id, 'Sekolah', '#6366F1'),
    (new.id, 'Pribadi', '#0EA5E9'),
    (new.id, 'Olahraga', '#16A34A'),
    (new.id, 'Ibadah', '#D97706'),
    (new.id, 'Keuangan', '#8B5CF6')
  on conflict (user_id, name) do nothing;

  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- -----------------------------------------------------------------------------
-- 3. TASKS (aktivitas harian dengan prioritas, status, dan jadwal jam)
-- -----------------------------------------------------------------------------
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  category_id uuid references public.categories (id) on delete set null,
  title text not null check (char_length(trim(title)) between 1 and 160),
  description text check (description is null or char_length(description) <= 2000),
  task_date date not null default current_date,
  start_time text check (start_time is null or start_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  end_time text check (end_time is null or end_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  priority text not null default 'Medium' check (priority in ('Low', 'Medium', 'High')),
  status text not null default 'Pending' check (status in ('Pending', 'In Progress', 'Completed', 'Cancelled')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_tasks_user_date on public.tasks (user_id, task_date);
create index if not exists idx_tasks_user_status on public.tasks (user_id, status);
create index if not exists idx_tasks_category_id on public.tasks (category_id);

drop trigger if exists trg_tasks_updated_at on public.tasks;
create trigger trg_tasks_updated_at
  before update on public.tasks
  for each row execute function public.set_updated_at();

alter table public.tasks enable row level security;

drop policy if exists "tasks_crud_own" on public.tasks;
create policy "tasks_crud_own"
  on public.tasks for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- -----------------------------------------------------------------------------
-- 4. HABITS (daftar kebiasaan positif pengguna)
-- -----------------------------------------------------------------------------
create table if not exists public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 120),
  description text check (description is null or char_length(description) <= 500),
  frequency text not null default 'Harian' check (char_length(trim(frequency)) between 1 and 40),
  start_date date not null default current_date,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_habits_user_active on public.habits (user_id, is_active);

alter table public.habits enable row level security;

drop policy if exists "habits_crud_own" on public.habits;
create policy "habits_crud_own"
  on public.habits for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- -----------------------------------------------------------------------------
-- 5. HABIT_LOGS (catatan check-in unik per kebiasaan per tanggal)
-- -----------------------------------------------------------------------------
create table if not exists public.habit_logs (
  id uuid primary key default gen_random_uuid(),
  habit_id uuid not null references public.habits (id) on delete cascade,
  log_date date not null,
  is_completed boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  unique (habit_id, log_date)
);

create index if not exists idx_habit_logs_habit_date on public.habit_logs (habit_id, log_date desc);

alter table public.habit_logs enable row level security;

-- Ownership diverifikasi melalui relasi `habits.user_id = auth.uid()`
drop policy if exists "habit_logs_crud_own" on public.habit_logs;
create policy "habit_logs_crud_own"
  on public.habit_logs for all
  using (
    exists (
      select 1 from public.habits h
      where h.id = habit_logs.habit_id and h.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.habits h
      where h.id = habit_logs.habit_id and h.user_id = auth.uid()
    )
  );

-- -----------------------------------------------------------------------------
-- 6. NOTES (catatan pribadi terstruktur dengan fitur pin)
-- -----------------------------------------------------------------------------
create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null default 'Catatan Baru' check (char_length(trim(title)) between 1 and 160),
  content text not null default '' check (char_length(content) <= 20000),
  is_pinned boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_notes_user_updated on public.notes (user_id, is_pinned desc, updated_at desc);

drop trigger if exists trg_notes_updated_at on public.notes;
create trigger trg_notes_updated_at
  before update on public.notes
  for each row execute function public.set_updated_at();

alter table public.notes enable row level security;

drop policy if exists "notes_crud_own" on public.notes;
create policy "notes_crud_own"
  on public.notes for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- -----------------------------------------------------------------------------
-- 7. FOCUS_SESSIONS (riwayat sesi Timer Fokus / Pomodoro)
-- -----------------------------------------------------------------------------
create table if not exists public.focus_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  task_id uuid references public.tasks (id) on delete set null,
  duration_minutes integer not null check (duration_minutes between 1 and 180),
  session_date date not null default current_date,
  completed_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_focus_sessions_user_date on public.focus_sessions (user_id, session_date desc);

alter table public.focus_sessions enable row level security;

drop policy if exists "focus_sessions_crud_own" on public.focus_sessions;
create policy "focus_sessions_crud_own"
  on public.focus_sessions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
