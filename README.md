# RUTIN — Daily Life Organizer

Aplikasi manajemen kehidupan sehari-hari modern berbasis **Web & Progressive Web App (PWA)** yang dibangun dengan **React 19 + TypeScript + Vite + Tailwind CSS v4 + Supabase (PostgreSQL, Auth, Storage & RLS)**.

Dirancang mengikuti arah tema **TRASPAC Competition 2027** (*"Innovate to Elevate the Future with Tech"* — sub-tema **Kehidupan Sehari-hari, Pendidikan, & Kesehatan**).

---

## Fitur Utama

- **Dashboard Command Center**: Banner sapaan adaptif berbasis waktu (pagi/siang/sore/malam) dengan jam real-time dan cincin progres harian, tambah aktivitas cepat, 4 kartu KPI real-time, **Target Fokus Harian**, **Skor Rutinitas (0–100)** beserta **Rekomendasi Cerdas**, check-in kebiasaan + streak, kalender mini, serta **Timer Fokus Pomodoro** yang terhubung ke tugas.
- **Aktivitas (Daftar & Papan Kanban)**: CRUD lengkap dengan validasi **Zod + React Hook Form**, pencarian, filter status/prioritas/kategori, pengurutan, penanda terlambat, pengelola kategori warna, dan **Template Rutinitas Cepat**.
- **Kalender Bulanan**: Navigasi bulan Senin–Minggu, indikator jumlah agenda per tanggal, dan panel tambah cepat pada tanggal terpilih.
- **Kebiasaan & Streak**: Pelacak check-in 7 hari interaktif, perhitungan *current streak*, *best streak*, jeda/aktifkan kebiasaan (*pause/resume*), serta ide kebiasaan cepat.
- **Catatan Pribadi**: Editor dua panel dengan fitur sematkan (*pin*), pratinjau Markdown aman, pencarian instan, *auto-save* ter-debounce, dan penghitung kata.
- **Statistik Produktivitas**: Grafik progres 7 hari terakhir, distribusi kategori & prioritas, konsistensi kebiasaan, pola produktivitas hari kerja, dan ringkasan menit fokus nyata.
- **Profil Saya & Foto Profil**: Unggah, potong otomatis (`256×256` raster), atau hapus foto profil (sinkron ke **Supabase Storage bucket `avatars`** saat login, atau tersimpan lokal saat *offline/local mode*), tema sampul gradien, warna avatar inisial, username, bio, tautan portofolio, statistik produktivitas pribadi, dan ganti kata sandi.
- **Autentikasi Modern (`/login` & `/register`)**: Tata letak *split-screen* estetik dengan tab **Masuk / Daftar**, toggle lihat kata sandi, indikator kekuatan kata sandi *real-time* di halaman Daftar, tombol OAuth (Google/Facebook/Apple via Supabase Auth), dan lupa kata sandi.
- **Command Palette (`Ctrl+K` / `⌘K`)**: Navigasi instan ke menu, aktivitas, kebiasaan, catatan, dan pengaturan tema.
- **Aksesibilitas & 8 Bahasa**: Tema **Terang / Gelap / Kontras Tinggi**, ukuran font (`14–20px`), spasi baris, font ramah disleksia, gerakan berkurang, mode buta warna (Okabe-Ito), dan **8 bahasa**: Bahasa Indonesia (`id`), English (`en`), Bahasa Melayu (`ms`), 中文 (`zh`), 日本語 (`ja`), 한국어 (`ko`), Español (`es`), Français (`fr`).
- **Mode Dual-Storage Transparan + Viewer SQL Bawaan**:
  - Jika Supabase dikonfigurasi & pengguna login -> data otomatis tersinkron ke **PostgreSQL + RLS** sesuai `auth.uid()`.
  - Jika Supabase belum dikonfigurasi -> aplikasi tetap berjalan penuh secara lokal (*local-first*) tanpa menampilkan data dummy sebagai data database, dilengkapi **Ekspor CSV**, **Backup/Impor JSON**, tombol opsional **Muat Contoh Rutinitas**, serta panel **Salin/Unduh `schema.sql`, `seed.sql`, & `.env`** langsung di halaman **Pengaturan**.

---

## Keamanan Aplikasi

1. **Autentikasi & Sesi Nyata (`Supabase Auth`)**: Login, registrasi, reset kata sandi, ganti kata sandi, logout, pembaruan token otomatis, dan listener `onAuthStateChange`. Tidak ada login simulasi maupun penyimpanan password plaintext.
2. **Row Level Security (RLS) & Storage Policies**: Seluruh 7 tabel (`profiles`, `categories`, `tasks`, `habits`, `habit_logs`, `notes`, `focus_sessions`) membatasi akses berdasarkan `auth.uid()`, dan bucket `avatars` membatasi unggah/ubah/hapus per folder `auth.uid()`.
3. **Hardening Fungsi `security definer`**: `handle_new_user()` dan `seed_rutin_starter_data()` mencabut izin eksekusi dari `public`, `anon`, dan `authenticated`.
4. **Batas Kunci Aman**: Frontend hanya membaca `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`. Jangan pernah menaruh `service_role` key di sisi klien.
5. **Validasi Input & Sanitasi Ketat**: Validasi formulir & impor JSON memakai **Zod**, sanitasi URL avatar/website mencegah skema berbahaya (`javascript:`, `data:image/svg+xml`), dan proteksi CSV *formula injection*.
6. **Rendering Aman**: Seluruh teks pengguna di-render melalui binding aman React tanpa injeksi HTML mentah (`dangerouslySetInnerHTML`).

---

## Struktur Proyek (Feature-Based)

```text
├── supabase/
│   ├── schema.sql                # Skema PostgreSQL + RLS + Trigger + Storage avatars
│   └── seed.sql                  # Helper seed opsional per UUID user
├── src/
│   ├── app/                      # Router & AppProviders
│   ├── assets/images/            # Aset visual lokal teroptimasi
│   ├── components/
│   │   ├── layout/               # AppShell, Sidebar, TopBar (glass header)
│   │   ├── pwa/                  # Install prompt & offline detector
│   │   └── ui/                   # Button, Card, EmptyState, ErrorBoundary, UserAvatar, Toast
│   ├── features/
│   │   ├── auth/                 # AuthContext, AuthSplitLayout, LoginPage, RegisterPage, passwordStrength
│   │   ├── calendar/             # Kalender bulanan & agenda harian
│   │   ├── dashboard/            # DashboardHero, DashboardPage, MiniCalendar, RoutineScoreCard
│   │   ├── focus/                # Timer Pomodoro terhubung ke tugas
│   │   ├── habits/               # Pelacak kebiasaan 7 hari & streak
│   │   ├── notes/                # Editor catatan dua panel & pratinjau Markdown aman
│   │   ├── preferences/          # Aksesibilitas & i18n (8 bahasa)
│   │   ├── profile/              # ProfileContext, ProfilePage, avatar compression & storage
│   │   ├── search/               # Command Palette (Ctrl+K)
│   │   ├── settings/             # Backup JSON/CSV, SupabaseSqlPanel, status env & PWA
│   │   ├── statistics/           # Grafik progres 7 hari & distribusi kategori
│   │   ├── tasks/                # CRUD aktivitas, Kanban, template & kategori
│   │   └── workspace/            # Store dual-mode, analytics, scoring, templates
│   ├── lib/supabase/             # Validasi env, client Supabase, repository query
│   ├── types/                    # Tipe TypeScript entitas database
│   └── utils/                    # Helper tanggal lokal & Tailwind cn()
└── .env.example
```

---

## Lokasi Kode Supabase

- `supabase/schema.sql` — Skema 7 tabel, *CHECK constraints*, indeks, trigger `updated_at` & `handle_new_user()`, RLS, serta bucket Storage `avatars`.
- `supabase/seed.sql` — Fungsi opsional untuk mengisi contoh data awal setelah akun dibuat.
- `src/lib/supabase/config.ts` — Validasi `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, dan helper `isUuid`.
- `src/lib/supabase/client.ts` — Inisialisasi klien Supabase aman di sisi browser.
- `src/lib/supabase/repository.ts` — Seluruh query CRUD PostgreSQL (tasks, categories, habits, habit logs, notes, focus sessions, profiles).
- **Di dalam aplikasi**: Buka **Pengaturan → Konfigurasi Supabase** untuk menyalin atau mengunduh `schema.sql`, `seed.sql`, dan template `.env` dalam satu klik.

---

## Cara Menjalankan (Easy Development)

### 1. Instalasi Dependencies
```bash
npm install
```

### 2. Konfigurasi Supabase (untuk Cloud Sync & Auth Live)
1. Buat proyek baru di [supabase.com](https://supabase.com).
2. Buka **SQL Editor → New Query**, jalankan seluruh isi `supabase/schema.sql`.
3. Salin `.env.example` menjadi `.env` lalu isi:
   ```env
   VITE_SUPABASE_URL="https://YOUR_PROJECT_ID.supabase.co"
   VITE_SUPABASE_ANON_KEY="YOUR_PUBLIC_ANON_KEY"
   ```
4. *(Opsional)* Setelah membuat akun pertama lewat `/register`, jalankan `supabase/seed.sql` di SQL Editor lalu panggil:
   ```sql
   select public.seed_rutin_starter_data('<USER_UUID_ANDA>'::uuid);
   ```

### 3. Jalankan Aplikasi, Unit Test (35 test), & Build
```bash
# Development server
npm run dev

# Unit test logika inti (semua modul)
npx tsx --test src/utils/date.test.ts src/lib/supabase/config.test.ts src/features/preferences/preferences.test.ts src/features/workspace/analytics.test.ts src/features/workspace/scoring.test.ts src/features/notes/markdown.test.ts src/features/profile/profile.test.ts src/features/auth/passwordStrength.test.ts

# Pemeriksaan TypeScript & build produksi
npm run lint
npm run build
```

---

## Lisensi & Orisinalitas

Karya orisinal yang dikembangkan untuk **TRASPAC Competition 2027** (Bidang: **Web/Mobile Apps**).
