import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { supabase } from '../../lib/supabase/client';
import {
  dbBulkUpdateTaskDate,
  dbClearUserWorkspace,
  dbDeleteCategory,
  dbDeleteHabit,
  dbDeleteNote,
  dbDeleteTask,
  dbInsertCategory,
  dbInsertFocusSession,
  dbInsertHabit,
  dbInsertNote,
  dbInsertTask,
  dbInsertTasksBulk,
  dbSetTaskStatus,
  dbUpdateHabit,
  dbUpdateNote,
  dbUpdateTask,
  dbUpsertHabitLog,
  fetchWorkspaceFromSupabase,
  isUuid,
  syncLocalWorkspaceToSupabase,
} from '../../lib/supabase/repository';
import type { TaskStatus } from '../../types/database';
import { toISODateLocal } from '../../utils/date';
import { useAuth } from '../auth/AuthContext';
import { validateWorkspaceImport } from './analytics';
import { buildSampleWorkspace } from './sampleData';
import { buildTasksCsv } from './scoring';
import {
  DEFAULT_CATEGORIES,
  EMPTY_WORKSPACE,
  LOCAL_USER_ID,
  WORKSPACE_STORAGE_KEY,
  type CreateHabitInput,
  type CreateTaskInput,
  type ExtendedNoteRecord,
  type WorkspaceData,
} from './types';

function makeId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

function loadWorkspace(): WorkspaceData {
  if (typeof window === 'undefined') return EMPTY_WORKSPACE;
  try {
    const raw = window.localStorage.getItem(WORKSPACE_STORAGE_KEY);
    if (!raw) return EMPTY_WORKSPACE;
    const parsed = validateWorkspaceImport(JSON.parse(raw));
    if (!parsed) return EMPTY_WORKSPACE;
    return {
      ...parsed,
      categories: parsed.categories.length > 0 ? parsed.categories : DEFAULT_CATEGORIES,
    };
  } catch {
    return EMPTY_WORKSPACE;
  }
}

function saveWorkspace(data: WorkspaceData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota / privacy mode errors gracefully
  }
}

interface WorkspaceContextValue {
  data: WorkspaceData;
  isEmpty: boolean;
  syncMode: 'local' | 'supabase';
  syncing: boolean;
  syncError: string | null;
  lastSyncedAt: string | null;
  addTask: (input: CreateTaskInput) => void;
  addTasksBulk: (inputs: CreateTaskInput[]) => void;
  updateTask: (id: string, patch: Partial<CreateTaskInput>) => void;
  deleteTask: (id: string) => void;
  toggleTaskComplete: (id: string) => void;
  setTaskStatus: (id: string, status: TaskStatus) => void;
  addCategory: (name: string, color: string) => void;
  deleteCategory: (id: string) => void;
  addHabit: (input: CreateHabitInput) => void;
  updateHabit: (
    id: string,
    patch: { name?: string; description?: string | null; frequency?: string; is_active?: boolean }
  ) => void;
  toggleHabitActive: (id: string) => void;
  deleteHabit: (id: string) => void;
  toggleHabitLog: (habitId: string, logDate: string) => void;
  rescheduleTasksToDate: (ids: string[], targetDateIso: string) => void;
  addNote: (title: string, content: string) => ExtendedNoteRecord;
  updateNote: (id: string, patch: { title?: string; content?: string; is_pinned?: boolean }) => void;
  deleteNote: (id: string) => void;
  logFocusSession: (durationMinutes: number, taskId?: string | null) => void;
  loadSampleData: () => void;
  clearAllData: () => void;
  exportJson: () => string;
  exportCsv: () => string;
  importJson: (jsonText: string) => boolean;
  refreshFromCloud: () => Promise<void>;
  syncLocalToCloud: () => Promise<boolean>;
  clearSyncError: () => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

/**
 * Dual-storage workspace provider:
 * - Authenticated with Supabase: reads and mutates real PostgreSQL tables via RLS.
 * - Unconfigured or guest: persists cleanly to localStorage so every feature stays usable.
 */
export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const activeClient = user && supabase ? supabase : null;
  const syncMode: 'local' | 'supabase' = activeClient ? 'supabase' : 'local';

  const [data, setData] = useState<WorkspaceData>(() => loadWorkspace());
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  const dataRef = useRef<WorkspaceData>(data);
  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  const noteTimersRef = useRef<Map<string, number>>(new Map());
  const notePendingPatchRef = useRef<
    Map<string, { title?: string; content?: string; is_pinned?: boolean }>
  >(new Map());
  const deletedTempIdsRef = useRef<Set<string>>(new Set());

  const clearNoteTimer = useCallback((id: string) => {
    const timer = noteTimersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      noteTimersRef.current.delete(id);
    }
    notePendingPatchRef.current.delete(id);
  }, []);

  const clearAllNoteTimers = useCallback(() => {
    for (const timer of noteTimersRef.current.values()) {
      window.clearTimeout(timer);
    }
    noteTimersRef.current.clear();
    notePendingPatchRef.current.clear();
  }, []);

  const clearSyncError = useCallback(() => {
    setSyncError(null);
  }, []);

  useEffect(() => {
    return () => {
      clearAllNoteTimers();
    };
  }, [clearAllNoteTimers]);

  // Persist locally when operating in local mode
  useEffect(() => {
    if (syncMode === 'local') {
      saveWorkspace(data);
    }
  }, [data, syncMode]);

  const refreshFromCloud = useCallback(async () => {
    if (!activeClient) return;
    setSyncing(true);
    setSyncError(null);
    try {
      const remote = await fetchWorkspaceFromSupabase(activeClient);
      setData(remote);
      setLastSyncedAt(new Date().toISOString());
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Gagal menyinkronkan data dari Supabase.');
    } finally {
      setSyncing(false);
    }
  }, [activeClient]);

  // Load real Supabase data whenever a user signs in
  useEffect(() => {
    clearAllNoteTimers();
    deletedTempIdsRef.current.clear();
    if (activeClient) {
      void refreshFromCloud();
    } else {
      setData(loadWorkspace());
      setSyncError(null);
    }
  }, [activeClient, refreshFromCloud, clearAllNoteTimers]);

  const addTask = useCallback(
    (input: CreateTaskInput) => {
      const now = new Date().toISOString();
      const tempId = makeId('task');
      const ownerId = user?.id ?? LOCAL_USER_ID;

      setData((prev) => ({
        ...prev,
        tasks: [
          {
            id: tempId,
            user_id: ownerId,
            category_id: input.category_id ?? null,
            title: input.title.trim(),
            description: input.description?.trim() || null,
            task_date: input.task_date,
            start_time: input.start_time || null,
            end_time: input.end_time || null,
            priority: input.priority,
            status: input.status ?? 'Pending',
            created_at: now,
            updated_at: now,
          },
          ...prev.tasks,
        ],
      }));

      if (activeClient && user) {
        const sanitizedInput: CreateTaskInput = {
          ...input,
          category_id:
            input.category_id && isUuid(input.category_id) ? input.category_id : null,
        };
        void dbInsertTask(activeClient, user.id, sanitizedInput)
          .then((created) => {
            if (deletedTempIdsRef.current.has(tempId)) {
              deletedTempIdsRef.current.delete(tempId);
              void dbDeleteTask(activeClient, created.id).catch(() => {});
              return;
            }
            setData((prev) => ({
              ...prev,
              tasks: prev.tasks.map((t) => (t.id === tempId ? created : t)),
            }));
            setLastSyncedAt(new Date().toISOString());
          })
          .catch((err) => {
            setSyncError(err instanceof Error ? err.message : 'Gagal menyimpan aktivitas.');
            void refreshFromCloud();
          });
      }
    },
    [activeClient, user, refreshFromCloud]
  );

  const addTasksBulk = useCallback(
    (inputs: CreateTaskInput[]) => {
      if (inputs.length === 0) return;
      const now = new Date().toISOString();
      const ownerId = user?.id ?? LOCAL_USER_ID;
      const tempRows = inputs.map((input) => ({
        id: makeId('task'),
        user_id: ownerId,
        category_id: input.category_id ?? null,
        title: input.title.trim(),
        description: input.description?.trim() || null,
        task_date: input.task_date,
        start_time: input.start_time || null,
        end_time: input.end_time || null,
        priority: input.priority,
        status: input.status ?? ('Pending' as TaskStatus),
        created_at: now,
        updated_at: now,
      }));

      setData((prev) => ({
        ...prev,
        tasks: [...tempRows, ...prev.tasks],
      }));

      if (activeClient && user) {
        const sanitizedInputs = inputs.map((item) => ({
          ...item,
          category_id: item.category_id && isUuid(item.category_id) ? item.category_id : null,
        }));
        void dbInsertTasksBulk(activeClient, user.id, sanitizedInputs)
          .then(() => refreshFromCloud())
          .catch((err) => {
            setSyncError(err instanceof Error ? err.message : 'Gagal menambahkan template.');
            void refreshFromCloud();
          });
      }
    },
    [activeClient, user, refreshFromCloud]
  );

  const updateTask = useCallback(
    (id: string, patch: Partial<CreateTaskInput>) => {
      const now = new Date().toISOString();
      setData((prev) => ({
        ...prev,
        tasks: prev.tasks.map((task) =>
          task.id === id
            ? {
                ...task,
                ...patch,
                title: patch.title !== undefined ? patch.title.trim() : task.title,
                description:
                  patch.description !== undefined
                    ? patch.description?.trim() || null
                    : task.description,
                updated_at: now,
              }
            : task
        ),
      }));

      if (activeClient && isUuid(id)) {
        const sanitizedPatch: Partial<CreateTaskInput> = {
          ...patch,
          ...(patch.category_id !== undefined
            ? { category_id: patch.category_id && isUuid(patch.category_id) ? patch.category_id : null }
            : {}),
        };
        void dbUpdateTask(activeClient, id, sanitizedPatch)
          .then(() => setLastSyncedAt(new Date().toISOString()))
          .catch((err) => {
            setSyncError(err instanceof Error ? err.message : 'Gagal memperbarui aktivitas.');
            void refreshFromCloud();
          });
      }
    },
    [activeClient, refreshFromCloud]
  );

  const deleteTask = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((task) => task.id !== id),
      }));

      if (activeClient) {
        if (!isUuid(id)) {
          deletedTempIdsRef.current.add(id);
          return;
        }
        void dbDeleteTask(activeClient, id)
          .then(() => setLastSyncedAt(new Date().toISOString()))
          .catch((err) => {
            setSyncError(err instanceof Error ? err.message : 'Gagal menghapus aktivitas.');
            void refreshFromCloud();
          });
      }
    },
    [activeClient, refreshFromCloud]
  );

  const toggleTaskComplete = useCallback(
    (id: string) => {
      const target = dataRef.current.tasks.find((t) => t.id === id);
      if (!target) return;
      const nextStatus: TaskStatus = target.status === 'Completed' ? 'Pending' : 'Completed';
      const now = new Date().toISOString();

      setData((prev) => ({
        ...prev,
        tasks: prev.tasks.map((task) =>
          task.id === id ? { ...task, status: nextStatus, updated_at: now } : task
        ),
      }));

      if (activeClient && isUuid(id)) {
        void dbSetTaskStatus(activeClient, id, nextStatus)
          .then(() => setLastSyncedAt(new Date().toISOString()))
          .catch((err) => {
            setSyncError(err instanceof Error ? err.message : 'Gagal mengubah status.');
            void refreshFromCloud();
          });
      }
    },
    [activeClient, refreshFromCloud]
  );

  const setTaskStatus = useCallback(
    (id: string, status: TaskStatus) => {
      const now = new Date().toISOString();
      setData((prev) => ({
        ...prev,
        tasks: prev.tasks.map((task) =>
          task.id === id ? { ...task, status, updated_at: now } : task
        ),
      }));

      if (activeClient && isUuid(id)) {
        void dbSetTaskStatus(activeClient, id, status)
          .then(() => setLastSyncedAt(new Date().toISOString()))
          .catch((err) => {
            setSyncError(err instanceof Error ? err.message : 'Gagal memperbarui status.');
            void refreshFromCloud();
          });
      }
    },
    [activeClient, refreshFromCloud]
  );

  const addCategory = useCallback(
    (name: string, color: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const tempId = makeId('cat');
      const ownerId = user?.id ?? LOCAL_USER_ID;

      setData((prev) => ({
        ...prev,
        categories: [
          ...prev.categories,
          {
            id: tempId,
            user_id: ownerId,
            name: trimmed,
            color,
            created_at: new Date().toISOString(),
          },
        ],
      }));

      if (activeClient && user) {
        void dbInsertCategory(activeClient, user.id, trimmed, color)
          .then((created) => {
            if (deletedTempIdsRef.current.has(tempId)) {
              deletedTempIdsRef.current.delete(tempId);
              void dbDeleteCategory(activeClient, created.id).catch(() => {});
              return;
            }
            setData((prev) => ({
              ...prev,
              categories: prev.categories.map((c) => (c.id === tempId ? created : c)),
            }));
            setLastSyncedAt(new Date().toISOString());
          })
          .catch((err) => {
            setSyncError(err instanceof Error ? err.message : 'Gagal menambah kategori.');
            void refreshFromCloud();
          });
      }
    },
    [activeClient, user, refreshFromCloud]
  );

  const deleteCategory = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        categories: prev.categories.filter((c) => c.id !== id),
        tasks: prev.tasks.map((t) => (t.category_id === id ? { ...t, category_id: null } : t)),
      }));

      if (activeClient) {
        if (!isUuid(id)) {
          deletedTempIdsRef.current.add(id);
          return;
        }
        void dbDeleteCategory(activeClient, id)
          .then(() => setLastSyncedAt(new Date().toISOString()))
          .catch((err) => {
            setSyncError(err instanceof Error ? err.message : 'Gagal menghapus kategori.');
            void refreshFromCloud();
          });
      }
    },
    [activeClient, refreshFromCloud]
  );

  const addHabit = useCallback(
    (input: CreateHabitInput) => {
      const tempId = makeId('habit');
      const ownerId = user?.id ?? LOCAL_USER_ID;

      setData((prev) => ({
        ...prev,
        habits: [
          ...prev.habits,
          {
            id: tempId,
            user_id: ownerId,
            name: input.name.trim(),
            description: input.description?.trim() || null,
            frequency: input.frequency,
            start_date: input.start_date,
            is_active: true,
            created_at: new Date().toISOString(),
          },
        ],
      }));

      if (activeClient && user) {
        void dbInsertHabit(activeClient, user.id, input)
          .then((created) => {
            if (deletedTempIdsRef.current.has(tempId)) {
              deletedTempIdsRef.current.delete(tempId);
              void dbDeleteHabit(activeClient, created.id).catch(() => {});
              return;
            }
            setData((prev) => ({
              ...prev,
              habits: prev.habits.map((h) => (h.id === tempId ? created : h)),
            }));
            setLastSyncedAt(new Date().toISOString());
          })
          .catch((err) => {
            setSyncError(err instanceof Error ? err.message : 'Gagal menambah kebiasaan.');
            void refreshFromCloud();
          });
      }
    },
    [activeClient, user, refreshFromCloud]
  );

  const updateHabit = useCallback(
    (
      id: string,
      patch: { name?: string; description?: string | null; frequency?: string; is_active?: boolean }
    ) => {
      setData((prev) => ({
        ...prev,
        habits: prev.habits.map((h) =>
          h.id === id
            ? {
                ...h,
                ...patch,
                name: patch.name !== undefined ? patch.name.trim() : h.name,
                description:
                  patch.description !== undefined
                    ? patch.description?.trim() || null
                    : h.description,
              }
            : h
        ),
      }));

      if (activeClient && isUuid(id)) {
        void dbUpdateHabit(activeClient, id, patch)
          .then(() => setLastSyncedAt(new Date().toISOString()))
          .catch((err) => {
            setSyncError(err instanceof Error ? err.message : 'Gagal memperbarui kebiasaan.');
            void refreshFromCloud();
          });
      }
    },
    [activeClient, refreshFromCloud]
  );

  const toggleHabitActive = useCallback(
    (id: string) => {
      const target = dataRef.current.habits.find((h) => h.id === id);
      if (!target) return;
      updateHabit(id, { is_active: !target.is_active });
    },
    [updateHabit]
  );

  const rescheduleTasksToDate = useCallback(
    (ids: string[], targetDateIso: string) => {
      if (ids.length === 0) return;
      const idSet = new Set(ids);
      const now = new Date().toISOString();
      setData((prev) => ({
        ...prev,
        tasks: prev.tasks.map((task) =>
          idSet.has(task.id) ? { ...task, task_date: targetDateIso, updated_at: now } : task
        ),
      }));

      if (activeClient) {
        void dbBulkUpdateTaskDate(activeClient, ids, targetDateIso)
          .then(() => setLastSyncedAt(new Date().toISOString()))
          .catch((err) => {
            setSyncError(err instanceof Error ? err.message : 'Gagal menjadwalkan ulang aktivitas.');
            void refreshFromCloud();
          });
      }
    },
    [activeClient, refreshFromCloud]
  );

  const deleteHabit = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        habits: prev.habits.filter((h) => h.id !== id),
        habitLogs: prev.habitLogs.filter((l) => l.habit_id !== id),
      }));

      if (activeClient) {
        if (!isUuid(id)) {
          deletedTempIdsRef.current.add(id);
          return;
        }
        void dbDeleteHabit(activeClient, id)
          .then(() => setLastSyncedAt(new Date().toISOString()))
          .catch((err) => {
            setSyncError(err instanceof Error ? err.message : 'Gagal menghapus kebiasaan.');
            void refreshFromCloud();
          });
      }
    },
    [activeClient, refreshFromCloud]
  );

  const toggleHabitLog = useCallback(
    (habitId: string, logDate: string) => {
      const existing = dataRef.current.habitLogs.find(
        (l) => l.habit_id === habitId && l.log_date === logDate
      );
      const nextCompleted = existing ? !existing.is_completed : true;
      const tempId = makeId('hlog');

      setData((prev) => {
        if (existing) {
          return {
            ...prev,
            habitLogs: prev.habitLogs.map((l) =>
              l.id === existing.id ? { ...l, is_completed: nextCompleted } : l
            ),
          };
        }
        return {
          ...prev,
          habitLogs: [
            ...prev.habitLogs,
            {
              id: tempId,
              habit_id: habitId,
              log_date: logDate,
              is_completed: true,
              created_at: new Date().toISOString(),
            },
          ],
        };
      });

      if (activeClient && isUuid(habitId)) {
        void dbUpsertHabitLog(activeClient, habitId, logDate, nextCompleted)
          .then((saved) => {
            setData((prev) => ({
              ...prev,
              habitLogs: existing
                ? prev.habitLogs.map((l) => (l.id === existing.id ? saved : l))
                : prev.habitLogs.map((l) => (l.id === tempId ? saved : l)),
            }));
            setLastSyncedAt(new Date().toISOString());
          })
          .catch((err) => {
            setSyncError(err instanceof Error ? err.message : 'Gagal menyimpan log kebiasaan.');
            void refreshFromCloud();
          });
      }
    },
    [activeClient, refreshFromCloud]
  );

  const addNote = useCallback(
    (title: string, content: string): ExtendedNoteRecord => {
      const now = new Date().toISOString();
      const tempId = makeId('note');
      const record: ExtendedNoteRecord = {
        id: tempId,
        user_id: user?.id ?? LOCAL_USER_ID,
        title: title.trim() || 'Catatan Baru',
        content,
        is_pinned: false,
        created_at: now,
        updated_at: now,
      };
      setData((prev) => ({
        ...prev,
        notes: [record, ...prev.notes],
      }));

      if (activeClient && user) {
        void dbInsertNote(activeClient, user.id, record.title, content)
          .then((created) => {
            if (deletedTempIdsRef.current.has(tempId)) {
              deletedTempIdsRef.current.delete(tempId);
              clearNoteTimer(tempId);
              void dbDeleteNote(activeClient, created.id).catch(() => {});
              return;
            }
            const pendingPatch = notePendingPatchRef.current.get(tempId);
            clearNoteTimer(tempId);
            setData((prev) => ({
              ...prev,
              notes: prev.notes.map((n) =>
                n.id === tempId
                  ? {
                      ...created,
                      ...(pendingPatch ?? {}),
                      updated_at: pendingPatch ? new Date().toISOString() : created.updated_at,
                    }
                  : n
              ),
            }));
            if (pendingPatch) {
              void dbUpdateNote(activeClient, created.id, pendingPatch).catch((err) => {
                setSyncError(err instanceof Error ? err.message : 'Gagal menyimpan catatan.');
              });
            }
            setLastSyncedAt(new Date().toISOString());
          })
          .catch((err) => {
            clearNoteTimer(tempId);
            setSyncError(err instanceof Error ? err.message : 'Gagal menambah catatan.');
            void refreshFromCloud();
          });
      }
      return record;
    },
    [activeClient, user, refreshFromCloud, clearNoteTimer]
  );

  const updateNote = useCallback(
    (id: string, patch: { title?: string; content?: string; is_pinned?: boolean }) => {
      const now = new Date().toISOString();
      setData((prev) => ({
        ...prev,
        notes: prev.notes.map((n) => (n.id === id ? { ...n, ...patch, updated_at: now } : n)),
      }));

      if (activeClient) {
        // Merge rapid edits so title and content updates never overwrite each other
        const mergedPatch = {
          ...(notePendingPatchRef.current.get(id) ?? {}),
          ...patch,
        };
        notePendingPatchRef.current.set(id, mergedPatch);

        if (!isUuid(id)) {
          // Will be flushed immediately once the initial dbInsertNote resolves with a real UUID
          return;
        }

        const prevTimer = noteTimersRef.current.get(id);
        if (prevTimer !== undefined) window.clearTimeout(prevTimer);

        // Pin toggles flush immediately without waiting for the typing debounce
        const delayMs = patch.is_pinned !== undefined ? 0 : 400;
        const timer = window.setTimeout(() => {
          const payload = notePendingPatchRef.current.get(id);
          notePendingPatchRef.current.delete(id);
          noteTimersRef.current.delete(id);
          if (!payload) return;
          void dbUpdateNote(activeClient, id, payload)
            .then(() => setLastSyncedAt(new Date().toISOString()))
            .catch((err) => {
              setSyncError(err instanceof Error ? err.message : 'Gagal menyimpan catatan.');
            });
        }, delayMs);
        noteTimersRef.current.set(id, timer);
      }
    },
    [activeClient]
  );

  const deleteNote = useCallback(
    (id: string) => {
      clearNoteTimer(id);
      setData((prev) => ({
        ...prev,
        notes: prev.notes.filter((n) => n.id !== id),
      }));

      if (activeClient) {
        if (!isUuid(id)) {
          deletedTempIdsRef.current.add(id);
          return;
        }
        void dbDeleteNote(activeClient, id)
          .then(() => setLastSyncedAt(new Date().toISOString()))
          .catch((err) => {
            setSyncError(err instanceof Error ? err.message : 'Gagal menghapus catatan.');
            void refreshFromCloud();
          });
      }
    },
    [activeClient, refreshFromCloud, clearNoteTimer]
  );

  const logFocusSession = useCallback(
    (durationMinutes: number, taskId?: string | null) => {
      const now = new Date();
      const dateIso = toISODateLocal(now);
      const tempId = makeId('focus');

      setData((prev) => ({
        ...prev,
        focusSessions: [
          {
            id: tempId,
            taskId: taskId ?? null,
            durationMinutes,
            completedAt: now.toISOString(),
            dateIso,
          },
          ...prev.focusSessions,
        ],
      }));

      if (activeClient && user) {
        const safeTaskId = taskId && isUuid(taskId) ? taskId : null;
        void dbInsertFocusSession(activeClient, user.id, durationMinutes, dateIso, safeTaskId)
          .then((created) => {
            setData((prev) => ({
              ...prev,
              focusSessions: prev.focusSessions.map((s) => (s.id === tempId ? created : s)),
            }));
            setLastSyncedAt(new Date().toISOString());
          })
          .catch((err) => {
            setSyncError(err instanceof Error ? err.message : 'Gagal menyimpan sesi fokus.');
          });
      }
    },
    [activeClient, user]
  );

  const loadSampleData = useCallback(() => {
    const sample = buildSampleWorkspace(new Date());
    if (activeClient && user) {
      setSyncing(true);
      void syncLocalWorkspaceToSupabase(activeClient, user.id, sample)
        .then((remote) => {
          setData(remote);
          setLastSyncedAt(new Date().toISOString());
        })
        .catch((err) => {
          setSyncError(err instanceof Error ? err.message : 'Gagal memuat contoh ke Supabase.');
        })
        .finally(() => setSyncing(false));
      return;
    }
    setData(sample);
  }, [activeClient, user]);

  const clearAllData = useCallback(() => {
    clearAllNoteTimers();
    deletedTempIdsRef.current.clear();
    setData(EMPTY_WORKSPACE);
    if (activeClient && user) {
      setSyncing(true);
      setSyncError(null);
      void dbClearUserWorkspace(activeClient, user.id)
        .then(() => {
          setLastSyncedAt(new Date().toISOString());
        })
        .catch((err) => {
          setSyncError(err instanceof Error ? err.message : 'Gagal menghapus data dari Supabase.');
          void refreshFromCloud();
        })
        .finally(() => setSyncing(false));
      return;
    }
    saveWorkspace(EMPTY_WORKSPACE);
  }, [activeClient, user, clearAllNoteTimers, refreshFromCloud]);

  const exportJson = useCallback(() => JSON.stringify(data, null, 2), [data]);

  const exportCsv = useCallback(
    () => buildTasksCsv(data.tasks, data.categories),
    [data.tasks, data.categories]
  );

  const importJson = useCallback(
    (jsonText: string): boolean => {
      try {
        const parsed = validateWorkspaceImport(JSON.parse(jsonText));
        if (!parsed) return false;
        const normalized: WorkspaceData = {
          ...parsed,
          categories: parsed.categories.length > 0 ? parsed.categories : DEFAULT_CATEGORIES,
        };
        if (activeClient && user) {
          setSyncing(true);
          setSyncError(null);
          void syncLocalWorkspaceToSupabase(activeClient, user.id, normalized)
            .then((remote) => {
              setData(remote);
              setLastSyncedAt(new Date().toISOString());
            })
            .catch((err) => {
              setSyncError(
                err instanceof Error ? err.message : 'Gagal mengimpor data ke Supabase.'
              );
            })
            .finally(() => setSyncing(false));
          return true;
        }
        setData(normalized);
        return true;
      } catch {
        return false;
      }
    },
    [activeClient, user]
  );

  const syncLocalToCloud = useCallback(async (): Promise<boolean> => {
    if (!activeClient || !user) return false;
    const localSnapshot = loadWorkspace();
    setSyncing(true);
    setSyncError(null);
    try {
      const remote = await syncLocalWorkspaceToSupabase(activeClient, user.id, localSnapshot);
      setData(remote);
      setLastSyncedAt(new Date().toISOString());
      return true;
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Gagal mengunggah data lokal ke Supabase.');
      return false;
    } finally {
      setSyncing(false);
    }
  }, [activeClient, user]);

  const isEmpty =
    data.tasks.length === 0 &&
    data.habits.length === 0 &&
    data.notes.length === 0 &&
    data.focusSessions.length === 0;

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      data,
      isEmpty,
      syncMode,
      syncing,
      syncError,
      lastSyncedAt,
      addTask,
      addTasksBulk,
      updateTask,
      deleteTask,
      toggleTaskComplete,
      setTaskStatus,
      addCategory,
      deleteCategory,
      addHabit,
      updateHabit,
      toggleHabitActive,
      deleteHabit,
      toggleHabitLog,
      rescheduleTasksToDate,
      addNote,
      updateNote,
      deleteNote,
      logFocusSession,
      loadSampleData,
      clearAllData,
      exportJson,
      exportCsv,
      importJson,
      refreshFromCloud,
      syncLocalToCloud,
      clearSyncError,
    }),
    [
      data,
      isEmpty,
      syncMode,
      syncing,
      syncError,
      lastSyncedAt,
      addTask,
      addTasksBulk,
      updateTask,
      deleteTask,
      toggleTaskComplete,
      setTaskStatus,
      addCategory,
      deleteCategory,
      addHabit,
      updateHabit,
      toggleHabitActive,
      deleteHabit,
      toggleHabitLog,
      rescheduleTasksToDate,
      addNote,
      updateNote,
      deleteNote,
      logFocusSession,
      loadSampleData,
      clearAllData,
      exportJson,
      exportCsv,
      importJson,
      refreshFromCloud,
      syncLocalToCloud,
      clearSyncError,
    ]
  );

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace(): WorkspaceContextValue {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error('useWorkspace harus digunakan di dalam WorkspaceProvider.');
  }
  return ctx;
}
