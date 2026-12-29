import type { HabitLogRecord, TaskRecord } from '../../types/database';
import { toISODateLocal } from '../../utils/date';
import type { FocusSessionRecord, TaskFilterInput, WorkspaceData } from './types';

export function getLastNDaysIso(days: number, today: Date = new Date()): string[] {
  const result: string[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
    result.push(toISODateLocal(d));
  }
  return result;
}

export function addDaysIso(isoDate: string, delta: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const next = new Date(y, m - 1, d + delta);
  return toISODateLocal(next);
}

export function filterTasks(tasks: TaskRecord[], filters: TaskFilterInput): TaskRecord[] {
  const q = (filters.query ?? '').trim().toLowerCase();

  return tasks
    .filter((task) => {
      if (filters.status && filters.status !== 'ALL' && task.status !== filters.status) {
        return false;
      }
      if (filters.priority && filters.priority !== 'ALL' && task.priority !== filters.priority) {
        return false;
      }
      if (
        filters.categoryId &&
        filters.categoryId !== 'ALL' &&
        (task.category_id ?? '') !== filters.categoryId
      ) {
        return false;
      }
      if (filters.dateIso && task.task_date !== filters.dateIso) {
        return false;
      }
      if (q) {
        const hay = `${task.title} ${task.description ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => {
      const dateCmp = a.task_date.localeCompare(b.task_date);
      if (dateCmp !== 0) return dateCmp;
      const timeCmp = (a.start_time ?? '99:99').localeCompare(b.start_time ?? '99:99');
      if (timeCmp !== 0) return timeCmp;
      return b.created_at.localeCompare(a.created_at);
    });
}

export interface HabitStreakResult {
  currentStreak: number;
  bestStreak: number;
  completedLast7Days: number;
}

export function computeHabitStreak(
  habitId: string,
  logs: HabitLogRecord[],
  todayIso: string
): HabitStreakResult {
  const completedDates = new Set(
    logs
      .filter((log) => log.habit_id === habitId && log.is_completed)
      .map((log) => log.log_date)
  );

  // Current streak: count backwards from today (or yesterday if today isn't logged yet)
  let currentStreak = 0;
  let cursor = completedDates.has(todayIso) ? todayIso : addDaysIso(todayIso, -1);
  while (completedDates.has(cursor)) {
    currentStreak += 1;
    cursor = addDaysIso(cursor, -1);
  }

  // Best streak across sorted completed dates
  const sorted = Array.from(completedDates).sort();
  let bestStreak = 0;
  let running = 0;
  let prevIso: string | null = null;

  for (const iso of sorted) {
    if (prevIso && addDaysIso(prevIso, 1) === iso) {
      running += 1;
    } else {
      running = 1;
    }
    if (running > bestStreak) bestStreak = running;
    prevIso = iso;
  }

  // Completed in last 7 days ending today
  const [y, m, d] = todayIso.split('-').map(Number);
  const last7 = getLastNDaysIso(7, new Date(y, m - 1, d));
  const completedLast7Days = last7.filter((iso) => completedDates.has(iso)).length;

  return { currentStreak, bestStreak, completedLast7Days };
}

export interface DailyCompletionStat {
  isoDate: string;
  label: string;
  tasksCompleted: number;
  tasksTotal: number;
  habitsCompleted: number;
  focusMinutes: number;
}

export function computeLastNDaysStats(
  data: WorkspaceData,
  daysCount: number,
  today: Date = new Date()
): DailyCompletionStat[] {
  const days = getLastNDaysIso(daysCount, today);
  return days.map((isoDate) => {
    const dayTasks = data.tasks.filter((t) => t.task_date === isoDate && t.status !== 'Cancelled');
    const tasksCompleted = dayTasks.filter((t) => t.status === 'Completed').length;
    const habitsCompleted = data.habitLogs.filter(
      (l) => l.log_date === isoDate && l.is_completed
    ).length;
    const focusMinutes = data.focusSessions
      .filter((s) => s.dateIso === isoDate)
      .reduce((sum, s) => sum + s.durationMinutes, 0);
    const [, month, day] = isoDate.split('-');
    return {
      isoDate,
      label: `${day}/${month}`,
      tasksCompleted,
      tasksTotal: dayTasks.length,
      habitsCompleted,
      focusMinutes,
    };
  });
}

export function computeLast7DaysStats(
  data: WorkspaceData,
  today: Date = new Date()
): DailyCompletionStat[] {
  return computeLastNDaysStats(data, 7, today);
}

export interface WeekdayProductivityItem {
  /** JS weekday index: 1=Mon ... 6=Sat, 0=Sun (ordered Mon-Sun). */
  dayIndex: number;
  completedCount: number;
  totalCount: number;
  completionRate: number;
}

export function computeWeekdayProductivity(tasks: TaskRecord[]): WeekdayProductivityItem[] {
  const buckets = new Map<number, { completed: number; total: number }>();
  for (let i = 0; i < 7; i++) buckets.set(i, { completed: 0, total: 0 });

  for (const task of tasks) {
    if (task.status === 'Cancelled') continue;
    const [y, m, d] = task.task_date.split('-').map(Number);
    if (!y || !m || !d) continue;
    const dayIdx = new Date(y, m - 1, d).getDay();
    const bucket = buckets.get(dayIdx)!;
    bucket.total += 1;
    if (task.status === 'Completed') bucket.completed += 1;
  }

  const mondayFirstOrder = [1, 2, 3, 4, 5, 6, 0];
  return mondayFirstOrder.map((dayIndex) => {
    const b = buckets.get(dayIndex)!;
    return {
      dayIndex,
      completedCount: b.completed,
      totalCount: b.total,
      completionRate: b.total > 0 ? Math.round((b.completed / b.total) * 100) : 0,
    };
  });
}

export function estimateJsonByteSize(value: unknown): number {
  try {
    const json = JSON.stringify(value);
    if (typeof TextEncoder !== 'undefined') {
      return new TextEncoder().encode(json).length;
    }
    return json.length;
  } catch {
    return 0;
  }
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function computeCategoryBreakdown(data: WorkspaceData) {
  const counts = new Map<string, number>();
  for (const task of data.tasks) {
    const key = task.category_id ?? 'uncategorized';
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  const total = data.tasks.length;
  return data.categories
    .map((cat) => {
      const count = counts.get(cat.id) ?? 0;
      return {
        id: cat.id,
        name: cat.name,
        color: cat.color ?? '#718096',
        count,
        percent: total > 0 ? Math.round((count / total) * 100) : 0,
      };
    })
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count);
}

export function computeFocusSummary(sessions: FocusSessionRecord[], todayIso: string) {
  const totalSessions = sessions.length;
  const totalMinutes = sessions.reduce((sum, s) => sum + s.durationMinutes, 0);
  const todayMinutes = sessions
    .filter((s) => s.dateIso === todayIso)
    .reduce((sum, s) => sum + s.durationMinutes, 0);

  return { totalSessions, totalMinutes, todayMinutes };
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function validateWorkspaceImport(raw: unknown): WorkspaceData | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (
    !Array.isArray(obj.categories) ||
    !Array.isArray(obj.tasks) ||
    !Array.isArray(obj.habits) ||
    !Array.isArray(obj.habitLogs) ||
    !Array.isArray(obj.notes)
  ) {
    return null;
  }

  return {
    categories: obj.categories as WorkspaceData['categories'],
    tasks: obj.tasks as WorkspaceData['tasks'],
    habits: obj.habits as WorkspaceData['habits'],
    habitLogs: obj.habitLogs as WorkspaceData['habitLogs'],
    notes: obj.notes as WorkspaceData['notes'],
    focusSessions: Array.isArray(obj.focusSessions)
      ? (obj.focusSessions as WorkspaceData['focusSessions'])
      : [],
  };
}

export type TaskScope = 'ALL' | 'TODAY' | 'UPCOMING' | 'OVERDUE' | 'COMPLETED';
export type TaskSortKey = 'date_asc' | 'date_desc' | 'priority_desc' | 'title_asc' | 'status';

const PRIORITY_RANK: Record<TaskRecord['priority'], number> = {
  High: 3,
  Medium: 2,
  Low: 1,
};

const STATUS_RANK: Record<TaskRecord['status'], number> = {
  'In Progress': 1,
  Pending: 2,
  Completed: 3,
  Cancelled: 4,
};

export function filterTasksByScope(
  tasks: TaskRecord[],
  scope: TaskScope,
  todayIso: string
): TaskRecord[] {
  switch (scope) {
    case 'TODAY':
      return tasks.filter((t) => t.task_date === todayIso);
    case 'UPCOMING':
      return tasks.filter(
        (t) => t.task_date > todayIso && t.status !== 'Completed' && t.status !== 'Cancelled'
      );
    case 'OVERDUE':
      return tasks.filter(
        (t) => t.task_date < todayIso && t.status !== 'Completed' && t.status !== 'Cancelled'
      );
    case 'COMPLETED':
      return tasks.filter((t) => t.status === 'Completed');
    case 'ALL':
    default:
      return tasks;
  }
}

export function sortTasks(tasks: TaskRecord[], sortKey: TaskSortKey): TaskRecord[] {
  const copy = [...tasks];
  copy.sort((a, b) => {
    switch (sortKey) {
      case 'date_desc': {
        const dateCmp = b.task_date.localeCompare(a.task_date);
        if (dateCmp !== 0) return dateCmp;
        return (b.start_time ?? '00:00').localeCompare(a.start_time ?? '00:00');
      }
      case 'priority_desc': {
        const prCmp = PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority];
        if (prCmp !== 0) return prCmp;
        return a.task_date.localeCompare(b.task_date);
      }
      case 'title_asc':
        return a.title.localeCompare(b.title);
      case 'status': {
        const stCmp = STATUS_RANK[a.status] - STATUS_RANK[b.status];
        if (stCmp !== 0) return stCmp;
        return a.task_date.localeCompare(b.task_date);
      }
      case 'date_asc':
      default: {
        const dateCmp = a.task_date.localeCompare(b.task_date);
        if (dateCmp !== 0) return dateCmp;
        return (a.start_time ?? '99:99').localeCompare(b.start_time ?? '99:99');
      }
    }
  });
  return copy;
}

export function computePriorityBreakdown(tasks: TaskRecord[]) {
  const total = tasks.length;
  const counts: Record<TaskRecord['priority'], number> = { High: 0, Medium: 0, Low: 0 };
  for (const t of tasks) {
    counts[t.priority] += 1;
  }
  return (['High', 'Medium', 'Low'] as const).map((priority) => ({
    priority,
    count: counts[priority],
    percent: total > 0 ? Math.round((counts[priority] / total) * 100) : 0,
  }));
}
