import type { LanguageCode } from '../preferences/types';
import { EXTRA_WORKSPACE_LABELS } from './labelsExtra';

export interface WorkspaceLabels {
  localModeNotice: string;
  loadSample: string;
  sampleLoadedToast: string;
  clearData: string;
  clearConfirmTitle: string;
  clearConfirmDesc: string;
  dataClearedToast: string;
  exportJson: string;
  importJson: string;
  importSuccess: string;
  importFailed: string;
  quickAddPlaceholder: string;
  quickAddBtn: string;
  focusTitle: string;
  focusMode: string;
  breakMode: string;
  shortFocus: string;
  start: string;
  pause: string;
  reset: string;
  focusDoneToast: string;
  focusTodayLabel: string;
  addTask: string;
  editTask: string;
  save: string;
  cancel: string;
  delete: string;
  titleLabel: string;
  descLabel: string;
  dateLabel: string;
  startTimeLabel: string;
  endTimeLabel: string;
  categoryLabel: string;
  priorityLabel: string;
  statusLabel: string;
  all: string;
  listView: string;
  boardView: string;
  searchTasks: string;
  manageCategories: string;
  newCategoryPlaceholder: string;
  addCategory: string;
  noCategory: string;
  addHabit: string;
  habitName: string;
  habitFreq: string;
  daily: string;
  weekly: string;
  streak: string;
  bestStreak: string;
  last7Days: string;
  newNote: string;
  searchNotes: string;
  noteTitlePlaceholder: string;
  noteContentPlaceholder: string;
  saved: string;
  words: string;
  pin: string;
  unpin: string;
  emptyNotes: string;
  chart7DaysTitle: string;
  chart7DaysDesc: string;
  chartCategoriesTitle: string;
  chartFocusTitle: string;
  totalFocusSessions: string;
  totalFocusMinutes: string;
  habitConsistency: string;
  minutes: string;
  sessions: string;
  days: string;
  commandPlaceholder: string;
  pagesGroup: string;
  tasksGroup: string;
  habitsGroup: string;
  notesGroup: string;
  quickActionsGroup: string;
  commandHint: string;
  noResults: string;
  addTaskOnDate: string;
}

export const WORKSPACE_LABELS: Record<LanguageCode, WorkspaceLabels> = {
  id: {
    localModeNotice: 'Penyimpanan lokal aktif — data tersimpan aman di perangkat ini.',
    loadSample: 'Muat Contoh Rutinitas',
    sampleLoadedToast: 'Contoh rutinitas lokal dimuat. Anda bebas mengubah atau menghapusnya.',
    clearData: 'Hapus Semua Data',
    clearConfirmTitle: 'Hapus seluruh data lokal?',
    clearConfirmDesc:
      'Semua aktivitas, kebiasaan, catatan, dan riwayat fokus di perangkat ini akan dihapus permanen.',
    dataClearedToast: 'Seluruh data lokal telah dikosongkan.',
    exportJson: 'Ekspor Backup JSON',
    importJson: 'Impor Backup JSON',
    importSuccess: 'Backup JSON berhasil dipulihkan.',
    importFailed: 'File JSON tidak valid atau format tidak sesuai.',
    quickAddPlaceholder: 'Tambah aktivitas cepat untuk hari ini...',
    quickAddBtn: 'Tambah',
    focusTitle: 'Timer Fokus',
    focusMode: 'Fokus 25m',
    shortFocus: 'Ringkas 15m',
    breakMode: 'Istirahat 5m',
    start: 'Mulai',
    pause: 'Jeda',
    reset: 'Reset',
    focusDoneToast: 'Sesi fokus selesai dan tercatat di Statistik!',
    focusTodayLabel: 'Fokus hari ini',
    addTask: 'Tambah Aktivitas',
    editTask: 'Edit Aktivitas',
    save: 'Simpan',
    cancel: 'Batal',
    delete: 'Hapus',
    titleLabel: 'Judul',
    descLabel: 'Deskripsi',
    dateLabel: 'Tanggal',
    startTimeLabel: 'Mulai',
    endTimeLabel: 'Selesai',
    categoryLabel: 'Kategori',
    priorityLabel: 'Prioritas',
    statusLabel: 'Status',
    all: 'Semua',
    listView: 'Daftar',
    boardView: 'Papan',
    searchTasks: 'Cari aktivitas...',
    manageCategories: 'Kelola Kategori',
    newCategoryPlaceholder: 'Nama kategori baru...',
    addCategory: 'Tambah',
    noCategory: 'Tanpa kategori',
    addHabit: 'Tambah Kebiasaan',
    habitName: 'Nama Kebiasaan',
    habitFreq: 'Frekuensi',
    daily: 'Harian',
    weekly: 'Mingguan',
    streak: 'Beruntun',
    bestStreak: 'Terbaik',
    last7Days: '7 Hari Terakhir',
    newNote: 'Catatan Baru',
    searchNotes: 'Cari catatan...',
    noteTitlePlaceholder: 'Judul catatan...',
    noteContentPlaceholder: 'Mulai menulis ide, rencana, atau refleksi harian Anda...',
    saved: 'Tersimpan otomatis',
    words: 'kata',
    pin: 'Sematkan',
    unpin: 'Lepas semat',
    emptyNotes: 'Pilih catatan atau buat catatan baru untuk mulai menulis.',
    chart7DaysTitle: 'Aktivitas Selesai (7 Hari Terakhir)',
    chart7DaysDesc: 'Jumlah tugas yang diselesaikan per hari.',
    chartCategoriesTitle: 'Distribusi Kategori',
    chartFocusTitle: 'Ringkasan Sesi Fokus',
    totalFocusSessions: 'Total sesi fokus',
    totalFocusMinutes: 'Total menit fokus',
    habitConsistency: 'Konsistensi kebiasaan 7 hari',
    minutes: 'mnt',
    sessions: 'sesi',
    days: 'hari',
    commandPlaceholder: 'Cari menu, aktivitas, kebiasaan, atau catatan...',
    pagesGroup: 'Navigasi',
    tasksGroup: 'Aktivitas',
    habitsGroup: 'Kebiasaan',
    notesGroup: 'Catatan',
    quickActionsGroup: 'Aksi Cepat',
    commandHint: 'Tekan Esc untuk menutup',
    noResults: 'Tidak ada hasil yang cocok.',
    addTaskOnDate: 'Tambah di tanggal ini',
  },
  en: {
    localModeNotice: 'Local storage active — your data stays safely on this device.',
    loadSample: 'Load Sample Routine',
    sampleLoadedToast: 'Sample local routine loaded. Feel free to edit or clear it anytime.',
    clearData: 'Clear All Data',
    clearConfirmTitle: 'Delete all local data?',
    clearConfirmDesc:
      'All activities, habits, notes, and focus sessions stored on this device will be permanently removed.',
    dataClearedToast: 'All local data has been cleared.',
    exportJson: 'Export JSON Backup',
    importJson: 'Import JSON Backup',
    importSuccess: 'JSON backup restored successfully.',
    importFailed: 'Invalid JSON file or unsupported format.',
    quickAddPlaceholder: 'Quick add an activity for today...',
    quickAddBtn: 'Add',
    focusTitle: 'Focus Timer',
    focusMode: 'Focus 25m',
    shortFocus: 'Short 15m',
    breakMode: 'Break 5m',
    start: 'Start',
    pause: 'Pause',
    reset: 'Reset',
    focusDoneToast: 'Focus session completed and logged to Statistics!',
    focusTodayLabel: 'Focus today',
    addTask: 'Add Activity',
    editTask: 'Edit Activity',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    titleLabel: 'Title',
    descLabel: 'Description',
    dateLabel: 'Date',
    startTimeLabel: 'Start',
    endTimeLabel: 'End',
    categoryLabel: 'Category',
    priorityLabel: 'Priority',
    statusLabel: 'Status',
    all: 'All',
    listView: 'List',
    boardView: 'Board',
    searchTasks: 'Search activities...',
    manageCategories: 'Manage Categories',
    newCategoryPlaceholder: 'New category name...',
    addCategory: 'Add',
    noCategory: 'Uncategorized',
    addHabit: 'Add Habit',
    habitName: 'Habit Name',
    habitFreq: 'Frequency',
    daily: 'Daily',
    weekly: 'Weekly',
    streak: 'Streak',
    bestStreak: 'Best',
    last7Days: 'Last 7 Days',
    newNote: 'New Note',
    searchNotes: 'Search notes...',
    noteTitlePlaceholder: 'Note title...',
    noteContentPlaceholder: 'Start writing ideas, plans, or daily reflections...',
    saved: 'Auto-saved',
    words: 'words',
    pin: 'Pin',
    unpin: 'Unpin',
    emptyNotes: 'Select a note or create a new one to start writing.',
    chart7DaysTitle: 'Completed Activities (Last 7 Days)',
    chart7DaysDesc: 'Number of completed tasks per day.',
    chartCategoriesTitle: 'Category Distribution',
    chartFocusTitle: 'Focus Session Summary',
    totalFocusSessions: 'Total focus sessions',
    totalFocusMinutes: 'Total focus minutes',
    habitConsistency: '7-day habit consistency',
    minutes: 'min',
    sessions: 'sessions',
    days: 'days',
    commandPlaceholder: 'Search pages, activities, habits, or notes...',
    pagesGroup: 'Navigation',
    tasksGroup: 'Activities',
    habitsGroup: 'Habits',
    notesGroup: 'Notes',
    quickActionsGroup: 'Quick Actions',
    commandHint: 'Press Esc to close',
    noResults: 'No matching results.',
    addTaskOnDate: 'Add on this date',
  },
  zh: {
    localModeNotice: '本地存储已启用 — 数据安全保存在当前设备中。',
    loadSample: '载入示例日常',
    sampleLoadedToast: '已载入本地示例日常，您可以随时编辑或清空。',
    clearData: '清空所有数据',
    clearConfirmTitle: '确认删除所有本地数据？',
    clearConfirmDesc: '当前设备上保存的所有活动、习惯、笔记和专注记录将被永久删除。',
    dataClearedToast: '已清空所有本地数据。',
    exportJson: '导出 JSON 备份',
    importJson: '导入 JSON 备份',
    importSuccess: 'JSON 备份已成功恢复。',
    importFailed: '无效的 JSON 文件或格式不匹配。',
    quickAddPlaceholder: '快速添加今天的活动...',
    quickAddBtn: '添加',
    focusTitle: '专注计时器',
    focusMode: '专注 25分钟',
    shortFocus: '短时 15分钟',
    breakMode: '休息 5分钟',
    start: '开始',
    pause: '暂停',
    reset: '重置',
    focusDoneToast: '专注时段已完成并记录到统计！',
    focusTodayLabel: '今日专注',
    addTask: '添加活动',
    editTask: '编辑活动',
    save: '保存',
    cancel: '取消',
    delete: '删除',
    titleLabel: '标题',
    descLabel: '描述',
    dateLabel: '日期',
    startTimeLabel: '开始时间',
    endTimeLabel: '结束时间',
    categoryLabel: '分类',
    priorityLabel: '优先级',
    statusLabel: '状态',
    all: '全部',
    listView: '列表',
    boardView: '看板',
    searchTasks: '搜索活动...',
    manageCategories: '管理分类',
    newCategoryPlaceholder: '新分类名称...',
    addCategory: '添加',
    noCategory: '未分类',
    addHabit: '添加习惯',
    habitName: '习惯名称',
    habitFreq: '频率',
    daily: '每日',
    weekly: '每周',
    streak: '连续',
    bestStreak: '最佳',
    last7Days: '最近 7 天',
    newNote: '新建笔记',
    searchNotes: '搜索笔记...',
    noteTitlePlaceholder: '笔记标题...',
    noteContentPlaceholder: '开始记录想法、计划或每日反思...',
    saved: '已自动保存',
    words: '词',
    pin: '置顶',
    unpin: '取消置顶',
    emptyNotes: '选择一篇笔记或新建笔记开始书写。',
    chart7DaysTitle: '最近 7 天完成活动',
    chart7DaysDesc: '每日完成的任务数量。',
    chartCategoriesTitle: '分类分布',
    chartFocusTitle: '专注记录概览',
    totalFocusSessions: '累计专注次数',
    totalFocusMinutes: '累计专注分钟',
    habitConsistency: '7 天习惯完成率',
    minutes: '分钟',
    sessions: '次',
    days: '天',
    commandPlaceholder: '搜索页面、活动、习惯或笔记...',
    pagesGroup: '导航',
    tasksGroup: '活动',
    habitsGroup: '习惯',
    notesGroup: '笔记',
    quickActionsGroup: '快捷操作',
    commandHint: '按 Esc 关闭',
    noResults: '未找到匹配结果。',
    addTaskOnDate: '在此日期添加',
  },
  ...EXTRA_WORKSPACE_LABELS,
};
