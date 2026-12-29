/**
 * Database entity types aligned with docs/ERD.md.
 *
 * Conflict note: ERD.md lists `users.password_hash`, while AGENTS.md mandates
 * Supabase Auth (`auth.users`). Credentials belong in `auth.users` and public
 * user metadata lives in `profiles` without any password hash field.
 */

export type TaskPriority = 'Low' | 'Medium' | 'High';

export type TaskStatus = 'Pending' | 'In Progress' | 'Completed' | 'Cancelled';

export interface ProfileRecord {
  id: string;
  name: string;
  email: string;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface CategoryRecord {
  id: string;
  user_id: string;
  name: string;
  color: string | null;
  created_at: string;
}

export interface TaskRecord {
  id: string;
  user_id: string;
  category_id: string | null;
  title: string;
  description: string | null;
  task_date: string;
  start_time: string | null;
  end_time: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  created_at: string;
  updated_at: string;
}

export interface HabitRecord {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  frequency: string;
  start_date: string;
  is_active: boolean;
  created_at: string;
}

export interface HabitLogRecord {
  id: string;
  habit_id: string;
  log_date: string;
  is_completed: boolean;
  created_at: string;
}

export interface NoteRecord {
  id: string;
  user_id: string;
  title: string;
  content: string | null;
  created_at: string;
  updated_at: string;
}
