import type { LucideIcon } from 'lucide-react';
import {
  BarChart3,
  Calendar,
  CheckSquare,
  LayoutDashboard,
  NotebookPen,
  Repeat,
  Settings,
} from 'lucide-react';
import type { Translations } from '../../features/preferences/i18n';

export interface NavItem {
  path: string;
  labelKey: keyof Translations['nav'];
  icon: LucideIcon;
  keywords: string[];
}

export const MAIN_NAV_ITEMS: NavItem[] = [
  {
    path: '/',
    labelKey: 'dashboard',
    icon: LayoutDashboard,
    keywords: ['beranda', 'ringkasan', 'overview', 'dashboard', 'home', '仪表盘'],
  },
  {
    path: '/aktivitas',
    labelKey: 'tasks',
    icon: CheckSquare,
    keywords: ['tugas', 'task', 'aktivitas', 'activities', 'kegiatan', '活动'],
  },
  {
    path: '/kalender',
    labelKey: 'calendar',
    icon: Calendar,
    keywords: ['kalender', 'calendar', 'tanggal', 'jadwal', '日历'],
  },
  {
    path: '/kebiasaan',
    labelKey: 'habits',
    icon: Repeat,
    keywords: ['kebiasaan', 'habit', 'habits', 'rutinitas', '习惯'],
  },
  {
    path: '/catatan',
    labelKey: 'notes',
    icon: NotebookPen,
    keywords: ['catatan', 'notes', 'memo', 'jurnal', '笔记'],
  },
  {
    path: '/statistik',
    labelKey: 'statistics',
    icon: BarChart3,
    keywords: ['statistik', 'statistics', 'laporan', 'stats', '统计'],
  },
  {
    path: '/pengaturan',
    labelKey: 'settings',
    icon: Settings,
    keywords: ['pengaturan', 'settings', 'supabase', 'pwa', 'akun', '设置'],
  },
];
