import type {
  CategoryRecord,
  HabitLogRecord,
  HabitRecord,
  NoteRecord,
  TaskPriority,
  TaskRecord,
  TaskStatus,
} from '../../types/database';

export interface FocusSessionRecord {
  id: string;
  taskId?: string | null;
  durationMinutes: number;
  completedAt: string; // ISO timestamp
  dateIso: string; // YYYY-MM-DD local
}

export interface ExtendedNoteRecord extends NoteRecord {
  is_pinned?: boolean;
}

export interface WorkspaceData {
  categories: CategoryRecord[];
  tasks: TaskRecord[];
  habits: HabitRecord[];
  habitLogs: HabitLogRecord[];
  notes: ExtendedNoteRecord[];
  focusSessions: FocusSessionRecord[];
}

export const WORKSPACE_STORAGE_KEY = 'rutin_workspace_v1';
export const LOCAL_USER_ID = 'local-device-user';

export const DEFAULT_CATEGORIES: CategoryRecord[] = [
  { id: 'cat-sekolah', user_id: LOCAL_USER_ID, name: 'Sekolah', color: '#3478F6', created_at: '2026-01-01T00:00:00.000Z' },
  { id: 'cat-pekerjaan', user_id: LOCAL_USER_ID, name: 'Pekerjaan', color: '#6366F1', created_at: '2026-01-01T00:00:00.000Z' },
  { id: 'cat-pribadi', user_id: LOCAL_USER_ID, name: 'Pribadi', color: '#0EA5E9', created_at: '2026-01-01T00:00:00.000Z' },
  { id: 'cat-olahraga', user_id: LOCAL_USER_ID, name: 'Olahraga', color: '#22A06B', created_at: '2026-01-01T00:00:00.000Z' },
  { id: 'cat-ibadah', user_id: LOCAL_USER_ID, name: 'Ibadah', color: '#E9A23B', created_at: '2026-01-01T00:00:00.000Z' },
  { id: 'cat-lainnya', user_id: LOCAL_USER_ID, name: 'Lainnya', color: '#718096', created_at: '2026-01-01T00:00:00.000Z' },
];

export const EMPTY_WORKSPACE: WorkspaceData = {
  categories: DEFAULT_CATEGORIES,
  tasks: [],
  habits: [],
  habitLogs: [],
  notes: [],
  focusSessions: [],
};

export interface TaskFilterInput {
  query?: string;
  status?: TaskStatus | 'ALL';
  priority?: TaskPriority | 'ALL';
  categoryId?: string | 'ALL';
  dateIso?: string | null;
}

export interface CreateTaskInput {
  title: string;
  description?: string | null;
  category_id?: string | null;
  task_date: string;
  start_time?: string | null;
  end_time?: string | null;
  priority: TaskPriority;
  status?: TaskStatus;
}

export interface CreateHabitInput {
  name: string;
  description?: string | null;
  frequency: string;
  start_date: string;
}
