import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addDaysIso,
  computeCategoryBreakdown,
  computeFocusSummary,
  computeHabitStreak,
  computePriorityBreakdown,
  countWords,
  filterTasks,
  filterTasksByScope,
  sortTasks,
  validateWorkspaceImport,
} from './analytics';
import { DEFAULT_CATEGORIES, LOCAL_USER_ID, type WorkspaceData } from './types';

test('addDaysIso handles month and year boundaries cleanly', () => {
  assert.equal(addDaysIso('2026-12-31', 1), '2027-01-01');
  assert.equal(addDaysIso('2026-03-01', -1), '2026-02-28');
});

test('filterTasks filters by status, priority, category, date, and search query', () => {
  const tasks = [
    {
      id: '1',
      user_id: LOCAL_USER_ID,
      category_id: 'cat-sekolah',
      title: 'Belajar Matematika',
      description: 'Bab matriks',
      task_date: '2026-12-22',
      start_time: '08:00',
      end_time: '09:30',
      priority: 'High' as const,
      status: 'Pending' as const,
      created_at: '2026-12-22T01:00:00Z',
      updated_at: '2026-12-22T01:00:00Z',
    },
    {
      id: '2',
      user_id: LOCAL_USER_ID,
      category_id: 'cat-olahraga',
      title: 'Lari pagi',
      description: '5km taman',
      task_date: '2026-12-22',
      start_time: '06:00',
      end_time: '06:45',
      priority: 'Medium' as const,
      status: 'Completed' as const,
      created_at: '2026-12-22T00:00:00Z',
      updated_at: '2026-12-22T00:00:00Z',
    },
  ];

  assert.equal(filterTasks(tasks, { status: 'Pending' }).length, 1);
  assert.equal(filterTasks(tasks, { priority: 'Medium' })[0].id, '2');
  assert.equal(filterTasks(tasks, { query: 'matriks' })[0].id, '1');
  assert.equal(filterTasks(tasks, { categoryId: 'cat-olahraga' }).length, 1);
  // Default sort by start_time puts 06:00 before 08:00
  assert.equal(filterTasks(tasks, {})[0].id, '2');
});

test('computeHabitStreak calculates current streak, best streak, and 7-day count', () => {
  const logs = [
    { id: '1', habit_id: 'h1', log_date: '2026-12-15', is_completed: true, created_at: '' },
    { id: '2', habit_id: 'h1', log_date: '2026-12-16', is_completed: true, created_at: '' },
    { id: '3', habit_id: 'h1', log_date: '2026-12-17', is_completed: true, created_at: '' },
    { id: '4', habit_id: 'h1', log_date: '2026-12-18', is_completed: true, created_at: '' },
    // gap on 19
    { id: '5', habit_id: 'h1', log_date: '2026-12-20', is_completed: true, created_at: '' },
    { id: '6', habit_id: 'h1', log_date: '2026-12-21', is_completed: true, created_at: '' },
    { id: '7', habit_id: 'h1', log_date: '2026-12-22', is_completed: true, created_at: '' },
  ];

  const streak = computeHabitStreak('h1', logs, '2026-12-22');
  assert.equal(streak.currentStreak, 3);
  assert.equal(streak.bestStreak, 4);
  assert.equal(streak.completedLast7Days, 6);
});

test('computeCategoryBreakdown and computeFocusSummary compute real percentages', () => {
  const data: WorkspaceData = {
    categories: DEFAULT_CATEGORIES,
    tasks: [
      {
        id: 't1',
        user_id: LOCAL_USER_ID,
        category_id: 'cat-sekolah',
        title: 'A',
        description: null,
        task_date: '2026-12-22',
        start_time: null,
        end_time: null,
        priority: 'Low',
        status: 'Completed',
        created_at: '',
        updated_at: '',
      },
      {
        id: 't2',
        user_id: LOCAL_USER_ID,
        category_id: 'cat-sekolah',
        title: 'B',
        description: null,
        task_date: '2026-12-22',
        start_time: null,
        end_time: null,
        priority: 'Low',
        status: 'Pending',
        created_at: '',
        updated_at: '',
      },
      {
        id: 't3',
        user_id: LOCAL_USER_ID,
        category_id: 'cat-olahraga',
        title: 'C',
        description: null,
        task_date: '2026-12-22',
        start_time: null,
        end_time: null,
        priority: 'Low',
        status: 'Pending',
        created_at: '',
        updated_at: '',
      },
    ],
    habits: [],
    habitLogs: [],
    notes: [],
    focusSessions: [
      { id: 'f1', durationMinutes: 25, completedAt: '', dateIso: '2026-12-22' },
      { id: 'f2', durationMinutes: 15, completedAt: '', dateIso: '2026-12-21' },
    ],
  };

  const breakdown = computeCategoryBreakdown(data);
  assert.equal(breakdown.length, 2);
  assert.equal(breakdown[0].id, 'cat-sekolah');
  assert.equal(breakdown[0].percent, 67);

  const focus = computeFocusSummary(data.focusSessions, '2026-12-22');
  assert.equal(focus.totalSessions, 2);
  assert.equal(focus.totalMinutes, 40);
  assert.equal(focus.todayMinutes, 25);
});

test('countWords and validateWorkspaceImport behave strictly', () => {
  assert.equal(countWords('   '), 0);
  assert.equal(countWords('Satu dua   tiga'), 3);
  assert.equal(validateWorkspaceImport({ tasks: [] }), null);
  assert.ok(
    validateWorkspaceImport({
      categories: [],
      tasks: [],
      habits: [],
      habitLogs: [],
      notes: [],
    })
  );
});

test('filterTasksByScope, sortTasks, and computePriorityBreakdown work accurately', () => {
  const mk = (
    id: string,
    title: string,
    task_date: string,
    priority: 'High' | 'Medium' | 'Low',
    status: 'Pending' | 'In Progress' | 'Completed' | 'Cancelled'
  ) => ({
    id,
    user_id: LOCAL_USER_ID,
    category_id: null,
    title,
    description: null,
    task_date,
    start_time: null,
    end_time: null,
    priority,
    status,
    created_at: '',
    updated_at: '',
  });

  const tasks = [
    mk('1', 'Zebra', '2026-12-20', 'Low', 'Pending'), // overdue
    mk('2', 'Alpha', '2026-12-22', 'High', 'In Progress'), // today
    mk('3', 'Beta', '2026-12-25', 'Medium', 'Pending'), // upcoming
    mk('4', 'Done', '2026-12-21', 'High', 'Completed'), // completed
  ];

  assert.equal(filterTasksByScope(tasks, 'TODAY', '2026-12-22').length, 1);
  assert.equal(filterTasksByScope(tasks, 'OVERDUE', '2026-12-22')[0].id, '1');
  assert.equal(filterTasksByScope(tasks, 'UPCOMING', '2026-12-22')[0].id, '3');
  assert.equal(filterTasksByScope(tasks, 'COMPLETED', '2026-12-22')[0].id, '4');

  assert.equal(sortTasks(tasks, 'priority_desc')[0].priority, 'High');
  assert.equal(sortTasks(tasks, 'title_asc')[0].title, 'Alpha');
  assert.equal(sortTasks(tasks, 'date_desc')[0].id, '3');
  assert.equal(sortTasks(tasks, 'status')[0].id, '2');

  const pr = computePriorityBreakdown(tasks);
  assert.equal(pr[0].priority, 'High');
  assert.equal(pr[0].count, 2);
  assert.equal(pr[0].percent, 50);
});

test('computeLastNDaysStats, computeWeekdayProductivity, and byte helpers work correctly', async () => {
  const {
    computeLastNDaysStats,
    computeWeekdayProductivity,
    estimateJsonByteSize,
    formatBytes,
  } = await import('./analytics');

  const data: WorkspaceData = {
    categories: DEFAULT_CATEGORIES,
    tasks: [
      {
        id: 't1',
        user_id: LOCAL_USER_ID,
        category_id: null,
        title: 'Monday task',
        description: null,
        task_date: '2026-12-21', // Monday
        start_time: null,
        end_time: null,
        priority: 'High',
        status: 'Completed',
        created_at: '',
        updated_at: '',
      },
      {
        id: 't2',
        user_id: LOCAL_USER_ID,
        category_id: null,
        title: 'Wednesday task',
        description: null,
        task_date: '2026-12-23', // Wednesday
        start_time: null,
        end_time: null,
        priority: 'Low',
        status: 'Pending',
        created_at: '',
        updated_at: '',
      },
    ],
    habits: [],
    habitLogs: [],
    notes: [],
    focusSessions: [{ id: 'f1', durationMinutes: 25, completedAt: '', dateIso: '2026-12-23' }],
  };

  const stats14 = computeLastNDaysStats(data, 14, new Date(2026, 11, 23));
  assert.equal(stats14.length, 14);
  assert.equal(stats14[13].focusMinutes, 25);
  assert.equal(stats14[11].tasksCompleted, 1);

  const weekdays = computeWeekdayProductivity(data.tasks);
  assert.equal(weekdays.length, 7);
  assert.equal(weekdays[0].dayIndex, 1); // Monday first
  assert.equal(weekdays[0].completedCount, 1);
  assert.equal(weekdays[0].completionRate, 100);
  assert.equal(weekdays[2].dayIndex, 3); // Wednesday
  assert.equal(weekdays[2].completionRate, 0);

  assert.ok(estimateJsonByteSize({ hello: 'world' }) > 10);
  assert.equal(formatBytes(512), '512 B');
  assert.equal(formatBytes(2048), '2.0 KB');
});
