import { useMemo, useState } from 'react';
import {
  CalendarDays,
  CalendarRange,
  Check,
  ChevronLeft,
  ChevronRight,
  List,
  Plus,
  Trash2,
} from 'lucide-react';
import { Card, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { useToast } from '../../components/ui/Toast';
import type { TaskPriority } from '../../types/database';
import {
  buildMonthMatrix,
  formatLocalizedDate,
  formatMonthYear,
  getShortWeekdays,
  toISODateLocal,
} from '../../utils/date';
import { cn } from '../../utils/cn';
import { usePreferences } from '../preferences/PreferencesContext';
import { CALENDAR_EXTRA } from '../workspace/featureCopy';
import { WORKSPACE_LABELS } from '../workspace/labels';
import { useWorkspace } from '../workspace/WorkspaceContext';

export function CalendarPage() {
  const { preferences, t } = usePreferences();
  const labels = WORKSPACE_LABELS[preferences.language];
  const cx = CALENDAR_EXTRA[preferences.language];
  const locale = preferences.language;
  const { data, addTask, toggleTaskComplete, deleteTask } = useWorkspace();
  const { showToast } = useToast();

  const today = useMemo(() => new Date(), []);
  const todayIso = toISODateLocal(today);
  const [viewMode, setViewMode] = useState<'month' | 'agenda'>('month');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState<Date>(today);
  const [quickTitle, setQuickTitle] = useState('');
  const [quickPriority, setQuickPriority] = useState<TaskPriority>(preferences.defaultPriority);

  const cells = useMemo(
    () => buildMonthMatrix(viewYear, viewMonth, today),
    [viewYear, viewMonth, today]
  );

  const categoryColorMap = useMemo(() => {
    const map = new Map<string, { name: string; color: string }>();
    for (const c of data.categories) {
      map.set(c.id, { name: c.name, color: c.color ?? '#3478F6' });
    }
    return map;
  }, [data.categories]);

  const filteredTasks = useMemo(() => {
    if (categoryFilter === 'ALL') return data.tasks;
    return data.tasks.filter((task) => task.category_id === categoryFilter);
  }, [data.tasks, categoryFilter]);

  const tasksByDate = useMemo(() => {
    const map = new Map<string, typeof filteredTasks>();
    for (const task of filteredTasks) {
      const list = map.get(task.task_date) ?? [];
      list.push(task);
      map.set(task.task_date, list);
    }
    return map;
  }, [filteredTasks]);

  // Monthly Summary metrics for active month
  const monthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-`;
  const monthSummary = useMemo(() => {
    const monthTasks = filteredTasks.filter((task) => task.task_date.startsWith(monthPrefix));
    const completed = monthTasks.filter((task) => task.status === 'Completed').length;
    const rate = monthTasks.length > 0 ? Math.round((completed / monthTasks.length) * 100) : 0;

    const counts = new Map<string, number>();
    for (const task of monthTasks) {
      counts.set(task.task_date, (counts.get(task.task_date) ?? 0) + 1);
    }
    let busiestDay = '—';
    let maxCount = 0;
    for (const [iso, count] of counts.entries()) {
      if (count > maxCount) {
        maxCount = count;
        busiestDay = `${iso.slice(8, 10)}/${iso.slice(5, 7)} (${count})`;
      }
    }
    return { scheduled: monthTasks.length, completed, rate, busiestDay };
  }, [filteredTasks, monthPrefix]);

  // Next 14 days agenda list
  const agenda14Days = useMemo(() => {
    const days: Array<{ iso: string; date: Date; tasks: typeof filteredTasks }> = [];
    for (let i = 0; i < 14; i += 1) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
      const iso = toISODateLocal(d);
      const list = (tasksByDate.get(iso) ?? []).slice().sort((a, b) =>
        (a.start_time ?? '99:99').localeCompare(b.start_time ?? '99:99')
      );
      if (list.length > 0) {
        days.push({ iso, date: d, tasks: list });
      }
    }
    return days;
  }, [today, tasksByDate]);

  const weekdays = getShortWeekdays(locale);
  const selectedIso = toISODateLocal(selectedDate);
  const agendaTasks = useMemo(
    () =>
      (tasksByDate.get(selectedIso) ?? []).slice().sort((a, b) =>
        (a.start_time ?? '99:99').localeCompare(b.start_time ?? '99:99')
      ),
    [tasksByDate, selectedIso]
  );

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleToday = () => {
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
    setSelectedDate(today);
  };

  const handleAddOnDate = (e: React.FormEvent) => {
    e.preventDefault();
    const title = quickTitle.trim();
    if (!title) return;
    addTask({
      title,
      task_date: selectedIso,
      priority: quickPriority,
      status: 'Pending',
      category_id:
        categoryFilter !== 'ALL' ? categoryFilter : (data.categories[0]?.id ?? null),
    });
    setQuickTitle('');
    showToast({ tone: 'success', title: labels.addTask, description: title });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-rutin-text">{t.calendar.title}</h1>
          <p className="mt-1 text-sm text-rutin-muted">{t.calendar.subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex items-center gap-1 rounded-lg bg-rutin-surface-subtle p-1">
            <button
              type="button"
              onClick={() => setViewMode('month')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap',
                viewMode === 'month'
                  ? 'bg-rutin-surface text-rutin-primary shadow-sm'
                  : 'text-rutin-muted hover:text-rutin-text'
              )}
            >
              <CalendarRange className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{cx.viewMonth}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('agenda')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap',
                viewMode === 'agenda'
                  ? 'bg-rutin-surface text-rutin-primary shadow-sm'
                  : 'text-rutin-muted hover:text-rutin-text'
              )}
            >
              <List className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{cx.viewAgenda}</span>
            </button>
          </div>
          <Button variant="outline" size="sm" onClick={handleToday}>
            {t.common.today}
          </Button>
        </div>
      </div>

      {/* Monthly Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        <Card className="p-4">
          <p className="text-[11px] font-medium text-rutin-muted">{cx.summaryScheduled}</p>
          <p className="mt-1.5 text-2xl font-bold text-rutin-text tabular-nums">
            {monthSummary.scheduled}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] font-medium text-rutin-muted">{cx.summaryCompleted}</p>
          <p className="mt-1.5 text-2xl font-bold text-rutin-success tabular-nums">
            {monthSummary.completed}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] font-medium text-rutin-muted">{cx.summaryRate}</p>
          <p className="mt-1.5 text-2xl font-bold text-rutin-primary tabular-nums">
            {monthSummary.rate}%
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] font-medium text-rutin-muted">{cx.summaryBusiest}</p>
          <p className="mt-1.5 text-lg font-bold text-rutin-text tabular-nums truncate">
            {monthSummary.busiestDay}
          </p>
        </Card>
      </div>

      {/* Category Filter Pills */}
      {data.categories.length > 0 ? (
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCategoryFilter('ALL')}
            className={cn(
              'rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap',
              categoryFilter === 'ALL'
                ? 'border-rutin-primary bg-rutin-primary-soft text-rutin-primary'
                : 'border-rutin-border bg-rutin-surface text-rutin-muted hover:text-rutin-text'
            )}
          >
            {cx.allCategories}
          </button>
          {data.categories.map((cat) => {
            const active = categoryFilter === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap',
                  active
                    ? 'border-rutin-primary bg-rutin-primary-soft text-rutin-primary'
                    : 'border-rutin-border bg-rutin-surface text-rutin-muted hover:text-rutin-text'
                )}
              >
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: cat.color ?? '#3478F6' }}
                  aria-hidden="true"
                />
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {viewMode === 'month' ? (
          <Card className="lg:col-span-2">
            <div className="flex items-center justify-between gap-4 mb-5">
              <h2 className="text-lg font-semibold text-rutin-text tabular-nums">
                {formatMonthYear(viewYear, viewMonth, locale)}
              </h2>
              <div className="flex items-center gap-1.5">
                <Button
                  variant="outline"
                  size="sm"
                  aria-label={t.common.prevMonth}
                  onClick={handlePrevMonth}
                  className="px-2.5"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  aria-label={t.common.nextMonth}
                  onClick={handleNextMonth}
                  className="px-2.5"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1.5 text-center mb-2">
              {weekdays.map((day) => (
                <div key={day} className="py-1.5 text-xs font-semibold text-rutin-muted">
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {cells.map((cell) => {
                const isSelected = cell.isoDate === selectedIso;
                const dayList = tasksByDate.get(cell.isoDate) ?? [];
                const previewDots = dayList.slice(0, 3);
                return (
                  <button
                    key={cell.isoDate}
                    type="button"
                    onClick={() => setSelectedDate(cell.date)}
                    aria-label={formatLocalizedDate(cell.date, locale)}
                    aria-pressed={isSelected}
                    className={cn(
                      'flex h-14 sm:h-16 flex-col items-start justify-between rounded-xl border p-2 text-left transition-colors duration-150 cursor-pointer',
                      isSelected
                        ? 'border-rutin-primary bg-rutin-primary-soft text-rutin-primary'
                        : 'border-rutin-border bg-rutin-surface hover:bg-rutin-hover',
                      !cell.inCurrentMonth && !isSelected && 'opacity-45'
                    )}
                  >
                    <span
                      className={cn(
                        'inline-flex h-6 w-6 items-center justify-center rounded-md text-xs font-semibold tabular-nums',
                        cell.isToday
                          ? 'bg-rutin-primary text-rutin-on-primary'
                          : isSelected
                            ? 'text-rutin-primary'
                            : 'text-rutin-text'
                      )}
                    >
                      {cell.day}
                    </span>
                    {dayList.length > 0 ? (
                      <div className="flex items-center gap-1">
                        {previewDots.map((tItem) => {
                          const catColor =
                            tItem.status === 'Completed'
                              ? '#22A06B'
                              : (tItem.category_id &&
                                  categoryColorMap.get(tItem.category_id)?.color) ||
                                '#3478F6';
                          return (
                            <span
                              key={tItem.id}
                              className="h-1.5 w-1.5 rounded-full"
                              style={{ backgroundColor: catColor }}
                              aria-hidden="true"
                            />
                          );
                        })}
                        {dayList.length > 3 ? (
                          <span className="text-[10px] font-semibold text-rutin-muted tabular-nums">
                            +{dayList.length - 3}
                          </span>
                        ) : null}
                      </div>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </Card>
        ) : (
          <Card className="lg:col-span-2">
            <CardHeader title={cx.viewAgenda} description={cx.agendaSubtitle} />
            <div className="border-t border-rutin-border pt-4 space-y-5">
              {agenda14Days.length === 0 ? (
                <EmptyState
                  icon={CalendarDays}
                  title={cx.viewAgenda}
                  description={cx.agendaEmpty}
                />
              ) : (
                agenda14Days.map((group) => (
                  <div key={group.iso} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setSelectedDate(group.date)}
                        className={cn(
                          'text-sm font-semibold hover:text-rutin-primary transition-colors cursor-pointer',
                          group.iso === todayIso ? 'text-rutin-primary' : 'text-rutin-text'
                        )}
                      >
                        {formatLocalizedDate(group.date, locale)}
                        {group.iso === todayIso ? ` · ${t.common.today}` : ''}
                      </button>
                      <span className="text-xs font-medium text-rutin-muted tabular-nums">
                        {group.tasks.length}
                      </span>
                    </div>
                    <ul className="divide-y divide-rutin-border rounded-xl border border-rutin-border bg-rutin-bg px-3.5">
                      {group.tasks.map((task) => {
                        const done = task.status === 'Completed';
                        const cat = task.category_id ? categoryColorMap.get(task.category_id) : null;
                        return (
                          <li key={task.id} className="flex items-center justify-between gap-2 py-2.5">
                            <button
                              type="button"
                              onClick={() => toggleTaskComplete(task.id)}
                              className="flex items-center gap-2.5 text-left min-w-0 flex-1 cursor-pointer"
                            >
                              <span
                                className={cn(
                                  'flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border transition-colors',
                                  done
                                    ? 'border-rutin-success bg-rutin-success text-white'
                                    : 'border-rutin-border bg-rutin-surface'
                                )}
                              >
                                {done ? <Check className="h-3 w-3" aria-hidden="true" /> : null}
                              </span>
                              <span
                                className={cn(
                                  'text-sm font-medium truncate',
                                  done ? 'line-through text-rutin-muted' : 'text-rutin-text'
                                )}
                              >
                                {task.title}
                              </span>
                            </button>
                            <div className="flex items-center gap-2 text-xs text-rutin-muted shrink-0 tabular-nums">
                              {task.start_time ? <span>{task.start_time}</span> : null}
                              {cat ? (
                                <span
                                  className="h-2 w-2 rounded-full shrink-0"
                                  style={{ backgroundColor: cat.color }}
                                  title={cat.name}
                                />
                              ) : null}
                              <span>{task.priority}</span>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))
              )}
            </div>
          </Card>
        )}

        <Card>
          <CardHeader
            title={t.calendar.detailTitle}
            description={formatLocalizedDate(selectedDate, locale)}
          />

          <form onSubmit={handleAddOnDate} className="space-y-2 mb-4">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={quickTitle}
                onChange={(e) => setQuickTitle(e.target.value)}
                placeholder={labels.addTaskOnDate}
                className="flex-1 min-w-0 rounded-lg border border-rutin-border bg-rutin-bg px-3 py-2 text-sm text-rutin-text placeholder:text-rutin-muted focus:border-rutin-primary focus:bg-rutin-surface focus:outline-none"
              />
              <Button
                type="submit"
                variant="primary"
                size="sm"
                aria-label={labels.addTask}
                disabled={!quickTitle.trim()}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
            <div className="flex items-center gap-1.5">
              {(['Low', 'Medium', 'High'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setQuickPriority(p)}
                  className={cn(
                    'flex-1 rounded-md border py-1 text-[11px] font-semibold transition-colors cursor-pointer',
                    quickPriority === p
                      ? 'border-rutin-primary bg-rutin-primary-soft text-rutin-primary'
                      : 'border-rutin-border bg-rutin-bg text-rutin-muted hover:text-rutin-text'
                  )}
                >
                  {p}
                </button>
              ))}
            </div>
          </form>

          <div className="border-t border-rutin-border">
            {agendaTasks.length > 0 ? (
              <ul className="divide-y divide-rutin-border">
                {agendaTasks.map((task) => {
                  const done = task.status === 'Completed';
                  const cat = task.category_id ? categoryColorMap.get(task.category_id) : null;
                  return (
                    <li key={task.id} className="flex items-start justify-between gap-2 py-3">
                      <button
                        type="button"
                        onClick={() => toggleTaskComplete(task.id)}
                        className="flex items-start gap-2.5 text-left min-w-0 flex-1 cursor-pointer"
                      >
                        <span
                          className={cn(
                            'mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border transition-colors',
                            done
                              ? 'border-rutin-success bg-rutin-success text-white'
                              : 'border-rutin-border bg-rutin-surface'
                          )}
                        >
                          {done ? <Check className="h-3 w-3" aria-hidden="true" /> : null}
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
                          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-rutin-muted tabular-nums">
                            <span>{task.start_time ?? '—'}</span>
                            <span
                              className="h-2 w-2 rounded-full shrink-0"
                              style={{ backgroundColor: cat?.color ?? '#718096' }}
                              aria-hidden="true"
                            />
                            <span>{cat?.name ?? labels.noCategory}</span>
                            <span>· {task.priority}</span>
                          </div>
                        </div>
                      </button>
                      <button
                        type="button"
                        aria-label={`${labels.delete} ${task.title}`}
                        onClick={() => {
                          deleteTask(task.id);
                          showToast({ tone: 'info', title: labels.delete, description: task.title });
                        }}
                        className="p-1 text-rutin-muted hover:text-rutin-danger cursor-pointer shrink-0"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <EmptyState
                icon={CalendarDays}
                title={t.calendar.emptyTitle}
                description={t.calendar.emptyDesc}
              />
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
