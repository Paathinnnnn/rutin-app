import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  CategoryRecord,
  HabitLogRecord,
  HabitRecord,
  TaskRecord,
  TaskStatus,
} from '../../types/database';
import type {
  CreateHabitInput,
  CreateTaskInput,
  ExtendedNoteRecord,
  FocusSessionRecord,
  WorkspaceData,
} from '../../features/workspace/types';
import { isUuid } from './config';

export { isUuid };

interface FocusSessionRow {
  id: string;
  user_id: string;
  task_id: string | null;
  duration_minutes: number;
  session_date: string;
  completed_at: string;
}

/**
 * Loads all user-scoped records from Supabase PostgreSQL.
 * Access isolation is enforced server-side by Row Level Security (RLS) policies
 * checking `auth.uid()` in `supabase/schema.sql`.
 */
export async function fetchWorkspaceFromSupabase(
  client: SupabaseClient
): Promise<WorkspaceData> {
  const [catRes, taskRes, habitRes, noteRes, focusRes] = await Promise.all([
    client.from('categories').select('*').order('created_at', { ascending: true }),
    client
      .from('tasks')
      .select('*')
      .order('task_date', { ascending: false })
      .order('start_time', { ascending: true, nullsFirst: false }),
    client.from('habits').select('*').order('created_at', { ascending: true }),
    client
      .from('notes')
      .select('*')
      .order('is_pinned', { ascending: false })
      .order('updated_at', { ascending: false }),
    client
      .from('focus_sessions')
      .select('*')
      .order('completed_at', { ascending: false })
      .limit(200),
  ]);

  if (catRes.error) throw catRes.error;
  if (taskRes.error) throw taskRes.error;
  if (habitRes.error) throw habitRes.error;
  if (noteRes.error) throw noteRes.error;
  if (focusRes.error) throw focusRes.error;

  const habits = (habitRes.data ?? []) as HabitRecord[];
  let habitLogs: HabitLogRecord[] = [];
  if (habits.length > 0) {
    const habitIds = habits.map((h) => h.id);
    const logRes = await client
      .from('habit_logs')
      .select('*')
      .in('habit_id', habitIds)
      .order('log_date', { ascending: false });
    if (logRes.error) throw logRes.error;
    habitLogs = (logRes.data ?? []) as HabitLogRecord[];
  }

  const focusSessions: FocusSessionRecord[] = ((focusRes.data ?? []) as FocusSessionRow[]).map(
    (row) => ({
      id: row.id,
      taskId: row.task_id,
      durationMinutes: row.duration_minutes,
      completedAt: row.completed_at,
      dateIso: row.session_date,
    })
  );

  return {
    categories: (catRes.data ?? []) as CategoryRecord[],
    tasks: (taskRes.data ?? []) as TaskRecord[],
    habits,
    habitLogs,
    notes: (noteRes.data ?? []) as ExtendedNoteRecord[],
    focusSessions,
  };
}

export async function dbInsertCategory(
  client: SupabaseClient,
  userId: string,
  name: string,
  color: string
): Promise<CategoryRecord> {
  const { data, error } = await client
    .from('categories')
    .insert({ user_id: userId, name: name.trim(), color })
    .select('*')
    .single();
  if (error) throw error;
  return data as CategoryRecord;
}

export async function dbDeleteCategory(client: SupabaseClient, id: string): Promise<void> {
  const { error } = await client.from('categories').delete().eq('id', id);
  if (error) throw error;
}

export async function dbInsertTask(
  client: SupabaseClient,
  userId: string,
  input: CreateTaskInput
): Promise<TaskRecord> {
  const { data, error } = await client
    .from('tasks')
    .insert({
      user_id: userId,
      category_id: input.category_id ?? null,
      title: input.title.trim(),
      description: input.description?.trim() || null,
      task_date: input.task_date,
      start_time: input.start_time || null,
      end_time: input.end_time || null,
      priority: input.priority,
      status: input.status ?? 'Pending',
    })
    .select('*')
    .single();
  if (error) throw error;
  return data as TaskRecord;
}

export async function dbInsertTasksBulk(
  client: SupabaseClient,
  userId: string,
  inputs: CreateTaskInput[]
): Promise<TaskRecord[]> {
  if (inputs.length === 0) return [];
  const rows = inputs.map((input) => ({
    user_id: userId,
    category_id: input.category_id ?? null,
    title: input.title.trim(),
    description: input.description?.trim() || null,
    task_date: input.task_date,
    start_time: input.start_time || null,
    end_time: input.end_time || null,
    priority: input.priority,
    status: input.status ?? 'Pending',
  }));
  const { data, error } = await client.from('tasks').insert(rows).select('*');
  if (error) throw error;
  return (data ?? []) as TaskRecord[];
}

export async function dbUpdateTask(
  client: SupabaseClient,
  id: string,
  patch: Partial<CreateTaskInput>
): Promise<TaskRecord> {
  const payload: Record<string, unknown> = {};
  if (patch.title !== undefined) payload.title = patch.title.trim();
  if (patch.description !== undefined) payload.description = patch.description?.trim() || null;
  if (patch.category_id !== undefined) payload.category_id = patch.category_id ?? null;
  if (patch.task_date !== undefined) payload.task_date = patch.task_date;
  if (patch.start_time !== undefined) payload.start_time = patch.start_time || null;
  if (patch.end_time !== undefined) payload.end_time = patch.end_time || null;
  if (patch.priority !== undefined) payload.priority = patch.priority;
  if (patch.status !== undefined) payload.status = patch.status;

  const { data, error } = await client
    .from('tasks')
    .update(payload)
    .eq('id', id)
    .select('*')
    .single();
  if (error) throw error;
  return data as TaskRecord;
}

export async function dbSetTaskStatus(
  client: SupabaseClient,
  id: string,
  status: TaskStatus
): Promise<void> {
  const { error } = await client.from('tasks').update({ status }).eq('id', id);
  if (error) throw error;
}

export async function dbBulkUpdateTaskDate(
  client: SupabaseClient,
  ids: string[],
  targetDateIso: string
): Promise<void> {
  const validIds = ids.filter(isUuid);
  if (validIds.length === 0) return;
  const { error } = await client
    .from('tasks')
    .update({ task_date: targetDateIso })
    .in('id', validIds);
  if (error) throw error;
}

export async function dbDeleteTask(client: SupabaseClient, id: string): Promise<void> {
  const { error } = await client.from('tasks').delete().eq('id', id);
  if (error) throw error;
}

export async function dbInsertHabit(
  client: SupabaseClient,
  userId: string,
  input: CreateHabitInput
): Promise<HabitRecord> {
  const { data, error } = await client
    .from('habits')
    .insert({
      user_id: userId,
      name: input.name.trim(),
      description: input.description?.trim() || null,
      frequency: input.frequency,
      start_date: input.start_date,
      is_active: true,
    })
    .select('*')
    .single();
  if (error) throw error;
  return data as HabitRecord;
}

export async function dbUpdateHabit(
  client: SupabaseClient,
  id: string,
  patch: Partial<Pick<HabitRecord, 'name' | 'description' | 'frequency' | 'is_active'>>
): Promise<void> {
  const payload: Record<string, unknown> = {};
  if (patch.name !== undefined) payload.name = patch.name.trim();
  if (patch.description !== undefined) payload.description = patch.description?.trim() || null;
  if (patch.frequency !== undefined) payload.frequency = patch.frequency;
  if (patch.is_active !== undefined) payload.is_active = patch.is_active;

  const { error } = await client.from('habits').update(payload).eq('id', id);
  if (error) throw error;
}

export async function dbDeleteHabit(client: SupabaseClient, id: string): Promise<void> {
  const { error } = await client.from('habits').delete().eq('id', id);
  if (error) throw error;
}

export async function dbUpsertHabitLog(
  client: SupabaseClient,
  habitId: string,
  logDate: string,
  isCompleted: boolean
): Promise<HabitLogRecord> {
  const { data, error } = await client
    .from('habit_logs')
    .upsert(
      { habit_id: habitId, log_date: logDate, is_completed: isCompleted },
      { onConflict: 'habit_id,log_date' }
    )
    .select('*')
    .single();
  if (error) throw error;
  return data as HabitLogRecord;
}

export async function dbInsertNote(
  client: SupabaseClient,
  userId: string,
  title: string,
  content: string
): Promise<ExtendedNoteRecord> {
  const { data, error } = await client
    .from('notes')
    .insert({
      user_id: userId,
      title: title.trim() || 'Catatan Baru',
      content,
      is_pinned: false,
    })
    .select('*')
    .single();
  if (error) throw error;
  return data as ExtendedNoteRecord;
}

export async function dbUpdateNote(
  client: SupabaseClient,
  id: string,
  patch: { title?: string; content?: string; is_pinned?: boolean }
): Promise<void> {
  const { error } = await client.from('notes').update(patch).eq('id', id);
  if (error) throw error;
}

export async function dbDeleteNote(client: SupabaseClient, id: string): Promise<void> {
  const { error } = await client.from('notes').delete().eq('id', id);
  if (error) throw error;
}

export async function dbInsertFocusSession(
  client: SupabaseClient,
  userId: string,
  durationMinutes: number,
  sessionDate: string,
  taskId?: string | null
): Promise<FocusSessionRecord> {
  const { data, error } = await client
    .from('focus_sessions')
    .insert({
      user_id: userId,
      task_id: taskId ?? null,
      duration_minutes: durationMinutes,
      session_date: sessionDate,
    })
    .select('*')
    .single();
  if (error) throw error;
  const row = data as FocusSessionRow;
  return {
    id: row.id,
    taskId: row.task_id,
    durationMinutes: row.duration_minutes,
    completedAt: row.completed_at,
    dateIso: row.session_date,
  };
}

/**
 * Deletes all workspace records owned by the authenticated user.
 * Relies on both explicit `user_id` scoping and RLS policies.
 * Deleting `habits` automatically cascades to `habit_logs`.
 */
export async function dbClearUserWorkspace(
  client: SupabaseClient,
  userId: string
): Promise<void> {
  const [focusRes, noteRes, taskRes, habitRes] = await Promise.all([
    client.from('focus_sessions').delete().eq('user_id', userId),
    client.from('notes').delete().eq('user_id', userId),
    client.from('tasks').delete().eq('user_id', userId),
    client.from('habits').delete().eq('user_id', userId),
  ]);
  if (focusRes.error) throw focusRes.error;
  if (noteRes.error) throw noteRes.error;
  if (taskRes.error) throw taskRes.error;
  if (habitRes.error) throw habitRes.error;

  const catRes = await client.from('categories').delete().eq('user_id', userId);
  if (catRes.error) throw catRes.error;
}

/**
 * Safely uploads local workspace records into the authenticated user's Supabase
 * account while remapping local string IDs to real PostgreSQL UUID foreign keys.
 */
export async function syncLocalWorkspaceToSupabase(
  client: SupabaseClient,
  userId: string,
  localData: WorkspaceData
): Promise<WorkspaceData> {
  const existingCategories = await client.from('categories').select('*');
  if (existingCategories.error) throw existingCategories.error;

  const categoryIdByLocalId = new Map<string, string>();
  const existingByName = new Map<string, CategoryRecord>();
  for (const cat of (existingCategories.data ?? []) as CategoryRecord[]) {
    existingByName.set(cat.name.toLowerCase(), cat);
  }

  for (const localCat of localData.categories) {
    const match = existingByName.get(localCat.name.toLowerCase());
    if (match) {
      categoryIdByLocalId.set(localCat.id, match.id);
    } else {
      const created = await dbInsertCategory(
        client,
        userId,
        localCat.name,
        localCat.color ?? '#3478F6'
      );
      categoryIdByLocalId.set(localCat.id, created.id);
      existingByName.set(created.name.toLowerCase(), created);
    }
  }

  const taskIdMap = new Map<string, string>();
  for (const task of localData.tasks) {
    const created = await dbInsertTask(client, userId, {
      title: task.title,
      description: task.description,
      category_id: task.category_id ? categoryIdByLocalId.get(task.category_id) ?? null : null,
      task_date: task.task_date,
      start_time: task.start_time,
      end_time: task.end_time,
      priority: task.priority,
      status: task.status,
    });
    taskIdMap.set(task.id, created.id);
  }

  const habitIdMap = new Map<string, string>();
  for (const habit of localData.habits) {
    const created = await dbInsertHabit(client, userId, {
      name: habit.name,
      description: habit.description,
      frequency: habit.frequency,
      start_date: habit.start_date,
    });
    if (habit.is_active === false) {
      await dbUpdateHabit(client, created.id, { is_active: false });
    }
    habitIdMap.set(habit.id, created.id);
  }

  for (const log of localData.habitLogs) {
    const mappedHabitId = habitIdMap.get(log.habit_id);
    if (!mappedHabitId) continue;
    await dbUpsertHabitLog(client, mappedHabitId, log.log_date, log.is_completed);
  }

  for (const note of localData.notes) {
    const created = await dbInsertNote(client, userId, note.title, note.content ?? '');
    if (note.is_pinned) {
      await dbUpdateNote(client, created.id, { is_pinned: true });
    }
  }

  for (const session of localData.focusSessions) {
    await dbInsertFocusSession(
      client,
      userId,
      session.durationMinutes,
      session.dateIso,
      session.taskId ? taskIdMap.get(session.taskId) ?? null : null
    );
  }

  return fetchWorkspaceFromSupabase(client);
}
