-- =============================================================================
-- RUTIN — Daily Life Organizer
-- Optional Starter Seed Data Helper for Supabase
-- =============================================================================
-- Cara pakai setelah Anda mendaftar akun pertama di aplikasi RUTIN:
-- 1. Jalankan supabase/schema.sql terlebih dahulu.
-- 2. Buka Supabase Dashboard -> SQL Editor -> New Query.
-- 3. Tempel file ini untuk membuat fungsi `seed_rutin_starter_data`, lalu jalankan:
--      select public.seed_rutin_starter_data('<USER_UUID_ANDA>'::uuid);
--    (Ganti <USER_UUID_ANDA> dengan ID user dari menu Authentication -> Users.)
--
-- Aman dijalankan ulang: tidak menduplikasi kategori atau log kebiasaan pada tanggal sama.
-- =============================================================================

create or replace function public.seed_rutin_starter_data(target_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_cat_work uuid;
  v_cat_school uuid;
  v_cat_personal uuid;
  v_cat_sport uuid;
  v_cat_worship uuid;
  v_cat_finance uuid;
  v_habit_water uuid;
  v_habit_read uuid;
  v_habit_desk uuid;
  v_today date := current_date;
begin
  -- Pastikan pengguna benar-benar ada di auth.users
  if not exists (select 1 from auth.users where id = target_user_id) then
    raise exception 'User UUID % tidak ditemukan di auth.users', target_user_id;
  end if;

  -- Kategori default
  insert into public.categories (user_id, name, color)
  values
    (target_user_id, 'Pekerjaan', '#3478F6'),
    (target_user_id, 'Sekolah', '#6366F1'),
    (target_user_id, 'Pribadi', '#0EA5E9'),
    (target_user_id, 'Olahraga', '#22A06B'),
    (target_user_id, 'Ibadah', '#E9A23B'),
    (target_user_id, 'Keuangan', '#8B5CF6')
  on conflict (user_id, name) do nothing;

  select id into v_cat_work from public.categories where user_id = target_user_id and name = 'Pekerjaan';
  select id into v_cat_school from public.categories where user_id = target_user_id and name = 'Sekolah';
  select id into v_cat_personal from public.categories where user_id = target_user_id and name = 'Pribadi';
  select id into v_cat_sport from public.categories where user_id = target_user_id and name = 'Olahraga';
  select id into v_cat_worship from public.categories where user_id = target_user_id and name = 'Ibadah';
  select id into v_cat_finance from public.categories where user_id = target_user_id and name = 'Keuangan';

  -- Aktivitas contoh (7 hari terakhir -> besok)
  insert into public.tasks (user_id, category_id, title, description, task_date, start_time, end_time, priority, status)
  values
    (target_user_id, v_cat_sport, 'Jalan pagi & peregangan 20 menit', 'Awali hari dengan udara segar dan pemanasan ringan.', v_today, '06:30', '06:50', 'Medium', 'Completed'),
    (target_user_id, v_cat_school, 'Review materi & latihan soal TRASPAC', 'Fokus pada arsitektur database dan penjelasan logika kode.', v_today, '09:00', '10:30', 'High', 'In Progress'),
    (target_user_id, v_cat_work, 'Rapikan dokumentasi Pitch Deck & README', 'Pastikan link GitHub dan alur demo mudah diikuti juri.', v_today, '14:00', '14:45', 'High', 'Pending'),
    (target_user_id, v_cat_personal, 'Rencanakan jadwal besok malam', 'Tentukan 3 prioritas utama sebelum istirahat.', v_today, '20:30', '20:45', 'Low', 'Pending'),
    (target_user_id, v_cat_school, 'Rangkum bab bacaan pilihan', 'Catat 3 poin penting untuk refleksi mingguan.', v_today - 1, '19:00', '19:45', 'Medium', 'Completed'),
    (target_user_id, v_cat_worship, 'Evaluasi & jurnal syukur mingguan', 'Catat hal baik dan target perbaikan minggu depan.', v_today - 2, '20:00', '20:30', 'Low', 'Completed'),
    (target_user_id, v_cat_finance, 'Catat pemasukan & pengeluaran mingguan', 'Cek anggaran rutin dan target tabungan.', v_today + 1, '18:00', '18:30', 'Medium', 'Pending');

  -- Kebiasaan contoh
  insert into public.habits (user_id, name, description, frequency, start_date, is_active)
  values (target_user_id, 'Minum 8 gelas air', 'Jaga hidrasi sepanjang aktivitas.', 'Harian', v_today - 10, true)
  returning id into v_habit_water;

  insert into public.habits (user_id, name, description, frequency, start_date, is_active)
  values (target_user_id, 'Membaca 20 halaman', 'Buku pengembangan diri atau teknologi.', 'Harian', v_today - 10, true)
  returning id into v_habit_read;

  insert into public.habits (user_id, name, description, frequency, start_date, is_active)
  values (target_user_id, 'Merapikan meja belajar', 'Reset ruang kerja sebelum tidur.', 'Harian', v_today - 7, true)
  returning id into v_habit_desk;

  -- Check-in kebiasaan (unique habit_id + log_date)
  insert into public.habit_logs (habit_id, log_date, is_completed)
  values
    (v_habit_water, v_today, true),
    (v_habit_water, v_today - 1, true),
    (v_habit_water, v_today - 2, true),
    (v_habit_water, v_today - 3, true),
    (v_habit_read, v_today - 1, true),
    (v_habit_read, v_today - 2, true),
    (v_habit_desk, v_today, true),
    (v_habit_desk, v_today - 1, true)
  on conflict (habit_id, log_date) do nothing;

  -- Catatan contoh
  insert into public.notes (user_id, title, content, is_pinned)
  values
    (
      target_user_id,
      '3 Prioritas Minggu Ini',
      E'1. Selesaikan demo fitur utama RUTIN & uji responsif mobile.\n2. Rapikan Pitch Deck dan video demo untuk TRASPAC Competition 2027.\n3. Pastikan skema Supabase + RLS berjalan lancar.',
      true
    ),
    (
      target_user_id,
      'Refleksi Belajar',
      'Fokus singkat 25 menit dengan istirahat 5 menit membuat konsentrasi jauh lebih stabil dibanding belajar maraton.',
      false
    );

  -- Sesi fokus contoh
  insert into public.focus_sessions (user_id, duration_minutes, session_date)
  values
    (target_user_id, 25, v_today),
    (target_user_id, 25, v_today - 1),
    (target_user_id, 15, v_today - 2);
end;
$$;

-- Hardening keamanan: fungsi `security definer` ini hanya boleh dijalankan
-- oleh admin SQL Editor atau `service_role`, bukan oleh pengguna publik/klien.
revoke execute on function public.seed_rutin_starter_data(uuid) from public, anon, authenticated;
grant execute on function public.seed_rutin_starter_data(uuid) to service_role;

