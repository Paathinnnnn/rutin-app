import type { CategoryRecord, TaskPriority, TaskRecord } from '../../types/database';
import type { LanguageCode } from '../preferences/types';
import { computeHabitStreak } from './analytics';
import type { CreateTaskInput, WorkspaceData } from './types';

export interface RoutineScoreBreakdown {
  /** Weighted total score from 0 to 100. */
  total: number;
  /** Letter grade reflecting daily execution quality. */
  grade: 'A' | 'B' | 'C' | 'D' | '-';
  /** Task completion contribution (0–40). */
  taskScore: number;
  /** Habit consistency contribution (0–30). */
  habitScore: number;
  /** Focus minutes contribution (0–20, full credit at 50 min/day). */
  focusScore: number;
  /** Daily planning & note reflection contribution (0–10). */
  planScore: number;
  todayTasksCount: number;
  todayTasksDone: number;
  overdueCount: number;
  activeHabitsCount: number;
  habitsDoneToday: number;
  focusMinutesToday: number;
}

export interface SmartInsight {
  id: string;
  tone: 'success' | 'warning' | 'info';
  title: string;
  description: string;
}

export interface RoutineTemplate {
  id: string;
  label: Record<LanguageCode, string>;
  description: Record<LanguageCode, string>;
  items: Array<{
    title: string;
    start_time: string;
    end_time: string;
    priority: TaskPriority;
    categoryHint: string;
  }>;
}

export const ROUTINE_TEMPLATES: RoutineTemplate[] = [
  {
    id: 'morning-boost',
    label: {
      id: 'Pagi Produktif',
      en: 'Productive Morning',
      ms: 'Pagi Produktif',
      zh: '高效清晨',
      ja: '生産的な朝',
      ko: '생산적인 아침',
      es: 'Mañana productiva',
      fr: 'Matin productif',
    },
    description: {
      id: '3 aktivitas awal hari untuk energi & fokus optimal.',
      en: '3 starter tasks for morning energy and focus.',
      ms: '3 aktiviti awal hari untuk tenaga & fokus optimum.',
      zh: '开启清晨活力与专注的 3 项任务。',
      ja: '朝のエネルギーと集中力を高める3つのタスク。',
      ko: '아침 활력과 집중을 위한 3가지 활동.',
      es: '3 tareas iniciales para energía y enfoque.',
      fr: '3 tâches matinales pour bien démarrer.',
    },
    items: [
      {
        title: 'Olahraga ringan & peregangan 20 menit',
        start_time: '06:30',
        end_time: '06:50',
        priority: 'Medium',
        categoryHint: 'olahraga',
      },
      {
        title: 'Tentukan 3 prioritas utama hari ini',
        start_time: '07:30',
        end_time: '07:45',
        priority: 'High',
        categoryHint: 'pribadi',
      },
      {
        title: 'Deep work sesi pertama (tanpa distraksi)',
        start_time: '08:00',
        end_time: '09:00',
        priority: 'High',
        categoryHint: 'pekerjaan',
      },
    ],
  },
  {
    id: 'study-sprint',
    label: {
      id: 'Sesi Belajar Ujian',
      en: 'Study Sprint',
      ms: 'Sesi Belajar Ujian',
      zh: '备考冲刺',
      ja: '集中学習スプリント',
      ko: '집중 학습 스프린트',
      es: 'Sesión de estudio',
      fr: 'Sprint de révision',
    },
    description: {
      id: 'Blok belajar terstruktur dengan istirahat & review.',
      en: 'Structured study blocks with review and break.',
      ms: 'Blok belajar teratur dengan rehat & ulang kaji.',
      zh: '含复习与休息的结构化学习时段。',
      ja: '復習と休憩を含む計画的な学習ブロック。',
      ko: '복습과 휴식이 포함된 체계적 학습 블록.',
      es: 'Bloques de estudio con repaso y pausa.',
      fr: 'Blocs de révision structurés avec pause.',
    },
    items: [
      {
        title: 'Ringkas materi inti & buat poin kunci',
        start_time: '15:00',
        end_time: '15:45',
        priority: 'High',
        categoryHint: 'sekolah',
      },
      {
        title: 'Latihan soal & evaluasi kesalahan',
        start_time: '16:00',
        end_time: '16:45',
        priority: 'High',
        categoryHint: 'sekolah',
      },
      {
        title: 'Istirahat & hidrasi sebelum sesi malam',
        start_time: '16:45',
        end_time: '17:00',
        priority: 'Low',
        categoryHint: 'pribadi',
      },
    ],
  },
  {
    id: 'evening-reset',
    label: {
      id: 'Reset Malam',
      en: 'Evening Reset',
      ms: 'Reset Malam',
      zh: '晚间复盘',
      ja: '夜のリセット',
      ko: '저녁 리셋',
      es: 'Cierre de día',
      fr: 'Bilan du soir',
    },
    description: {
      id: 'Tutup hari dengan tenang dan siapkan jadwal besok.',
      en: 'Wrap up calmly and prepare tomorrow.',
      ms: 'Tutup hari dengan tenang dan sedia jadual esok.',
      zh: '从容总结今日并规划明日。',
      ja: '落ち着いて1日を終え、明日の予定を準備します。',
      ko: '차분히 하루를 마무리하고 내일을 준비하세요.',
      es: 'Cierra el día con calma y prepara mañana.',
      fr: 'Clôturez calmement et préparez demain.',
    },
    items: [
      {
        title: 'Rapikan meja kerja & tas sekolah',
        start_time: '20:00',
        end_time: '20:15',
        priority: 'Low',
        categoryHint: 'pribadi',
      },
      {
        title: 'Evaluasi progres & jurnal singkat',
        start_time: '20:30',
        end_time: '20:45',
        priority: 'Medium',
        categoryHint: 'ibadah',
      },
      {
        title: 'Siapkan agenda untuk esok pagi',
        start_time: '20:45',
        end_time: '21:00',
        priority: 'Medium',
        categoryHint: 'pribadi',
      },
    ],
  },
];

/**
 * Resolves template items into concrete CreateTaskInput records mapped against
 * the user's real category list by name hint (falling back to the first category).
 */
export function instantiateRoutineTemplate(
  template: RoutineTemplate,
  targetDateIso: string,
  categories: CategoryRecord[]
): CreateTaskInput[] {
  return template.items.map((item) => {
    const matched = categories.find((c) =>
      c.name.toLowerCase().includes(item.categoryHint.toLowerCase())
    );
    return {
      title: item.title,
      task_date: targetDateIso,
      start_time: item.start_time,
      end_time: item.end_time,
      priority: item.priority,
      status: 'Pending',
      category_id: matched?.id ?? categories[0]?.id ?? null,
    };
  });
}

/**
 * Calculates a weighted daily Routine Score (0–100):
 * - Tasks completed today: 40 pts
 * - Habits completed today: 30 pts
 * - Focus sessions today (50 min target): 20 pts
 * - Planning / reflection bonus: 10 pts
 */
export function computeRoutineScore(
  data: WorkspaceData,
  todayIso: string
): RoutineScoreBreakdown {
  const todayTasks = data.tasks.filter((t) => t.task_date === todayIso && t.status !== 'Cancelled');
  const todayTasksDone = todayTasks.filter((t) => t.status === 'Completed').length;
  const overdueCount = data.tasks.filter(
    (t) => t.task_date < todayIso && t.status !== 'Completed' && t.status !== 'Cancelled'
  ).length;

  const activeHabits = data.habits.filter((h) => h.is_active);
  const habitsDoneToday = activeHabits.filter((h) =>
    data.habitLogs.some((l) => l.habit_id === h.id && l.log_date === todayIso && l.is_completed)
  ).length;

  const focusMinutesToday = data.focusSessions
    .filter((s) => s.dateIso === todayIso)
    .reduce((sum, s) => sum + s.durationMinutes, 0);

  const hasRecords =
    todayTasks.length > 0 || activeHabits.length > 0 || focusMinutesToday > 0 || data.notes.length > 0;

  if (!hasRecords) {
    return {
      total: 0,
      grade: '-',
      taskScore: 0,
      habitScore: 0,
      focusScore: 0,
      planScore: 0,
      todayTasksCount: 0,
      todayTasksDone: 0,
      overdueCount,
      activeHabitsCount: 0,
      habitsDoneToday: 0,
      focusMinutesToday: 0,
    };
  }

  const taskScore =
    todayTasks.length > 0 ? Math.round((todayTasksDone / todayTasks.length) * 40) : 0;
  const habitScore =
    activeHabits.length > 0 ? Math.round((habitsDoneToday / activeHabits.length) * 30) : 0;
  const focusScore = Math.min(20, Math.round((focusMinutesToday / 50) * 20));
  const planScore =
    (todayTasks.length > 0 ? 5 : 0) +
    (data.notes.some((n) => n.updated_at.slice(0, 10) === todayIso) ? 5 : 0);

  const total = Math.min(100, taskScore + habitScore + focusScore + planScore);
  const grade: RoutineScoreBreakdown['grade'] =
    total >= 85 ? 'A' : total >= 70 ? 'B' : total >= 45 ? 'C' : 'D';

  return {
    total,
    grade,
    taskScore,
    habitScore,
    focusScore,
    planScore,
    todayTasksCount: todayTasks.length,
    todayTasksDone,
    overdueCount,
    activeHabitsCount: activeHabits.length,
    habitsDoneToday,
    focusMinutesToday,
  };
}

/**
 * Generates deterministic, actionable daily recommendations based on the user's
 * live workload, overdue tasks, high-priority backlog, and habit streaks.
 */
const INSIGHT_TEXT: Record<
  LanguageCode,
  {
    overdueTitle: (n: number) => string;
    overdueDesc: string;
    priorityTitle: (t: string) => string;
    priorityDesc: string;
    streakTitle: (days: number, name: string) => string;
    streakDesc: string;
    greatTitle: string;
    greatDesc: string;
    startTitle: string;
    startDesc: string;
  }
> = {
  id: {
    overdueTitle: (n) => `${n} aktivitas melewati tenggat`,
    overdueDesc: 'Jadwalkan ulang ke hari ini atau selesaikan agar daftar tetap rapi.',
    priorityTitle: (t) => `Prioritas utama: "${t}"`,
    priorityDesc: 'Mulai Timer Fokus 25 menit untuk menuntaskan tugas prioritas tinggi ini.',
    streakTitle: (d, n) => `Streak ${d} hari untuk "${n}"`,
    streakDesc: 'Konsistensimu luar biasa. Pertahankan check-in hari ini.',
    greatTitle: 'Progres hari ini sangat baik!',
    greatDesc: 'Sebagian besar target berjalan lancar. Jangan lupa istirahat sejenak.',
    startTitle: 'Mulai dari satu langkah kecil',
    startDesc: 'Tambahkan aktivitas cepat atau gunakan Template Rutinitas di halaman Aktivitas.',
  },
  en: {
    overdueTitle: (n) => `${n} overdue task(s) need attention`,
    overdueDesc: 'Reschedule them to today or mark completed to keep your timeline clean.',
    priorityTitle: (t) => `Focus on "${t}"`,
    priorityDesc: 'Start a 25-minute Focus Timer session to finish your top priority faster.',
    streakTitle: (d, n) => `${d}-day streak on "${n}"`,
    streakDesc: 'Consistency builds momentum. Keep checking in daily.',
    greatTitle: 'Strong momentum today!',
    greatDesc: 'Most targets are on track. Take a short break and plan tomorrow.',
    startTitle: 'Start with one small win',
    startDesc: 'Add a task or apply a Routine Template on the Activities page.',
  },
  ms: {
    overdueTitle: (n) => `${n} aktiviti melepasi tarikh akhir`,
    overdueDesc: 'Jadualkan semula ke hari ini atau tandakan selesai agar senarai kekal kemas.',
    priorityTitle: (t) => `Keutamaan utama: "${t}"`,
    priorityDesc: 'Mulakan Pemasa Fokus 25 minit untuk menyiapkan tugasan penting ini.',
    streakTitle: (d, n) => `Rekod ${d} hari untuk "${n}"`,
    streakDesc: 'Konsistensi membina momentum. Teruskan daftar masuk harian.',
    greatTitle: 'Kemajuan hari ini sangat baik!',
    greatDesc: 'Kebanyakan sasaran berjalan lancar. Jangan lupa berehat seketika.',
    startTitle: 'Mulakan dengan satu langkah kecil',
    startDesc: 'Tambah aktiviti pantas atau gunakan Templat Rutin di halaman Aktiviti.',
  },
  zh: {
    overdueTitle: (n) => `有 ${n} 项逾期任务待处理`,
    overdueDesc: '建议将其重新安排到今天或标记为已完成。',
    priorityTitle: (t) => `优先聚焦：“${t}”`,
    priorityDesc: '开启 25 分钟专注计时，更快完成高优先级任务。',
    streakTitle: (d, n) => `“${n}” 已连续坚持 ${d} 天`,
    streakDesc: '持续打卡正在形成稳定节奏，继续保持！',
    greatTitle: '今天状态非常棒！',
    greatDesc: '大部分目标进展顺利，记得适度休息并规划明天。',
    startTitle: '从一个小目标开始',
    startDesc: '添加一条任务或在“活动”页面一键应用模板。',
  },
  ja: {
    overdueTitle: (n) => `期限切れの活動が ${n} 件あります`,
    overdueDesc: '今日に再スケジュールするか完了にして整理しましょう。',
    priorityTitle: (t) => `最優先: 「${t}」`,
    priorityDesc: '25分の集中タイマーを始めて重要タスクを素早く終わらせましょう。',
    streakTitle: (d, n) => `「${n}」が ${d} 日連続達成中`,
    streakDesc: '素晴らしい継続力です。今日もチェックインを続けましょう。',
    greatTitle: '今日はとても順調です！',
    greatDesc: 'ほとんどの目標が進んでいます。休憩して明日の予定も整えましょう。',
    startTitle: '小さな一歩から始めましょう',
    startDesc: '活動を追加するか、活動ページのテンプレートを試してみてください。',
  },
  ko: {
    overdueTitle: (n) => `마감이 지난 활동이 ${n}개 있습니다`,
    overdueDesc: '오늘로 일정을 옮기거나 완료로 표시해 목록을 깔끔하게 유지하세요.',
    priorityTitle: (t) => `핵심 집중: "${t}"`,
    priorityDesc: '25분 집중 타이머로 높은 우선순위 작업을 빠르게 마쳐보세요.',
    streakTitle: (d, n) => `"${n}" ${d}일 연속 달성 중`,
    streakDesc: '꾸준함이 큰 변화를 만듭니다. 오늘도 체크인을 이어가세요.',
    greatTitle: '오늘 흐름이 아주 좋습니다!',
    greatDesc: '대부분의 목표가 순조롭습니다. 잠시 쉬며 내일을 계획해보세요.',
    startTitle: '작은 성공 하나로 시작하세요',
    startDesc: '활동을 추가하거나 활동 페이지의 루틴 템플릿을 적용해보세요.',
  },
  es: {
    overdueTitle: (n) => `${n} tarea(s) atrasada(s) requieren atención`,
    overdueDesc: 'Reprográmalas para hoy o márcalas como completadas.',
    priorityTitle: (t) => `Enfócate en "${t}"`,
    priorityDesc: 'Inicia un temporizador de enfoque de 25 min para terminar tu prioridad.',
    streakTitle: (d, n) => `Racha de ${d} días en "${n}"`,
    streakDesc: 'La constancia crea impulso. Sigue registrando cada día.',
    greatTitle: '¡Excelente progreso hoy!',
    greatDesc: 'La mayoría de tus metas van bien. Toma una pausa breve.',
    startTitle: 'Empieza con una pequeña victoria',
    startDesc: 'Añade una actividad o usa una plantilla en la página Actividades.',
  },
  fr: {
    overdueTitle: (n) => `${n} activité(s) en retard à traiter`,
    overdueDesc: 'Reprogrammez-les aujourd’hui ou marquez-les comme terminées.',
    priorityTitle: (t) => `Priorité : « ${t} »`,
    priorityDesc: 'Lancez un minuteur de 25 min pour avancer plus vite sur cette tâche.',
    streakTitle: (d, n) => `Série de ${d} jours sur « ${n} »`,
    streakDesc: 'Votre régularité porte ses fruits. Continuez ainsi !',
    greatTitle: 'Très belle dynamique aujourd’hui !',
    greatDesc: 'La majorité de vos objectifs avancent bien. Pensez à faire une pause.',
    startTitle: 'Commencez par une petite victoire',
    startDesc: 'Ajoutez une tâche ou appliquez un modèle sur la page Activités.',
  },
};

export function buildSmartInsights(
  data: WorkspaceData,
  todayIso: string,
  locale: LanguageCode
): SmartInsight[] {
  const score = computeRoutineScore(data, todayIso);
  const msg = INSIGHT_TEXT[locale] ?? INSIGHT_TEXT.id;
  const insights: SmartInsight[] = [];

  if (score.overdueCount > 0) {
    insights.push({
      id: 'overdue',
      tone: 'warning',
      title: msg.overdueTitle(score.overdueCount),
      description: msg.overdueDesc,
    });
  }

  const highPriorityPending = data.tasks.filter(
    (t) =>
      t.task_date === todayIso &&
      t.priority === 'High' &&
      t.status !== 'Completed' &&
      t.status !== 'Cancelled'
  );
  if (highPriorityPending.length > 0) {
    insights.push({
      id: 'high-priority',
      tone: 'info',
      title: msg.priorityTitle(highPriorityPending[0].title),
      description: msg.priorityDesc,
    });
  }

  const bestStreak = data.habits.reduce(
    (best, habit) => {
      const info = computeHabitStreak(habit.id, data.habitLogs, todayIso);
      return info.currentStreak > best.days
        ? { name: habit.name, days: info.currentStreak }
        : best;
    },
    { name: '', days: 0 }
  );

  if (bestStreak.days >= 3) {
    insights.push({
      id: 'streak',
      tone: 'success',
      title: msg.streakTitle(bestStreak.days, bestStreak.name),
      description: msg.streakDesc,
    });
  }

  if (insights.length === 0) {
    if (score.total >= 80) {
      insights.push({
        id: 'great-day',
        tone: 'success',
        title: msg.greatTitle,
        description: msg.greatDesc,
      });
    } else {
      insights.push({
        id: 'start-small',
        tone: 'info',
        title: msg.startTitle,
        description: msg.startDesc,
      });
    }
  }

  return insights.slice(0, 2);
}

/**
 * Escapes a single CSV field and neutralizes spreadsheet formula injection
 * (`=`, `+`, `-`, `@`) so exported CSV files open safely in Excel/Sheets.
 */
export function escapeCsvCell(raw: string | null | undefined): string {
  let value = String(raw ?? '');
  if (/^[=+\-@\t\r]/.test(value)) {
    value = `'${value}`;
  }
  const escaped = value.replace(/"/g, '""');
  return /[",\n\r]/.test(escaped) ? `"${escaped}"` : escaped;
}

export function buildTasksCsv(tasks: TaskRecord[], categories: CategoryRecord[]): string {
  const categoryNameById = new Map(categories.map((c) => [c.id, c.name]));
  const header = [
    'ID',
    'Tanggal',
    'Judul',
    'Kategori',
    'Mulai',
    'Selesai',
    'Prioritas',
    'Status',
    'Deskripsi',
  ].join(',');

  const rows = tasks.map((t) =>
    [
      escapeCsvCell(t.id),
      escapeCsvCell(t.task_date),
      escapeCsvCell(t.title),
      escapeCsvCell(t.category_id ? categoryNameById.get(t.category_id) ?? '' : ''),
      escapeCsvCell(t.start_time ?? ''),
      escapeCsvCell(t.end_time ?? ''),
      escapeCsvCell(t.priority),
      escapeCsvCell(t.status),
      escapeCsvCell(t.description ?? ''),
    ].join(',')
  );

  return [header, ...rows].join('\n');
}
