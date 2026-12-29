import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  CalendarClock,
  Check,
  CheckCircle2,
  ClipboardList,
  Database,
  Flame,
  ListTodo,
  Pin,
  Repeat,
  Sparkles,
  Target,
} from 'lucide-react';
import { Card, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { useToast } from '../../components/ui/Toast';
import { supabaseConfig } from '../../lib/supabase/client';
import { toISODateLocal } from '../../utils/date';
import { cn } from '../../utils/cn';
import { usePreferences } from '../preferences/PreferencesContext';
import { useProfile } from '../profile/ProfileContext';
import { FocusTimer } from '../focus/FocusTimer';
import { stripMarkdownForPreview } from '../notes/markdown';
import { computeHabitStreak } from '../workspace/analytics';
import { DASHBOARD_EXTRA } from '../workspace/featureCopy';
import { WORKSPACE_LABELS } from '../workspace/labels';
import { buildSmartInsights, computeRoutineScore } from '../workspace/scoring';
import { useWorkspace } from '../workspace/WorkspaceContext';
import { DashboardHero } from './DashboardHero';
import { MiniCalendar } from './MiniCalendar';
import { RoutineScoreCard } from './RoutineScoreCard';

export function DashboardPage() {
  const { preferences, t } = usePreferences();
  const { profile, effectiveName } = useProfile();
  const labels = WORKSPACE_LABELS[preferences.language];
  const dx = DASHBOARD_EXTRA[preferences.language];
  const locale = preferences.language;
  const { data, isEmpty, syncMode, addTask, toggleTaskComplete, toggleHabitLog, loadSampleData } =
    useWorkspace();
  const { showToast } = useToast();

  const todayIso = useMemo(() => toISODateLocal(new Date()), []);
  const [selectedIso, setSelectedIso] = useState<string>(todayIso);
  const [quickTitle, setQuickTitle] = useState('');

  const selectedTasks = useMemo(
    () =>
      data.tasks
        .filter((task) => task.task_date === selectedIso)
        .sort((a, b) => (a.start_time ?? '99:99').localeCompare(b.start_time ?? '99:99')),
    [data.tasks, selectedIso]
  );

  const markedDates = useMemo(() => new Set(data.tasks.map((task) => task.task_date)), [data.tasks]);

  const activeHabits = useMemo(() => data.habits.filter((h) => h.is_active), [data.habits]);
  const completedHabitsToday = useMemo(
    () =>
      activeHabits.filter((h) =>
        data.habitLogs.some((l) => l.habit_id === h.id && l.log_date === todayIso && l.is_completed)
      ).length,
    [activeHabits, data.habitLogs, todayIso]
  );

  const bestStreak = useMemo(() => {
    if (activeHabits.length === 0) return 0;
    return activeHabits.reduce((max, h) => {
      const s = computeHabitStreak(h.id, data.habitLogs, todayIso).currentStreak;
      return s > max ? s : max;
    }, 0);
  }, [activeHabits, data.habitLogs, todayIso]);

  const todayTasksAll = data.tasks.filter((task) => task.task_date === todayIso);
  const todayCompletedCount = todayTasksAll.filter((task) => task.status === 'Completed').length;
  const todayProgressPct =
    todayTasksAll.length > 0 ? Math.round((todayCompletedCount / todayTasksAll.length) * 100) : 0;

  const routineScore = useMemo(() => computeRoutineScore(data, todayIso), [data, todayIso]);
  const smartInsights = useMemo(
    () => buildSmartInsights(data, todayIso, locale),
    [data, todayIso, locale]
  );

  const focusGoalMinutes = preferences.dailyFocusGoal;
  const focusGoalPct = Math.min(
    100,
    focusGoalMinutes > 0 ? Math.round((routineScore.focusMinutesToday / focusGoalMinutes) * 100) : 0
  );

  const upcomingDeadlines = useMemo(
    () =>
      data.tasks
        .filter((task) => task.status !== 'Completed' && task.status !== 'Cancelled')
        .sort((a, b) => a.task_date.localeCompare(b.task_date) || (a.start_time ?? '99:99').localeCompare(b.start_time ?? '99:99'))
        .slice(0, 3),
    [data.tasks]
  );

  const recentNotes = useMemo(
    () =>
      data.notes
        .slice()
        .sort((a, b) => {
          if (Boolean(a.is_pinned) !== Boolean(b.is_pinned)) {
            return a.is_pinned ? -1 : 1;
          }
          return b.updated_at.localeCompare(a.updated_at);
        })
        .slice(0, 3),
    [data.notes]
  );

  const categoryMap = useMemo(() => {
    const map = new Map<string, { name: string; color: string }>();
    for (const c of data.categories) {
      map.set(c.id, { name: c.name, color: c.color ?? '#718096' });
    }
    return map;
  }, [data.categories]);

  const userDisplayName = effectiveName || null;

  const syncLabel = !isEmpty
    ? syncMode === 'supabase'
      ? 'Supabase Cloud Sync'
      : supabaseConfig.isConfigured
        ? t.dashboard.supabaseConfiguredTitle
        : null
    : null;

  const formatHabitFreq = (raw: string) => {
    const low = raw.toLowerCase();
    if (low === 'daily' || low === 'harian' || low === '每日') return labels.daily;
    if (low === 'weekly' || low === 'mingguan' || low === '每周') return labels.weekly;
    return raw;
  };

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const title = quickTitle.trim();
    if (!title) return;
    addTask({
      title,
      task_date: selectedIso,
      priority: preferences.defaultPriority,
      status: 'Pending',
      category_id: data.categories[0]?.id ?? null,
    });
    setQuickTitle('');
    showToast({
      tone: 'success',
      title: labels.addTask,
      description: title,
    });
  };

  return (
    <div className="space-y-6">
      {/* Dynamic Time-of-Day Greeting Hero + Integrated Quick-Add */}
      <DashboardHero
        locale={locale}
        userName={userDisplayName}
        avatarUrl={profile.avatarUrl}
        avatarAccent={profile.avatarAccent}
        todayTasksTotal={todayTasksAll.length}
        todayTasksDone={todayCompletedCount}
        habitsTotal={activeHabits.length}
        habitsDone={completedHabitsToday}
        bestStreak={bestStreak}
        quickTitle={quickTitle}
        onQuickTitleChange={setQuickTitle}
        onQuickAdd={handleQuickAdd}
        quickPlaceholder={labels.quickAddPlaceholder}
        quickButtonLabel={labels.quickAddBtn}
        syncLabel={syncLabel}
        isHighContrast={preferences.theme === 'contrast'}
      />

      {/* Onboarding banner ONLY when workspace is empty */}
      {isEmpty ? (
        <section className="flex flex-col gap-4 rounded-2xl border border-rutin-border/90 bg-rutin-surface/90 backdrop-blur-sm p-5 shadow-[var(--rutin-shadow-card)] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5 min-w-0">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rutin-primary-soft text-rutin-primary ring-1 ring-rutin-primary/15">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold tracking-tight text-rutin-text">
                {labels.localModeNotice}
              </h2>
              <p className="mt-0.5 text-xs sm:text-sm text-rutin-muted leading-relaxed">
                {t.dashboard.supabaseUnconfiguredDesc}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                loadSampleData();
                showToast({
                  tone: 'info',
                  title: labels.loadSample,
                  description: labels.sampleLoadedToast,
                });
              }}
            >
              <Database className="h-4 w-4" aria-hidden="true" />
              <span>{labels.loadSample}</span>
            </Button>
          </div>
        </section>
      ) : null}

      {/* 4 Live KPI Summary Cards */}
      <section aria-label={t.nav.statistics} className="grid grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        <Card className="p-4 sm:p-5 flex flex-col justify-between h-full transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--rutin-shadow-card-hover)]">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-rutin-muted">{t.dashboard.summaryTotal}</p>
            <ListTodo className="h-4 w-4 shrink-0 text-rutin-primary/80" aria-hidden="true" />
          </div>
          <div>
            <p className="mt-3 text-3xl font-bold tracking-tight text-rutin-text tabular-nums">
              {data.tasks.length}
            </p>
            <p className="mt-1 text-xs text-rutin-muted tabular-nums">
              {todayTasksAll.length} {t.common.today.toLowerCase()}
            </p>
          </div>
        </Card>

        <Card className="p-4 sm:p-5 flex flex-col justify-between h-full transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--rutin-shadow-card-hover)]">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-rutin-muted">{t.dashboard.summaryCompleted}</p>
            <CheckCircle2 className="h-4 w-4 shrink-0 text-rutin-success/85" aria-hidden="true" />
          </div>
          <div>
            <p className="mt-3 text-3xl font-bold tracking-tight text-rutin-text tabular-nums">
              {todayCompletedCount}
              <span className="text-base font-medium text-rutin-muted">
                /{todayTasksAll.length}
              </span>
            </p>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-rutin-surface-subtle">
              <div
                className="h-full rounded-full bg-rutin-success transition-all duration-300"
                style={{ width: `${todayProgressPct}%` }}
              />
            </div>
          </div>
        </Card>

        <Card className="p-4 sm:p-5 flex flex-col justify-between h-full transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--rutin-shadow-card-hover)]">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-rutin-muted">{t.dashboard.summaryHabits}</p>
            <Repeat className="h-4 w-4 shrink-0 text-rutin-warning/85" aria-hidden="true" />
          </div>
          <div>
            <p className="mt-3 text-3xl font-bold tracking-tight text-rutin-text tabular-nums">
              {completedHabitsToday}
              <span className="text-base font-medium text-rutin-muted">/{activeHabits.length}</span>
            </p>
            <p className="mt-1 text-xs text-rutin-muted">{t.common.today}</p>
          </div>
        </Card>

        <Card className="p-4 sm:p-5 flex flex-col justify-between h-full transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--rutin-shadow-card-hover)]">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-rutin-muted">{t.dashboard.summaryNotes}</p>
            <BookOpen className="h-4 w-4 shrink-0 text-rutin-primary/80" aria-hidden="true" />
          </div>
          <div>
            <p className="mt-3 text-3xl font-bold tracking-tight text-rutin-text tabular-nums">
              {data.notes.length}
            </p>
            <p className="mt-1 text-xs text-rutin-muted">
              <Link to="/catatan" className="font-medium text-rutin-primary hover:underline underline-offset-4">
                {t.common.open}
              </Link>
            </p>
          </div>
        </Card>
      </section>

      {/* Daily Focus Goal Bar */}
      <Card className="p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rutin-primary-soft text-rutin-primary">
              <Target className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-semibold text-rutin-text">{dx.focusGoalTitle}</h2>
                <span className="text-xs font-semibold text-rutin-primary tabular-nums">
                  {routineScore.focusMinutesToday}/{focusGoalMinutes} {labels.minutes} ({focusGoalPct}%)
                </span>
              </div>
              {focusGoalPct >= 100 ? (
                <p className="text-xs font-medium text-rutin-success mt-0.5">{dx.focusGoalDone}</p>
              ) : null}
            </div>
          </div>
          <Link
            to="/pengaturan"
            className="text-xs font-semibold text-rutin-primary hover:text-rutin-primary-dark whitespace-nowrap shrink-0"
          >
            {dx.editGoal}
          </Link>
        </div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-rutin-surface-subtle">
          <div
            className={cn(
              'h-full rounded-full transition-all duration-300',
              focusGoalPct >= 100 ? 'bg-rutin-success' : 'bg-rutin-primary'
            )}
            style={{ width: `${focusGoalPct}%` }}
          />
        </div>
      </Card>

      {/* Live Routine Score & Smart Insights */}
      {!isEmpty ? (
        <section aria-label={dx.routineScoreLabel}>
          <RoutineScoreCard score={routineScore} insights={smartInsights} locale={locale} />
        </section>
      ) : null}

      {/* Main row: Selected date activities + MiniCalendar */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        <Card className="lg:col-span-2 flex flex-col">
          <CardHeader
            title={t.dashboard.todayTasksTitle}
            description={`${t.dashboard.selectedDatePrefix} ${selectedIso}`}
            action={
              <Link
                to="/aktivitas"
                className="text-sm font-medium text-rutin-primary hover:text-rutin-primary-dark whitespace-nowrap"
              >
                {t.common.manage}
              </Link>
            }
          />
          <div className="flex-1 border-t border-rutin-border">
            {selectedTasks.length > 0 ? (
              <ul className="divide-y divide-rutin-border">
                {selectedTasks.map((task) => {
                  const done = task.status === 'Completed';
                  const cat = task.category_id ? categoryMap.get(task.category_id) : null;
                  return (
                    <li
                      key={task.id}
                      className="flex items-start justify-between gap-3 py-3.5"
                    >
                      <button
                        type="button"
                        onClick={() => toggleTaskComplete(task.id)}
                        aria-label={`${done ? 'Mark incomplete' : 'Mark complete'}: ${task.title}`}
                        className="flex items-start gap-3 text-left min-w-0 flex-1 cursor-pointer group"
                      >
                        <span
                          className={cn(
                            'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors',
                            done
                              ? 'border-rutin-success bg-rutin-success text-white'
                              : 'border-rutin-border bg-rutin-surface group-hover:border-rutin-primary'
                          )}
                        >
                          {done ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : null}
                        </span>
                        <div className="min-w-0">
                          <p
                            className={cn(
                              'text-sm font-medium leading-snug',
                              done ? 'line-through text-rutin-muted' : 'text-rutin-text'
                            )}
                          >
                            {task.title}
                          </p>
                          <p className="mt-0.5 text-xs text-rutin-muted tabular-nums">
                            {[
                              task.start_time ? `${task.start_time}${task.end_time ? `–${task.end_time}` : ''}` : null,
                              cat?.name ?? null,
                              task.priority,
                            ]
                              .filter(Boolean)
                              .join(' · ')}
                          </p>
                        </div>
                      </button>
                      <span
                        className={cn(
                          'shrink-0 text-xs font-medium whitespace-nowrap',
                          task.status === 'Completed'
                            ? 'text-rutin-success'
                            : task.status === 'In Progress'
                              ? 'text-rutin-primary'
                              : 'text-rutin-muted'
                        )}
                      >
                        {task.status}
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <EmptyState
                icon={ClipboardList}
                title={t.dashboard.todayTasksEmptyTitle}
                description={t.dashboard.todayTasksEmptyDesc}
              />
            )}
          </div>
        </Card>

        <Card>
          <CardHeader
            title={t.dashboard.calendarTitle}
            description={t.dashboard.calendarDesc}
            action={
              <Link
                to="/kalender"
                className="text-sm font-medium text-rutin-primary hover:text-rutin-primary-dark whitespace-nowrap"
              >
                {t.common.open}
              </Link>
            }
          />
          <MiniCalendar
            selectedIso={selectedIso}
            markedDates={markedDates}
            onSelectDate={setSelectedIso}
          />
        </Card>
      </section>

      {/* Bottom row: Habits quick check-in + Focus Timer */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        <Card className="lg:col-span-2 flex flex-col">
          <CardHeader
            title={t.dashboard.habitsTitle}
            description={t.dashboard.habitsDesc}
            action={
              <Link
                to="/kebiasaan"
                className="text-sm font-medium text-rutin-primary hover:text-rutin-primary-dark whitespace-nowrap"
              >
                {t.common.manage}
              </Link>
            }
          />
          <div className="flex-1 border-t border-rutin-border">
            {activeHabits.length > 0 ? (
              <ul className="divide-y divide-rutin-border">
                {activeHabits.map((habit) => {
                  const isDone = data.habitLogs.some(
                    (l) => l.habit_id === habit.id && l.log_date === todayIso && l.is_completed
                  );
                  const streak = computeHabitStreak(habit.id, data.habitLogs, todayIso);
                  return (
                    <li
                      key={habit.id}
                      className="flex items-center justify-between gap-3 py-3.5"
                    >
                      <button
                        type="button"
                        onClick={() => toggleHabitLog(habit.id, todayIso)}
                        className="flex items-center gap-3 text-left min-w-0 flex-1 cursor-pointer group"
                      >
                        <span
                          className={cn(
                            'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors',
                            isDone
                              ? 'border-rutin-success bg-rutin-success text-white'
                              : 'border-rutin-border bg-rutin-surface group-hover:border-rutin-primary'
                          )}
                        >
                          {isDone ? <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> : null}
                        </span>
                        <div className="min-w-0">
                          <p
                            className={cn(
                              'text-sm font-medium truncate',
                              isDone ? 'text-rutin-muted line-through' : 'text-rutin-text'
                            )}
                          >
                            {habit.name}
                          </p>
                          <p className="text-xs text-rutin-muted">{formatHabitFreq(habit.frequency)}</p>
                        </div>
                      </button>

                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-rutin-warning tabular-nums shrink-0">
                        <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {streak.currentStreak} {labels.days}
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <EmptyState
                icon={Repeat}
                title={t.dashboard.habitsEmptyTitle}
                description={t.dashboard.habitsEmptyDesc}
              />
            )}
          </div>
        </Card>

        <Card>
          <CardHeader title={labels.focusTitle} />
          <FocusTimer />
        </Card>
      </section>

      {/* Extra row: Upcoming Deadlines + Pinned / Recent Notes */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <Card className="flex flex-col">
          <CardHeader
            title={dx.upcomingTitle}
            action={
              <Link
                to="/aktivitas"
                className="text-sm font-medium text-rutin-primary hover:text-rutin-primary-dark whitespace-nowrap"
              >
                {t.common.manage}
              </Link>
            }
          />
          <div className="flex-1 border-t border-rutin-border">
            {upcomingDeadlines.length > 0 ? (
              <ul className="divide-y divide-rutin-border">
                {upcomingDeadlines.map((task) => {
                  const isOverdue = task.task_date < todayIso;
                  return (
                    <li key={task.id} className="flex items-center justify-between gap-3 py-3">
                      <button
                        type="button"
                        onClick={() => toggleTaskComplete(task.id)}
                        className="flex items-start gap-2.5 text-left min-w-0 flex-1 cursor-pointer group"
                      >
                        <span className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border border-rutin-border bg-rutin-surface group-hover:border-rutin-primary" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-rutin-text truncate">{task.title}</p>
                          <p className="mt-0.5 text-xs text-rutin-muted tabular-nums flex items-center gap-1.5">
                            <CalendarClock className="h-3 w-3 shrink-0" aria-hidden="true" />
                            <span>{task.task_date}</span>
                            {isOverdue ? (
                              <span className="font-semibold text-rutin-danger">· {dx.overdueLabel}</span>
                            ) : null}
                          </p>
                        </div>
                      </button>
                      <span className="text-xs font-medium text-rutin-muted shrink-0">
                        {task.priority}
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="py-8 text-center text-sm text-rutin-muted">{dx.upcomingEmpty}</p>
            )}
          </div>
        </Card>

        <Card className="flex flex-col">
          <CardHeader
            title={dx.recentNotesTitle}
            action={
              <Link
                to="/catatan"
                className="text-sm font-medium text-rutin-primary hover:text-rutin-primary-dark whitespace-nowrap"
              >
                {t.common.open}
              </Link>
            }
          />
          <div className="flex-1 border-t border-rutin-border">
            {recentNotes.length > 0 ? (
              <ul className="divide-y divide-rutin-border">
                {recentNotes.map((note) => (
                  <li key={note.id} className="py-3">
                    <Link to="/catatan" className="block group">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-rutin-text truncate group-hover:text-rutin-primary transition-colors">
                          {note.title || labels.newNote}
                        </p>
                        {note.is_pinned ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-rutin-primary shrink-0">
                            <Pin className="h-3 w-3" aria-hidden="true" />
                            {dx.pinnedBadge}
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-0.5 text-xs text-rutin-muted line-clamp-2">
                        {stripMarkdownForPreview(note.content ?? '') || '—'}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-8 text-center text-sm text-rutin-muted">{dx.recentNotesEmpty}</p>
            )}
          </div>
        </Card>
      </section>
    </div>
  );
}
