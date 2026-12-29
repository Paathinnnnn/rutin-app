import { toISODateLocal } from '../../utils/date';
import { addDaysIso } from './analytics';
import { DEFAULT_CATEGORIES, LOCAL_USER_ID, type WorkspaceData } from './types';

/**
 * Explicit opt-in sample workspace ONLY loaded when the user clicks
 * "Muat Contoh Rutinitas" / "Load Sample Data". Never auto-injected as fake DB data.
 */
export function buildSampleWorkspace(today: Date = new Date()): WorkspaceData {
  const todayIso = toISODateLocal(today);
  const yesterdayIso = addDaysIso(todayIso, -1);
  const twoDaysAgoIso = addDaysIso(todayIso, -2);
  const threeDaysAgoIso = addDaysIso(todayIso, -3);
  const tomorrowIso = addDaysIso(todayIso, 1);
  const nowIso = today.toISOString();

  return {
    categories: DEFAULT_CATEGORIES,
    tasks: [
      {
        id: 'sample-t1',
        user_id: LOCAL_USER_ID,
        category_id: 'cat-olahraga',
        title: 'Jalan pagi & peregangan 20 menit',
        description: 'Mulai hari dengan udara segar sebelum membuka layar.',
        task_date: todayIso,
        start_time: '06:30',
        end_time: '06:50',
        priority: 'Medium',
        status: 'Completed',
        created_at: nowIso,
        updated_at: nowIso,
      },
      {
        id: 'sample-t2',
        user_id: LOCAL_USER_ID,
        category_id: 'cat-sekolah',
        title: 'Review materi & latihan soal',
        description: 'Fokus 2 sesi timer 25 menit untuk topik utama hari ini.',
        task_date: todayIso,
        start_time: '09:00',
        end_time: '10:30',
        priority: 'High',
        status: 'In Progress',
        created_at: nowIso,
        updated_at: nowIso,
      },
      {
        id: 'sample-t3',
        user_id: LOCAL_USER_ID,
        category_id: 'cat-pekerjaan',
        title: 'Rapikan catatan rapat mingguan',
        description: 'Tulis poin tindak lanjut dan tenggat utama.',
        task_date: todayIso,
        start_time: '14:00',
        end_time: '14:45',
        priority: 'Medium',
        status: 'Pending',
        created_at: nowIso,
        updated_at: nowIso,
      },
      {
        id: 'sample-t4',
        user_id: LOCAL_USER_ID,
        category_id: 'cat-pribadi',
        title: 'Rencanakan jadwal besok malam',
        description: 'Tentukan 3 prioritas utama untuk esok hari.',
        task_date: todayIso,
        start_time: '20:30',
        end_time: '20:45',
        priority: 'Low',
        status: 'Pending',
        created_at: nowIso,
        updated_at: nowIso,
      },
      {
        id: 'sample-t5',
        user_id: LOCAL_USER_ID,
        category_id: 'cat-pekerjaan',
        title: 'Kirim ringkasan progres proyek',
        description: 'Kumpulkan tautan hasil dan catatan evaluasi.',
        task_date: tomorrowIso,
        start_time: '10:00',
        end_time: '10:30',
        priority: 'High',
        status: 'Pending',
        created_at: nowIso,
        updated_at: nowIso,
      },
      {
        id: 'sample-t6',
        user_id: LOCAL_USER_ID,
        category_id: 'cat-sekolah',
        title: 'Rangkum bab bacaan pilihan',
        description: 'Selesaikan ringkasan 1 halaman.',
        task_date: yesterdayIso,
        start_time: '16:00',
        end_time: '17:00',
        priority: 'Medium',
        status: 'Completed',
        created_at: nowIso,
        updated_at: nowIso,
      },
      {
        id: 'sample-t7',
        user_id: LOCAL_USER_ID,
        category_id: 'cat-ibadah',
        title: 'Evaluasi & jurnal syukur mingguan',
        description: 'Tulis 3 hal baik yang terjadi minggu ini.',
        task_date: twoDaysAgoIso,
        start_time: '21:00',
        end_time: '21:20',
        priority: 'Low',
        status: 'Completed',
        created_at: nowIso,
        updated_at: nowIso,
      },
    ],
    habits: [
      {
        id: 'sample-h1',
        user_id: LOCAL_USER_ID,
        name: 'Minum 8 gelas air',
        description: 'Jaga hidrasi sepanjang aktivitas harian.',
        frequency: 'Harian',
        start_date: threeDaysAgoIso,
        is_active: true,
        created_at: nowIso,
      },
      {
        id: 'sample-h2',
        user_id: LOCAL_USER_ID,
        name: 'Membaca 20 halaman',
        description: 'Buku non-fiksi atau bacaan pembelajaran.',
        frequency: 'Harian',
        start_date: threeDaysAgoIso,
        is_active: true,
        created_at: nowIso,
      },
      {
        id: 'sample-h3',
        user_id: LOCAL_USER_ID,
        name: 'Merapikan meja belajar',
        description: '5 menit sebelum tidur agar besok lebih fokus.',
        frequency: 'Harian',
        start_date: threeDaysAgoIso,
        is_active: true,
        created_at: nowIso,
      },
    ],
    habitLogs: [
      { id: 'sl1', habit_id: 'sample-h1', log_date: threeDaysAgoIso, is_completed: true, created_at: nowIso },
      { id: 'sl2', habit_id: 'sample-h1', log_date: twoDaysAgoIso, is_completed: true, created_at: nowIso },
      { id: 'sl3', habit_id: 'sample-h1', log_date: yesterdayIso, is_completed: true, created_at: nowIso },
      { id: 'sl4', habit_id: 'sample-h1', log_date: todayIso, is_completed: true, created_at: nowIso },
      { id: 'sl5', habit_id: 'sample-h2', log_date: twoDaysAgoIso, is_completed: true, created_at: nowIso },
      { id: 'sl6', habit_id: 'sample-h2', log_date: yesterdayIso, is_completed: true, created_at: nowIso },
      { id: 'sl7', habit_id: 'sample-h3', log_date: yesterdayIso, is_completed: true, created_at: nowIso },
      { id: 'sl8', habit_id: 'sample-h3', log_date: todayIso, is_completed: true, created_at: nowIso },
    ],
    notes: [
      {
        id: 'sample-n1',
        user_id: LOCAL_USER_ID,
        title: 'Target Fokus Minggu Ini',
        content:
          '1. Selesaikan 3 tugas prioritas tinggi sebelum Jumat.\n2. Jaga konsistensi membaca minimal 20 halaman setiap hari.\n3. Gunakan timer fokus 25 menit tanpa gangguan notifikasi.',
        is_pinned: true,
        created_at: nowIso,
        updated_at: nowIso,
      },
      {
        id: 'sample-n2',
        user_id: LOCAL_USER_ID,
        title: 'Ide Evaluasi Harian',
        content:
          'Apa satu hal yang berjalan sangat baik hari ini?\nApa yang bisa disederhanakan besok agar energi tetap terjaga?',
        is_pinned: false,
        created_at: nowIso,
        updated_at: nowIso,
      },
    ],
    focusSessions: [
      { id: 'sample-f1', durationMinutes: 25, completedAt: nowIso, dateIso: todayIso },
      { id: 'sample-f2', durationMinutes: 25, completedAt: nowIso, dateIso: yesterdayIso },
      { id: 'sample-f3', durationMinutes: 15, completedAt: nowIso, dateIso: twoDaysAgoIso },
    ],
  };
}
