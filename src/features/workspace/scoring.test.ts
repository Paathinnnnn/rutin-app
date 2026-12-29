import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildSmartInsights,
  buildTasksCsv,
  computeRoutineScore,
  escapeCsvCell,
  instantiateRoutineTemplate,
  ROUTINE_TEMPLATES,
} from './scoring.ts';
import { DEFAULT_CATEGORIES, EMPTY_WORKSPACE, type WorkspaceData } from './types.ts';

test('computeRoutineScore returns 0 and "-" grade for an empty workspace', () => {
  const result = computeRoutineScore(EMPTY_WORKSPACE, '2026-12-22');
  assert.equal(result.total, 0);
  assert.equal(result.grade, '-');
  assert.equal(result.overdueCount, 0);
});

test('computeRoutineScore computes weighted score across tasks, habits, focus, and planning', () => {
  const data: WorkspaceData = {
    categories: DEFAULT_CATEGORIES,
    tasks: [
      {
        id: 't1',
        user_id: 'u1',
        category_id: 'cat-sekolah',
        title: 'Task 1',
        description: null,
        task_date: '2026-12-22',
        start_time: '08:00',
        end_time: '09:00',
        priority: 'High',
        status: 'Completed',
        created_at: '2026-12-22T01:00:00Z',
        updated_at: '2026-12-22T02:00:00Z',
      },
      {
        id: 't2',
        user_id: 'u1',
        category_id: 'cat-pekerjaan',
        title: 'Task 2',
        description: null,
        task_date: '2026-12-22',
        start_time: '10:00',
        end_time: '11:00',
        priority: 'Medium',
        status: 'Pending',
        created_at: '2026-12-22T01:00:00Z',
        updated_at: '2026-12-22T01:00:00Z',
      },
      {
        id: 't-old',
        user_id: 'u1',
        category_id: null,
        title: 'Overdue Task',
        description: null,
        task_date: '2026-12-20',
        start_time: null,
        end_time: null,
        priority: 'High',
        status: 'Pending',
        created_at: '2026-12-20T01:00:00Z',
        updated_at: '2026-12-20T01:00:00Z',
      },
    ],
    habits: [
      {
        id: 'h1',
        user_id: 'u1',
        name: 'Minum air',
        description: null,
        frequency: 'Harian',
        start_date: '2026-12-10',
        is_active: true,
        created_at: '2026-12-10T00:00:00Z',
      },
    ],
    habitLogs: [
      { id: 'l1', habit_id: 'h1', log_date: '2026-12-22', is_completed: true, created_at: '' },
      { id: 'l2', habit_id: 'h1', log_date: '2026-12-21', is_completed: true, created_at: '' },
      { id: 'l3', habit_id: 'h1', log_date: '2026-12-20', is_completed: true, created_at: '' },
    ],
    notes: [
      {
        id: 'n1',
        user_id: 'u1',
        title: 'Catatan',
        content: 'Refleksi',
        created_at: '2026-12-22T00:00:00Z',
        updated_at: '2026-12-22T05:00:00Z',
      },
    ],
    focusSessions: [
      { id: 'f1', durationMinutes: 25, completedAt: '2026-12-22T03:00:00Z', dateIso: '2026-12-22' },
    ],
  };

  const score = computeRoutineScore(data, '2026-12-22');
  assert.equal(score.taskScore, 20); // 1/2 * 40
  assert.equal(score.habitScore, 30); // 1/1 * 30
  assert.equal(score.focusScore, 10); // 25/50 * 20
  assert.equal(score.planScore, 10); // tasks today + note updated today
  assert.equal(score.total, 70);
  assert.equal(score.grade, 'B');
  assert.equal(score.overdueCount, 1);

  const insights = buildSmartInsights(data, '2026-12-22', 'id');
  assert.equal(insights.length, 2);
  assert.equal(insights[0].id, 'overdue');
});

test('instantiateRoutineTemplate maps category hints and dates correctly', () => {
  const created = instantiateRoutineTemplate(ROUTINE_TEMPLATES[0], '2026-12-25', DEFAULT_CATEGORIES);
  assert.equal(created.length, 3);
  assert.equal(created[0].task_date, '2026-12-25');
  assert.equal(created[0].category_id, 'cat-olahraga');
  assert.equal(created[2].category_id, 'cat-pekerjaan');
});

test('escapeCsvCell and buildTasksCsv neutralize formula injection and quote commas', () => {
  assert.equal(escapeCsvCell('=SUM(A1:A2)'), "'=SUM(A1:A2)");
  assert.equal(escapeCsvCell('Hello, "World"'), '"Hello, ""World"""');

  const csv = buildTasksCsv(
    [
      {
        id: 't1',
        user_id: 'u1',
        category_id: 'cat-sekolah',
        title: 'Latihan, Soal',
        description: '+dangerous',
        task_date: '2026-12-22',
        start_time: '09:00',
        end_time: '10:00',
        priority: 'High',
        status: 'Pending',
        created_at: '',
        updated_at: '',
      },
    ],
    DEFAULT_CATEGORIES
  );

  const lines = csv.split('\n');
  assert.equal(lines.length, 2);
  assert.match(lines[1], /"Latihan, Soal"/);
  assert.match(lines[1], /'\+dangerous/);
  assert.match(lines[1], /Sekolah/);
});
