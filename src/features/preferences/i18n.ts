import type { LanguageCode } from './types';
import { ASIAN_TRANSLATIONS } from './localesAsian';
import { GLOBAL_TRANSLATIONS } from './localesGlobal';

export interface Translations {
  common: {
    skipToContent: string;
    openMenu: string;
    closeMenu: string;
    searchPlaceholder: string;
    searchLabel: string;
    searchEmpty: string;
    signIn: string;
    backToDashboard: string;
    closeDialog: string;
    sidebarFooter: string;
    resetDefaults: string;
    today: string;
    prevMonth: string;
    nextMonth: string;
    manage: string;
    open: string;
    view: string;
  };
  nav: {
    dashboard: string;
    tasks: string;
    calendar: string;
    habits: string;
    notes: string;
    statistics: string;
    settings: string;
  };
  accessibility: {
    buttonLabel: string;
    title: string;
    subtitle: string;
    themeLabel: string;
    themeDark: string;
    themeLight: string;
    themeContrast: string;
    fontSizeLabel: string;
    spacingLabel: string;
    dyslexiaFont: string;
    reducedMotion: string;
    colorblindMode: string;
    languageLabel: string;
    savedNotice: string;
    resetSuccess: string;
  };
  dashboard: {
    subtitleSuffix: string;
    supabaseConfiguredTitle: string;
    supabaseUnconfiguredTitle: string;
    supabaseConfiguredDesc: string;
    supabaseUnconfiguredDesc: string;
    supabaseButtonConfigured: string;
    supabaseButtonUnconfigured: string;
    summaryTotal: string;
    summaryCompleted: string;
    summaryHabits: string;
    summaryNotes: string;
    noteNoDb: string;
    noteWaiting: string;
    notePhase3: string;
    todayTasksTitle: string;
    selectedDatePrefix: string;
    todayTasksEmptyTitle: string;
    todayTasksEmptyDesc: string;
    todayTasksEmptyMeta: string;
    calendarTitle: string;
    calendarDesc: string;
    habitsTitle: string;
    habitsDesc: string;
    habitsEmptyTitle: string;
    habitsEmptyDesc: string;
    productivityTitle: string;
    productivityDesc: string;
    productivityEmptyTitle: string;
    productivityEmptyDesc: string;
    phase1Title: string;
    phase1Desc: string;
  };
  calendar: {
    title: string;
    subtitle: string;
    detailTitle: string;
    emptyTitle: string;
    emptyDesc: string;
  };
  tasks: {
    title: string;
    subtitle: string;
    emptyTitle: string;
    emptyDesc: string;
    emptyMeta: string;
  };
  habits: {
    title: string;
    subtitle: string;
    emptyTitle: string;
    emptyDesc: string;
    emptyMeta: string;
  };
  notes: {
    title: string;
    subtitle: string;
    emptyTitle: string;
    emptyDesc: string;
    emptyMeta: string;
  };
  statistics: {
    title: string;
    subtitle: string;
    emptyTitle: string;
    emptyDesc: string;
    emptyMeta: string;
  };
  settings: {
    title: string;
    subtitle: string;
    supabaseTitle: string;
    supabaseDesc: string;
    supabaseReady: string;
    supabaseMissing: string;
    supabaseMissingDesc: string;
    supabaseHostPrefix: string;
    envValidPrefix: string;
    envMissing: string;
    envHidden: string;
    serviceRoleWarning: string;
    pwaTitle: string;
    pwaDesc: string;
    networkStatus: string;
    online: string;
    offline: string;
    installStatus: string;
    installed: string;
    installable: string;
    iosAvailable: string;
    browserMode: string;
    installHint: string;
    designTitle: string;
    designDesc: string;
    feedbackLabel: string;
    testSuccessToast: string;
    testErrorToast: string;
    openConfirmDialog: string;
    toastSuccessTitle: string;
    toastSuccessDesc: string;
    toastErrorTitle: string;
    toastErrorDesc: string;
    dialogTitle: string;
    dialogDesc: string;
    dialogConfirm: string;
    dialogCancel: string;
    dialogConfirmedTitle: string;
    dialogConfirmedDesc: string;
  };
  auth: {
    loginTitle: string;
    loginSubtitle: string;
    registerTitle: string;
    registerSubtitle: string;
    unconfiguredLoginNotice: string;
    unconfiguredRegisterNotice: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    confirmPasswordLabel: string;
    confirmPasswordPlaceholder: string;
    loginSubmit: string;
    registerSubmit: string;
    noAccount: string;
    haveAccount: string;
    registerLink: string;
    loginLink: string;
    welcomeHeading: string;
    welcomeDesc: string;
    welcomeRegisterHeading: string;
    welcomeRegisterDesc: string;
    welcomeTagline: string;
    rememberMe: string;
    forgotPassword: string;
    resetSentNotice: string;
    resetNeedEmail: string;
    orContinueWith: string;
    oauthUnavailable: string;
    showPassword: string;
    hidePassword: string;
    localModeCta: string;
    unconfiguredShort: string;
  };
  pwa: {
    installApp: string;
    installIOS: string;
    offlineBanner: string;
    iosTitle: string;
    iosClose: string;
  };
  notFound: {
    title: string;
    desc: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, Translations> = {
  id: {
    common: {
      skipToContent: 'Lewati ke konten utama',
      openMenu: 'Buka menu navigasi',
      closeMenu: 'Tutup menu navigasi',
      searchPlaceholder: 'Cari menu (mis. Kalender, Catatan)...',
      searchLabel: 'Cari halaman navigasi',
      searchEmpty: 'Menu tidak ditemukan untuk',
      signIn: 'Masuk',
      backToDashboard: 'Kembali ke Dashboard',
      closeDialog: 'Tutup dialog',
      sidebarFooter: 'RUTIN · Daily Life Organizer',
      resetDefaults: 'Reset ke default',
      today: 'Hari Ini',
      prevMonth: 'Bulan sebelumnya',
      nextMonth: 'Bulan berikutnya',
      manage: 'Kelola',
      open: 'Buka',
      view: 'Lihat',
    },
    nav: {
      dashboard: 'Dashboard',
      tasks: 'Aktivitas',
      calendar: 'Kalender',
      habits: 'Kebiasaan',
      notes: 'Catatan',
      statistics: 'Statistik',
      settings: 'Pengaturan',
    },
    accessibility: {
      buttonLabel: 'Aksesibilitas',
      title: 'Aksesibilitas',
      subtitle: 'PREFERENSI TERSIMPAN OTOMATIS',
      themeLabel: 'TEMA',
      themeDark: 'GELAP',
      themeLight: 'TERANG',
      themeContrast: 'KONTRAS',
      fontSizeLabel: 'UKURAN FONT',
      spacingLabel: 'SPASI',
      dyslexiaFont: 'Font ramah disleksia',
      reducedMotion: 'Gerakan berkurang',
      colorblindMode: 'Mode buta warna',
      languageLabel: 'Pilih bahasa',
      savedNotice: 'Preferensi tersimpan otomatis di perangkat ini.',
      resetSuccess: 'Preferensi aksesibilitas dikembalikan ke pengaturan awal.',
    },
    dashboard: {
      subtitleSuffix: 'Fondasi RUTIN siap digunakan',
      supabaseConfiguredTitle: 'Koneksi Supabase terkonfigurasi',
      supabaseUnconfiguredTitle: 'Supabase belum dikonfigurasi',
      supabaseConfiguredDesc:
        'Autentikasi dan query tabel akan diaktifkan pada tahap berikutnya.',
      supabaseUnconfiguredDesc:
        'Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY pada file .env. Tidak ada data dummy yang ditampilkan sebagai data database.',
      supabaseButtonConfigured: 'Lihat pengaturan',
      supabaseButtonUnconfigured: 'Konfigurasi Supabase',
      summaryTotal: 'Total Aktivitas',
      summaryCompleted: 'Aktivitas Selesai',
      summaryHabits: 'Kebiasaan Aktif',
      summaryNotes: 'Catatan Pribadi',
      noteNoDb: 'Belum ada data database',
      noteWaiting: 'Menunggu sinkronisasi',
      notePhase3: 'Tahap 3',
      todayTasksTitle: 'Aktivitas Hari Ini',
      selectedDatePrefix: 'Tanggal dipilih:',
      todayTasksEmptyTitle: 'Belum ada aktivitas tercatat',
      todayTasksEmptyDesc:
        'Tambahkan aktivitas pertamamu melalui kolom tambah cepat di atas atau buka halaman Aktivitas.',
      todayTasksEmptyMeta: 'Data tersimpan lokal di browser sampai Supabase dihubungkan.',
      calendarTitle: 'Kalender',
      calendarDesc: 'Pilih tanggal untuk melihat konteks hari.',
      habitsTitle: 'Progress Kebiasaan',
      habitsDesc: 'Pantau konsistensi dan streak harian Anda.',
      habitsEmptyTitle: 'Belum ada kebiasaan aktif',
      habitsEmptyDesc:
        'Tambahkan kebiasaan harian pertamamu di halaman Kebiasaan untuk mulai melacak streak.',
      productivityTitle: 'Ringkasan Produktivitas',
      productivityDesc: 'Perhitungan otomatis dari penyelesaian aktivitas nyata.',
      productivityEmptyTitle: 'Menunggu data aktivitas',
      productivityEmptyDesc:
        'Grafik dan metrik produktivitas akan muncul otomatis saat kamu mulai menambahkan aktivitas, kebiasaan, atau sesi fokus.',
      phase1Title: 'Penyimpanan Lokal Aktif',
      phase1Desc:
        'Seluruh fitur produktivitas sudah dapat langsung digunakan secara lokal dan dapat dicadangkan dalam format JSON kapan saja.',
    },
    calendar: {
      title: 'Kalender',
      subtitle: 'Navigasi jadwal bulanan dan kelola agenda langsung pada tanggal yang dipilih.',
      detailTitle: 'Detail Tanggal',
      emptyTitle: 'Tidak ada jadwal',
      emptyDesc:
        'Belum ada aktivitas pada tanggal ini. Tambahkan agenda baru melalui kolom di atas.',
    },
    tasks: {
      title: 'Aktivitas',
      subtitle: 'Pengelolaan tugas harian berdasarkan kategori, waktu, prioritas, dan status.',
      emptyTitle: 'Belum ada aktivitas',
      emptyDesc:
        'Tambahkan tugas harian lengkap dengan kategori, jam, prioritas, dan status di tampilan Daftar atau Papan.',
      emptyMeta: 'Penyimpanan lokal aktif · Mendukung sinkronisasi Supabase nanti',
    },
    habits: {
      title: 'Kebiasaan',
      subtitle: 'Pencatatan dan pemantauan konsistensi kebiasaan harian pengguna.',
      emptyTitle: 'Belum ada kebiasaan aktif',
      emptyDesc:
        'Buat kebiasaan baru di atas lalu centang setiap hari untuk membangun streak terbaikmu.',
      emptyMeta: 'Penyimpanan lokal aktif',
    },
    notes: {
      title: 'Catatan',
      subtitle: 'Catatan pribadi terstruktur dengan pencarian cepat dan fitur sematkan.',
      emptyTitle: 'Belum ada catatan tersimpan',
      emptyDesc:
        'Klik Catatan Baru untuk mulai menulis ide, rangkuman belajar, atau jurnal harian.',
      emptyMeta: 'Penyimpanan lokal aktif',
    },
    statistics: {
      title: 'Statistik',
      subtitle: 'Ringkasan produktivitas harian dan mingguan berdasarkan aktivitas nyatamu.',
      emptyTitle: 'Belum ada data statistik',
      emptyDesc:
        'Tambahkan aktivitas, kebiasaan, atau selesaikan sesi fokus untuk melihat grafik progres 7 hari terakhir.',
      emptyMeta: 'Penyimpanan lokal aktif · 0 rekaman',
    },
    settings: {
      title: 'Pengaturan',
      subtitle: 'Preferensi aksesibilitas, cadangan data lokal, konfigurasi Supabase, dan status PWA.',
      supabaseTitle: 'Konfigurasi Supabase',
      supabaseDesc: 'Aplikasi hanya membaca kunci publik sisi klien dari variabel lingkungan.',
      supabaseReady: 'Siap terhubung ke proyek Supabase',
      supabaseMissing: 'Belum dikonfigurasi',
      supabaseMissingDesc:
        'Tambahkan variabel berikut pada file .env di root proyek lalu jalankan ulang dev server.',
      supabaseHostPrefix: 'Host:',
      envValidPrefix: 'Valid',
      envMissing: 'Belum diisi',
      envHidden: 'Terisi (disembunyikan)',
      serviceRoleWarning: 'Jangan pernah meletakkan service_role key pada kode frontend.',
      pwaTitle: 'Fondasi Progressive Web App (PWA)',
      pwaDesc: 'Manifest, ikon 192px/512px/maskable/iOS, service worker, dan deteksi koneksi.',
      networkStatus: 'Status Jaringan',
      online: 'Online',
      offline: 'Offline',
      installStatus: 'Status Instalasi',
      installed: 'Terpasang (Standalone)',
      installable: 'Siap dipasang',
      iosAvailable: 'Tersedia via Safari iOS',
      browserMode: 'Dibuka di browser',
      installHint: 'Tombol pasang otomatis muncul pada browser yang mendukung prompt instalasi PWA.',
      designTitle: 'Sistem Desain Dasar',
      designDesc: 'Palet warna dari docs/DESIGN.md dan uji interaksi komponen UI.',
      feedbackLabel: 'Uji komponen feedback (Toast & Dialog Konfirmasi):',
      testSuccessToast: 'Uji Toast Sukses',
      testErrorToast: 'Uji Toast Error',
      openConfirmDialog: 'Buka Dialog Konfirmasi',
      toastSuccessTitle: 'Notifikasi berhasil',
      toastSuccessDesc: 'Komponen Toast sukses berjalan dengan baik.',
      toastErrorTitle: 'Contoh pesan error',
      toastErrorDesc: 'Komponen Toast error menampilkan status dengan jelas.',
      dialogTitle: 'Contoh Dialog Konfirmasi',
      dialogDesc:
        'Dialog ini menggunakan elemen native <dialog> yang mendukung fokus keyboard dan tombol Escape.',
      dialogConfirm: 'Mengerti',
      dialogCancel: 'Tutup',
      dialogConfirmedTitle: 'Dialog dikonfirmasi',
      dialogConfirmedDesc: 'Tidak ada data yang diubah atau disimpan.',
    },
    auth: {
      loginTitle: 'Masuk',
      loginSubtitle: 'Halo! Selamat datang kembali',
      registerTitle: 'Buat Akun',
      registerSubtitle: 'Mulai bangun rutinitas harian terbaikmu',
      unconfiguredLoginNotice:
        'Supabase belum terhubung di environment ini. Tambahkan VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY (via Secrets / .env) dan jalankan supabase/schema.sql untuk mengaktifkan login cloud. Tanpa itu, kamu tetap bisa langsung memakai Mode Lokal.',
      unconfiguredRegisterNotice:
        'Supabase belum terhubung di environment ini. Tambahkan VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY (via Secrets / .env) dan jalankan supabase/schema.sql untuk mengaktifkan pendaftaran akun cloud.',
      nameLabel: 'Nama Lengkap',
      namePlaceholder: 'Nama lengkap kamu',
      emailLabel: 'Email',
      emailPlaceholder: 'Masukkan alamat email kamu',
      passwordLabel: 'Kata Sandi',
      passwordPlaceholder: 'Minimal 8 karakter',
      confirmPasswordLabel: 'Konfirmasi Kata Sandi',
      confirmPasswordPlaceholder: 'Ulangi kata sandi',
      loginSubmit: 'Masuk',
      registerSubmit: 'Daftar Sekarang',
      noAccount: 'Belum punya akun?',
      haveAccount: 'Sudah punya akun?',
      registerLink: 'Daftar',
      loginLink: 'Masuk',
      welcomeHeading: 'Selamat Datang',
      welcomeDesc: 'Masuk untuk melanjutkan jadwal, kebiasaan, dan fokus harianmu.',
      welcomeRegisterHeading: 'Mulai Hari Lebih Terarah',
      welcomeRegisterDesc: 'Buat akun untuk menyimpan aktivitas dan statistik aman di cloud.',
      welcomeTagline: 'Daily Life Organizer',
      rememberMe: 'Ingat email saya',
      forgotPassword: 'Lupa kata sandi?',
      resetSentNotice: 'Tautan reset kata sandi telah dikirim ke email kamu.',
      resetNeedEmail: 'Masukkan alamat email yang valid terlebih dahulu untuk reset kata sandi.',
      orContinueWith: 'atau',
      oauthUnavailable: 'Login dengan penyedia ini akan aktif setelah Supabase & OAuth provider dikonfigurasi.',
      showPassword: 'Tampilkan kata sandi',
      hidePassword: 'Sembunyikan kata sandi',
      localModeCta: 'Lanjut Mode Lokal',
      unconfiguredShort: 'Supabase belum terhubung — Mode Lokal tetap bisa langsung dipakai.',
    },
    pwa: {
      installApp: 'Pasang Aplikasi',
      installIOS: 'Pasang di iOS',
      offlineBanner: 'Mode Offline — Menampilkan data cache yang tersedia.',
      iosTitle: 'Pasang RUTIN di iPhone atau iPad',
      iosClose: 'Mengerti',
    },
    notFound: {
      title: 'Halaman tidak ditemukan',
      desc: 'Alamat yang Anda tuju tidak tersedia. Kembali ke Dashboard untuk melanjutkan navigasi.',
    },
  },
  en: {
    common: {
      skipToContent: 'Skip to main content',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
      searchPlaceholder: 'Search pages (e.g. Calendar, Notes)...',
      searchLabel: 'Search navigation pages',
      searchEmpty: 'No menu found for',
      signIn: 'Sign In',
      backToDashboard: 'Back to Dashboard',
      closeDialog: 'Close dialog',
      sidebarFooter: 'RUTIN · Daily Life Organizer',
      resetDefaults: 'Reset defaults',
      today: 'Today',
      prevMonth: 'Previous month',
      nextMonth: 'Next month',
      manage: 'Manage',
      open: 'Open',
      view: 'View',
    },
    nav: {
      dashboard: 'Dashboard',
      tasks: 'Activities',
      calendar: 'Calendar',
      habits: 'Habits',
      notes: 'Notes',
      statistics: 'Statistics',
      settings: 'Settings',
    },
    accessibility: {
      buttonLabel: 'Accessibility',
      title: 'Accessibility',
      subtitle: 'PREFERENCES SAVED AUTOMATICALLY',
      themeLabel: 'THEME',
      themeDark: 'DARK',
      themeLight: 'LIGHT',
      themeContrast: 'CONTRAST',
      fontSizeLabel: 'FONT SIZE',
      spacingLabel: 'SPACING',
      dyslexiaFont: 'Dyslexia-friendly font',
      reducedMotion: 'Reduced motion',
      colorblindMode: 'Colorblind mode',
      languageLabel: 'Select language',
      savedNotice: 'Preferences are saved automatically on this device.',
      resetSuccess: 'Accessibility preferences restored to defaults.',
    },
    dashboard: {
      subtitleSuffix: 'RUTIN foundation is ready',
      supabaseConfiguredTitle: 'Supabase connection configured',
      supabaseUnconfiguredTitle: 'Supabase is not configured yet',
      supabaseConfiguredDesc: 'Authentication and table queries will be enabled in the next phase.',
      supabaseUnconfiguredDesc:
        'Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file. No dummy records are displayed as database data.',
      supabaseButtonConfigured: 'View settings',
      supabaseButtonUnconfigured: 'Configure Supabase',
      summaryTotal: 'Total Activities',
      summaryCompleted: 'Completed',
      summaryHabits: 'Active Habits',
      summaryNotes: 'Personal Notes',
      noteNoDb: 'No database data yet',
      noteWaiting: 'Waiting for sync',
      notePhase3: 'Phase 3',
      todayTasksTitle: "Today's Activities",
      selectedDatePrefix: 'Selected date:',
      todayTasksEmptyTitle: 'No activities recorded yet',
      todayTasksEmptyDesc:
        'Add your first task using the quick-add bar above or open the Activities page.',
      todayTasksEmptyMeta: 'Stored locally in your browser until Supabase is configured.',
      calendarTitle: 'Calendar',
      calendarDesc: 'Pick a date to view day context.',
      habitsTitle: 'Habit Progress',
      habitsDesc: 'Track your daily consistency and streaks.',
      habitsEmptyTitle: 'No active habits yet',
      habitsEmptyDesc:
        'Create your first daily habit on the Habits page to start building streaks.',
      productivityTitle: 'Productivity Summary',
      productivityDesc: 'Calculated automatically from real completed activities.',
      productivityEmptyTitle: 'Waiting for activity data',
      productivityEmptyDesc:
        'Charts and metrics appear automatically once you add activities, habits, or focus sessions.',
      phase1Title: 'Local Storage Active',
      phase1Desc:
        'All productivity features work immediately on this device and can be backed up as JSON anytime.',
    },
    calendar: {
      title: 'Calendar',
      subtitle: 'Monthly schedule view with quick task creation on any selected date.',
      detailTitle: 'Date Details',
      emptyTitle: 'No scheduled items',
      emptyDesc:
        'No activities are scheduled on this date yet. Add a task using the input above.',
    },
    tasks: {
      title: 'Activities',
      subtitle: 'Daily task management organized by category, time, priority, and status.',
      emptyTitle: 'No activities yet',
      emptyDesc:
        'Add daily tasks with category, schedule, priority, and status in List or Board view.',
      emptyMeta: 'Local storage active · Ready for Supabase sync later',
    },
    habits: {
      title: 'Habits',
      subtitle: 'Record and monitor daily habit consistency.',
      emptyTitle: 'No active habits yet',
      emptyDesc:
        'Create a habit above and check it off daily to build your best streak.',
      emptyMeta: 'Local storage active',
    },
    notes: {
      title: 'Notes',
      subtitle: 'Structured personal notes with quick search and pinning.',
      emptyTitle: 'No notes saved yet',
      emptyDesc:
        'Click New Note to start writing ideas, study summaries, or daily reflections.',
      emptyMeta: 'Local storage active',
    },
    statistics: {
      title: 'Statistics',
      subtitle: 'Daily and weekly productivity summaries derived from your real records.',
      emptyTitle: 'No statistics available yet',
      emptyDesc:
        'Add activities, habits, or complete focus sessions to see your 7-day progress charts.',
      emptyMeta: 'Local storage active · 0 records',
    },
    settings: {
      title: 'Settings',
      subtitle: 'Accessibility preferences, local data backup, Supabase config, and PWA status.',
      supabaseTitle: 'Supabase Configuration',
      supabaseDesc: 'The app only reads client-safe public keys from environment variables.',
      supabaseReady: 'Ready to connect to Supabase project',
      supabaseMissing: 'Not configured yet',
      supabaseMissingDesc:
        'Add the variables below to your root .env file and restart the dev server.',
      supabaseHostPrefix: 'Host:',
      envValidPrefix: 'Valid',
      envMissing: 'Missing',
      envHidden: 'Configured (hidden)',
      serviceRoleWarning: 'Never place the service_role key in frontend code.',
      pwaTitle: 'Progressive Web App (PWA) Foundation',
      pwaDesc: 'Manifest, 192px/512px/maskable/iOS icons, service worker, and connectivity detection.',
      networkStatus: 'Network Status',
      online: 'Online',
      offline: 'Offline',
      installStatus: 'Install Status',
      installed: 'Installed (Standalone)',
      installable: 'Ready to install',
      iosAvailable: 'Available via iOS Safari',
      browserMode: 'Running in browser',
      installHint: 'The install button appears automatically on browsers supporting PWA install prompts.',
      designTitle: 'Base Design System',
      designDesc: 'Color palette from docs/DESIGN.md and UI component feedback test.',
      feedbackLabel: 'Test feedback components (Toast & Confirm Dialog):',
      testSuccessToast: 'Test Success Toast',
      testErrorToast: 'Test Error Toast',
      openConfirmDialog: 'Open Confirm Dialog',
      toastSuccessTitle: 'Success notification',
      toastSuccessDesc: 'The success toast component is working properly.',
      toastErrorTitle: 'Sample error message',
      toastErrorDesc: 'The error toast displays status clearly.',
      dialogTitle: 'Sample Confirmation Dialog',
      dialogDesc:
        'This dialog uses the native <dialog> element with keyboard focus and Escape key support.',
      dialogConfirm: 'Got it',
      dialogCancel: 'Close',
      dialogConfirmedTitle: 'Dialog confirmed',
      dialogConfirmedDesc: 'No data was modified or stored.',
    },
    auth: {
      loginTitle: 'Login',
      loginSubtitle: 'Hello! Welcome back',
      registerTitle: 'Sign Up',
      registerSubtitle: 'Start building your best daily routine',
      unconfiguredLoginNotice:
        'Supabase is not connected in this environment yet. Add VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY (via Secrets / .env) and run supabase/schema.sql to enable cloud sign-in. You can still use Local Mode right away.',
      unconfiguredRegisterNotice:
        'Supabase is not connected in this environment yet. Add VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY (via Secrets / .env) and run supabase/schema.sql to enable cloud sign-up.',
      nameLabel: 'Full Name',
      namePlaceholder: 'Enter your full name',
      emailLabel: 'Email',
      emailPlaceholder: 'Enter Your Email Address',
      passwordLabel: 'Password',
      passwordPlaceholder: 'At least 8 characters',
      confirmPasswordLabel: 'Confirm Password',
      confirmPasswordPlaceholder: 'Repeat password',
      loginSubmit: 'Login',
      registerSubmit: 'Create Account',
      noAccount: "Don't have an account?",
      haveAccount: 'Already have an account?',
      registerLink: 'Sign up',
      loginLink: 'Login',
      welcomeHeading: 'Welcome',
      welcomeDesc: 'Create an account to organize your day and stay consistent.',
      welcomeRegisterHeading: 'Join RUTIN',
      welcomeRegisterDesc: 'Build better habits, track tasks, and keep notes synced securely.',
      welcomeTagline: 'Daily Life Organizer',
      rememberMe: 'Remember me',
      forgotPassword: 'Forgot Password?',
      resetSentNotice: 'Password reset link has been sent to your email.',
      resetNeedEmail: 'Enter a valid email address first to reset your password.',
      orContinueWith: 'or',
      oauthUnavailable: 'Social sign-in becomes active once Supabase & the OAuth provider are configured.',
      showPassword: 'Show password',
      hidePassword: 'Hide password',
      localModeCta: 'Continue in Local Mode',
      unconfiguredShort: 'Supabase is not connected yet — Local Mode is ready to use.',
    },
    pwa: {
      installApp: 'Install App',
      installIOS: 'Install on iOS',
      offlineBanner: 'Offline Mode — Showing cached data.',
      iosTitle: 'Install RUTIN on iPhone or iPad',
      iosClose: 'Got it',
    },
    notFound: {
      title: 'Page not found',
      desc: 'The address you requested is unavailable. Return to Dashboard to continue.',
    },
  },
  zh: {
    common: {
      skipToContent: '跳转到主要内容',
      openMenu: '打开导航菜单',
      closeMenu: '关闭导航菜单',
      searchPlaceholder: '搜索菜单（例如：日历、笔记）...',
      searchLabel: '搜索导航页面',
      searchEmpty: '未找到匹配的菜单：',
      signIn: '登录',
      backToDashboard: '返回仪表盘',
      closeDialog: '关闭对话框',
      sidebarFooter: 'RUTIN · Daily Life Organizer',
      resetDefaults: '恢复默认',
      today: '今天',
      prevMonth: '上个月',
      nextMonth: '下个月',
      manage: '管理',
      open: '打开',
      view: '查看',
    },
    nav: {
      dashboard: '仪表盘',
      tasks: '活动',
      calendar: '日历',
      habits: '习惯',
      notes: '笔记',
      statistics: '统计',
      settings: '设置',
    },
    accessibility: {
      buttonLabel: '无障碍',
      title: '无障碍',
      subtitle: '偏好设置已自动保存',
      themeLabel: '主题',
      themeDark: '深色',
      themeLight: '浅色',
      themeContrast: '高对比度',
      fontSizeLabel: '字体大小',
      spacingLabel: '行间距',
      dyslexiaFont: '阅读友好字体',
      reducedMotion: '减少动态效果',
      colorblindMode: '色盲友好模式',
      languageLabel: '选择语言',
      savedNotice: '偏好设置已自动保存在此设备上。',
      resetSuccess: '无障碍偏好已恢复默认设置。',
    },
    dashboard: {
      subtitleSuffix: 'RUTIN 基础架构已就绪',
      supabaseConfiguredTitle: 'Supabase 连接已配置',
      supabaseUnconfiguredTitle: 'Supabase 尚未配置',
      supabaseConfiguredDesc: '身份验证与数据表查询将在下一阶段启用。',
      supabaseUnconfiguredDesc:
        '请在 .env 文件中填写 VITE_SUPABASE_URL 与 VITE_SUPABASE_ANON_KEY。页面不会显示伪造的数据库示例数据。',
      supabaseButtonConfigured: '查看设置',
      supabaseButtonUnconfigured: '配置 Supabase',
      summaryTotal: '总活动数',
      summaryCompleted: '已完成',
      summaryHabits: '进行中习惯',
      summaryNotes: '个人笔记',
      noteNoDb: '暂无数据库数据',
      noteWaiting: '等待同步',
      notePhase3: '第 3 阶段',
      todayTasksTitle: '今日活动',
      selectedDatePrefix: '已选日期：',
      todayTasksEmptyTitle: '暂无活动记录',
      todayTasksEmptyDesc: '可通过上方快速添加栏或前往“活动”页面添加你的第一条任务。',
      todayTasksEmptyMeta: '在配置 Supabase 前，数据将保存在本地浏览器中。',
      calendarTitle: '日历',
      calendarDesc: '选择日期查看当日信息。',
      habitsTitle: '习惯进度',
      habitsDesc: '追踪你的每日坚持情况与连续天数。',
      habitsEmptyTitle: '暂无进行中的习惯',
      habitsEmptyDesc: '前往“习惯”页面添加每日习惯，开始记录连续打卡。',
      productivityTitle: '效率概览',
      productivityDesc: '根据真实活动完成记录自动计算。',
      productivityEmptyTitle: '等待活动数据',
      productivityEmptyDesc: '添加活动、习惯或完成专注计时后，将自动生成图表与指标。',
      phase1Title: '本地存储已启用',
      phase1Desc: '所有效率功能现已可在本地直接使用，并支持随时导出 JSON 备份。',
    },
    calendar: {
      title: '日历',
      subtitle: '月度日程视图，支持在选定日期直接快速添加任务。',
      detailTitle: '日期详情',
      emptyTitle: '暂无日程',
      emptyDesc: '此日期尚无安排。可在上方输入框中快速添加任务。',
    },
    tasks: {
      title: '活动',
      subtitle: '按分类、时间、优先级和状态管理日常任务。',
      emptyTitle: '暂无活动',
      emptyDesc: '在列表或看板视图中添加包含分类、时间、优先级与状态的日常任务。',
      emptyMeta: '本地存储已启用 · 支持后续同步 Supabase',
    },
    habits: {
      title: '习惯',
      subtitle: '记录并追踪每日习惯的连续性。',
      emptyTitle: '暂无进行中的习惯',
      emptyDesc: '在上方创建习惯并每日打卡，累积你的最佳连续记录。',
      emptyMeta: '本地存储已启用',
    },
    notes: {
      title: '笔记',
      subtitle: '支持快速搜索与置顶的个人结构化笔记。',
      emptyTitle: '暂无笔记',
      emptyDesc: '点击“新建笔记”开始记录想法、学习总结或每日日记。',
      emptyMeta: '本地存储已启用',
    },
    statistics: {
      title: '统计',
      subtitle: '基于真实记录生成的每日与每周效率摘要。',
      emptyTitle: '暂无统计数据',
      emptyDesc: '添加活动、习惯或完成专注计时后，将显示最近 7 天的进度图表。',
      emptyMeta: '本地存储已启用 · 0 条记录',
    },
    settings: {
      title: '设置',
      subtitle: '无障碍偏好、本地数据备份、Supabase 配置与 PWA 状态。',
      supabaseTitle: 'Supabase 配置',
      supabaseDesc: '应用仅从环境变量读取客户端可公开的密钥。',
      supabaseReady: '已准备连接 Supabase 项目',
      supabaseMissing: '尚未配置',
      supabaseMissingDesc: '请在项目根目录的 .env 文件中添加以下变量并重启开发服务器。',
      supabaseHostPrefix: '主机：',
      envValidPrefix: '有效',
      envMissing: '未填写',
      envHidden: '已配置（已隐藏）',
      serviceRoleWarning: '切勿在前端代码中使用 service_role 密钥。',
      pwaTitle: '渐进式 Web 应用（PWA）基础',
      pwaDesc: '包含 Manifest、192/512/可遮罩/iOS 图标、Service Worker 与离线检测。',
      networkStatus: '网络状态',
      online: '在线',
      offline: '离线',
      installStatus: '安装状态',
      installed: '已安装（独立窗口）',
      installable: '可安装',
      iosAvailable: '可通过 iOS Safari 添加',
      browserMode: '浏览器运行中',
      installHint: '在支持 PWA 安装提示的浏览器中将自动显示安装按钮。',
      designTitle: '基础设计系统',
      designDesc: '来自 docs/DESIGN.md 的配色方案与反馈组件测试。',
      feedbackLabel: '测试反馈组件（通知与确认框）：',
      testSuccessToast: '测试成功通知',
      testErrorToast: '测试错误通知',
      openConfirmDialog: '打开确认对话框',
      toastSuccessTitle: '操作成功',
      toastSuccessDesc: '成功通知组件运行正常。',
      toastErrorTitle: '示例错误通知',
      toastErrorDesc: '错误通知能够清晰展示状态。',
      dialogTitle: '示例确认对话框',
      dialogDesc: '此对话框使用原生 <dialog> 元素，支持键盘焦点和 Esc 键关闭。',
      dialogConfirm: '知道了',
      dialogCancel: '关闭',
      dialogConfirmedTitle: '已确认对话框',
      dialogConfirmedDesc: '未修改或保存任何数据。',
    },
    auth: {
      loginTitle: '登录',
      loginSubtitle: '你好！欢迎回来',
      registerTitle: '创建账号',
      registerSubtitle: '开启更高效的每日计划与习惯管理',
      unconfiguredLoginNotice:
        '当前环境尚未连接 Supabase。请通过 Secrets / .env 配置 VITE_SUPABASE_URL 与 VITE_SUPABASE_ANON_KEY 并运行 supabase/schema.sql 以启用云端登录。未配置时可直接使用本地模式。',
      unconfiguredRegisterNotice:
        '当前环境尚未连接 Supabase。请通过 Secrets / .env 配置 VITE_SUPABASE_URL 与 VITE_SUPABASE_ANON_KEY 并运行 supabase/schema.sql 以启用云端注册。',
      nameLabel: '姓名',
      namePlaceholder: '请输入姓名',
      emailLabel: '邮箱',
      emailPlaceholder: '请输入你的邮箱地址',
      passwordLabel: '密码',
      passwordPlaceholder: '至少 8 个字符',
      confirmPasswordLabel: '确认密码',
      confirmPasswordPlaceholder: '再次输入密码',
      loginSubmit: '登录',
      registerSubmit: '注册',
      noAccount: '还没有账号？',
      haveAccount: '已有账号？',
      registerLink: '去注册',
      loginLink: '去登录',
      welcomeHeading: '欢迎使用',
      welcomeDesc: '登录即可跨设备同步你的日程、习惯与专注记录。',
      welcomeRegisterHeading: '加入 RUTIN',
      welcomeRegisterDesc: '创建账号，将你的日常计划与笔记安全保存在云端。',
      welcomeTagline: 'Daily Life Organizer',
      rememberMe: '记住我的邮箱',
      forgotPassword: '忘记密码？',
      resetSentNotice: '重置密码链接已发送到你的邮箱。',
      resetNeedEmail: '请先输入有效的邮箱地址以重置密码。',
      orContinueWith: '或',
      oauthUnavailable: '配置 Supabase 与 OAuth 提供商后即可使用第三方登录。',
      showPassword: '显示密码',
      hidePassword: '隐藏密码',
      localModeCta: '继续使用本地模式',
      unconfiguredShort: 'Supabase 尚未连接 — 可直接使用本地模式。',
    },
    pwa: {
      installApp: '安装应用',
      installIOS: '在 iOS 安装',
      offlineBanner: '离线模式 — 当前显示缓存数据。',
      iosTitle: '在 iPhone 或 iPad 上安装 RUTIN',
      iosClose: '知道了',
    },
    notFound: {
      title: '页面未找到',
      desc: '您访问的地址不存在，请返回仪表盘继续使用。',
    },
  },
  ...ASIAN_TRANSLATIONS,
  ...GLOBAL_TRANSLATIONS,
};
