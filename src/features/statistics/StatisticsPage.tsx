import { useMemo, useState } from 'react';
import {
  BarChart3,
  Calendar,
  CheckCircle2,
  Clock,
  Database,
  Download,
  Flame,
  Repeat,
  Trophy,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { useToast } from '../../components/ui/Toast';
import { cn } from '../../utils/cn';
import { getLongWeekday, toISODateLocal } from '../../utils/date';
import { usePreferences } from '../preferences/PreferencesContext';
import type { LanguageCode } from '../preferences/types';
import {
  computeCategoryBreakdown,
  computeFocusSummary,
  computeHabitStreak,
  computeLastNDaysStats,
  computePriorityBreakdown,
  computeWeekdayProductivity,
} from '../workspace/analytics';
import { WORKSPACE_LABELS } from '../workspace/labels';
import { useWorkspace } from '../workspace/WorkspaceContext';

const EXTRA: Record<
  LanguageCode,
  {
    legendDone: string;
    legendTotal: string;
    priorityTitle: string;
    streaksTitle: string;
    range7: string;
    range14: string;
    range30: string;
    focusChartTitle: string;
    focusChartDesc: string;
    weekdayTitle: string;
    weekdayDesc: string;
    exportReport: string;
    exportedReport: string;
    completedTasksLabel: (n: number) => string;
  }
> = {
  id: {
    legendDone: 'Selesai',
    legendTotal: 'Total Direncanakan',
    priorityTitle: 'Distribusi Prioritas',
    streaksTitle: 'Streak Kebiasaan Terbaik',
    range7: '7 Hari',
    range14: '14 Hari',
    range30: '30 Hari',
    focusChartTitle: 'Menit Fokus Harian',
    focusChartDesc: 'Akumulasi sesi fokus pada rentang waktu terpilih.',
    weekdayTitle: 'Produktivitas per Hari',
    weekdayDesc: 'Jumlah aktivitas selesai berdasarkan hari dalam minggu.',
    exportReport: 'Ekspor Laporan (.md)',
    exportedReport: 'Laporan statistik berhasil diunduh.',
    completedTasksLabel: (n) => `${n} selesai`,
  },
  en: {
    legendDone: 'Completed',
    legendTotal: 'Total Planned',
    priorityTitle: 'Priority Distribution',
    streaksTitle: 'Top Habit Streaks',
    range7: '7 Days',
    range14: '14 Days',
    range30: '30 Days',
    focusChartTitle: 'Daily Focus Minutes',
    focusChartDesc: 'Accumulated focus time across the selected range.',
    weekdayTitle: 'Productivity by Weekday',
    weekdayDesc: 'Completed tasks grouped by day of the week.',
    exportReport: 'Export Report (.md)',
    exportedReport: 'Statistics report downloaded.',
    completedTasksLabel: (n) => `${n} done`,
  },
  ms: {
    legendDone: 'Selesai',
    legendTotal: 'Jumlah Dirancang',
    priorityTitle: 'Taburan Keutamaan',
    streaksTitle: 'Rekod Tabiat Terbaik',
    range7: '7 Hari',
    range14: '14 Hari',
    range30: '30 Hari',
    focusChartTitle: 'Minit Fokus Harian',
    focusChartDesc: 'Jumlah masa fokus dalam tempoh pilihan.',
    weekdayTitle: 'Produktiviti Mengikut Hari',
    weekdayDesc: 'Tugasan selesai mengikut hari dalam minggu.',
    exportReport: 'Eksport Laporan (.md)',
    exportedReport: 'Laporan statistik berjaya dimuat turun.',
    completedTasksLabel: (n) => `${n} selesai`,
  },
  zh: {
    legendDone: '已完成',
    legendTotal: '计划总数',
    priorityTitle: '优先级分布',
    streaksTitle: '最佳习惯连续记录',
    range7: '7 天',
    range14: '14 天',
    range30: '30 天',
    focusChartTitle: '每日专注分钟',
    focusChartDesc: '所选时间段内的每日专注累计时长。',
    weekdayTitle: '每周各天生产力',
    weekdayDesc: '按星期统计的已完成任务数。',
    exportReport: '导出报告 (.md)',
    exportedReport: '统计报告已下载。',
    completedTasksLabel: (n) => `${n} 项完成`,
  },
  ja: {
    legendDone: '完了',
    legendTotal: '予定合計',
    priorityTitle: '優先度の分布',
    streaksTitle: 'ベスト習慣連続記録',
    range7: '7日間',
    range14: '14日間',
    range30: '30日間',
    focusChartTitle: '1日の集中時間 (分)',
    focusChartDesc: '選択した期間の集中時間の推移。',
    weekdayTitle: '曜日別の生産性',
    weekdayDesc: '曜日ごとの完了タスク数。',
    exportReport: 'レポート出力 (.md)',
    exportedReport: '統計レポートをダウンロードしました。',
    completedTasksLabel: (n) => `${n} 件完了`,
  },
  ko: {
    legendDone: '완료',
    legendTotal: '계획 합계',
    priorityTitle: '우선순위 분포',
    streaksTitle: '최고 습관 연속 기록',
    range7: '7일',
    range14: '14일',
    range30: '30일',
    focusChartTitle: '일일 집중 시간 (분)',
    focusChartDesc: '선택한 기간의 일별 집중 시간 합계입니다.',
    weekdayTitle: '요일별 생산성',
    weekdayDesc: '요일별 완료된 활동 수입니다.',
    exportReport: '리포트 내보내기 (.md)',
    exportedReport: '통계 리포트가 다운로드되었습니다.',
    completedTasksLabel: (n) => `${n}개 완료`,
  },
  es: {
    legendDone: 'Completadas',
    legendTotal: 'Total planeadas',
    priorityTitle: 'Distribución por prioridad',
    streaksTitle: 'Mejores rachas de hábitos',
    range7: '7 días',
    range14: '14 días',
    range30: '30 días',
    focusChartTitle: 'Minutos diarios de enfoque',
    focusChartDesc: 'Tiempo de enfoque acumulado en el rango seleccionado.',
    weekdayTitle: 'Productividad por día',
    weekdayDesc: 'Actividades completadas por día de la semana.',
    exportReport: 'Exportar informe (.md)',
    exportedReport: 'Informe de estadísticas descargado.',
    completedTasksLabel: (n) => `${n} hechas`,
  },
  fr: {
    legendDone: 'Terminées',
    legendTotal: 'Total planifié',
    priorityTitle: 'Répartition des priorités',
    streaksTitle: 'Meilleures séries d’habitudes',
    range7: '7 jours',
    range14: '14 jours',
    range30: '30 jours',
    focusChartTitle: 'Minutes de focus par jour',
    focusChartDesc: 'Temps de focus cumulé sur la période choisie.',
    weekdayTitle: 'Productivité par jour',
    weekdayDesc: 'Activités terminées selon le jour de la semaine.',
    exportReport: 'Exporter le rapport (.md)',
    exportedReport: 'Rapport statistique téléchargé.',
    completedTasksLabel: (n) => `${n} faites`,
  },
};

const PRIORITY_COLORS = {
  High: 'var(--rutin-danger)',
  Medium: 'var(--rutin-warning)',
  Low: 'var(--rutin-primary)',
} as const;

export function StatisticsPage() {
  const { preferences, t } = usePreferences();
  const labels = WORKSPACE_LABELS[preferences.language];
  const ex = EXTRA[preferences.language];
  const { data, isEmpty, loadSampleData } = useWorkspace();
  const { showToast } = useToast();

  const [rangeDays, setRangeDays] = useState<7 | 14 | 30>(7);
  const today = useMemo(() => new Date(), []);
  const todayIso = toISODateLocal(today);

  const rangeStats = useMemo(
    () => computeLastNDaysStats(data, rangeDays, today),
    [data, rangeDays, today]
  );
  const maxBar = Math.max(1, ...rangeStats.map((d) => Math.max(d.tasksCompleted, d.tasksTotal)));
  const maxFocusBar = Math.max(1, ...rangeStats.map((d) => d.focusMinutes));
  const categoryBreakdown = useMemo(() => computeCategoryBreakdown(data), [data]);
  const priorityBreakdown = useMemo(() => computePriorityBreakdown(data.tasks), [data.tasks]);
  const weekdayStats = useMemo(() => computeWeekdayProductivity(data.tasks), [data.tasks]);
  const maxWeekday = Math.max(1, ...weekdayStats.map((d) => d.completedCount));

  const focusSummary = useMemo(
    () => computeFocusSummary(data.focusSessions, todayIso),
    [data.focusSessions, todayIso]
  );

  const topStreaks = useMemo(
    () =>
      data.habits
        .map((habit) => ({
          id: habit.id,
          name: habit.name,
          ...computeHabitStreak(habit.id, data.habitLogs, todayIso),
        }))
        .sort((a, b) => b.bestStreak - a.bestStreak || b.currentStreak - a.currentStreak)
        .slice(0, 4),
    [data.habits, data.habitLogs, todayIso]
  );

  const completedTasksTotal = data.tasks.filter((task) => task.status === 'Completed').length;
  const activeHabitsCount = data.habits.filter((h) => h.is_active).length;
  const possibleHabitLogs = activeHabitsCount * rangeDays;
  const actualHabitLogs = rangeStats.reduce((sum, d) => sum + d.habitsCompleted, 0);
  const habitRate =
    possibleHabitLogs > 0 ? Math.round((actualHabitLogs / possibleHabitLogs) * 100) : 0;

  const handleExportReport = () => {
    const lines = [
      `# RUTIN — ${t.statistics.title} (${todayIso})`,
      '',
      `- ${t.dashboard.summaryCompleted}: ${completedTasksTotal} / ${data.tasks.length}`,
      `- ${labels.habitConsistency} (${rangeDays}d): ${habitRate}% (${actualHabitLogs}/${possibleHabitLogs})`,
      `- ${labels.totalFocusSessions}: ${focusSummary.totalSessions}`,
      `- ${labels.totalFocusMinutes}: ${focusSummary.totalMinutes} ${labels.minutes}`,
      '',
      `## ${ex.focusChartTitle} (${rangeDays}d)`,
      ...rangeStats.map(
        (d) => `- ${d.isoDate}: ${d.tasksCompleted}/${d.tasksTotal} tasks, ${d.focusMinutes} ${labels.minutes}`
      ),
      '',
      `## ${labels.chartCategoriesTitle}`,
      ...categoryBreakdown.map((c) => `- ${c.name}: ${c.count} (${c.percent}%)`),
      '',
      `## ${ex.streaksTitle}`,
      ...topStreaks.map(
        (s) => `- ${s.name}: ${s.bestStreak} ${labels.days} (active: ${s.currentStreak})`
      ),
      '',
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rutin-report-${todayIso}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast({ tone: 'success', title: ex.exportReport, description: ex.exportedReport });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-rutin-text">{t.statistics.title}</h1>
          <p className="mt-1 text-sm text-rutin-muted">{t.statistics.subtitle}</p>
        </div>

        {!isEmpty ? (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="flex items-center gap-1 rounded-lg bg-rutin-surface-subtle p-1">
              {(
                [
                  { id: 7, label: ex.range7 },
                  { id: 14, label: ex.range14 },
                  { id: 30, label: ex.range30 },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setRangeDays(opt.id)}
                  className={cn(
                    'rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap',
                    rangeDays === opt.id
                      ? 'bg-rutin-surface text-rutin-primary shadow-sm'
                      : 'text-rutin-muted hover:text-rutin-text'
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <Button variant="outline" size="sm" onClick={handleExportReport}>
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{ex.exportReport}</span>
            </Button>
          </div>
        ) : null}
      </div>

      {isEmpty ? (
        <Card>
          <EmptyState
            icon={BarChart3}
            title={t.statistics.emptyTitle}
            description={t.statistics.emptyDesc}
            action={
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
            }
          />
        </Card>
      ) : (
        <>
          {/* Summary Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
            <Card className="p-4 sm:p-5 flex flex-col justify-between h-full transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-medium text-rutin-muted leading-snug">
                  {t.dashboard.summaryCompleted}
                </p>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rutin-success-soft text-rutin-success">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <div className="mt-3">
                <p className="text-2xl sm:text-3xl font-bold text-rutin-text tabular-nums leading-none">
                  {completedTasksTotal}
                </p>
                <p className="mt-1.5 text-xs text-rutin-muted tabular-nums">
                  / {data.tasks.length} {t.nav.tasks.toLowerCase()}
                </p>
              </div>
            </Card>
            <Card className="p-4 sm:p-5 flex flex-col justify-between h-full transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-medium text-rutin-muted leading-snug">
                  {labels.habitConsistency.replace(/\b7\b/, String(rangeDays))}
                </p>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rutin-primary-soft text-rutin-primary">
                  <Repeat className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <div className="mt-3">
                <p className="text-2xl sm:text-3xl font-bold text-rutin-text tabular-nums leading-none">
                  {habitRate}%
                </p>
                <p className="mt-1.5 text-xs text-rutin-muted tabular-nums">
                  {actualHabitLogs}/{possibleHabitLogs} ({rangeDays}d)
                </p>
              </div>
            </Card>
            <Card className="p-4 sm:p-5 flex flex-col justify-between h-full transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-medium text-rutin-muted leading-snug">
                  {labels.totalFocusSessions}
                </p>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rutin-warning-soft text-rutin-warning">
                  <Flame className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <div className="mt-3">
                <p className="text-2xl sm:text-3xl font-bold text-rutin-text tabular-nums leading-none">
                  {focusSummary.totalSessions}
                </p>
                <p className="mt-1.5 text-xs text-rutin-muted">{labels.sessions}</p>
              </div>
            </Card>
            <Card className="p-4 sm:p-5 flex flex-col justify-between h-full transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-medium text-rutin-muted leading-snug">
                  {labels.totalFocusMinutes}
                </p>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rutin-primary-soft text-rutin-primary">
                  <Clock className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <div className="mt-3">
                <p className="text-2xl sm:text-3xl font-bold text-rutin-text tabular-nums leading-none">
                  {focusSummary.totalMinutes}
                </p>
                <p className="mt-1.5 text-xs text-rutin-muted">{labels.minutes}</p>
              </div>
            </Card>
          </div>

          {/* Primary Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            <Card className="lg:col-span-2">
              <CardHeader
                title={`${t.dashboard.summaryCompleted} (${rangeDays === 7 ? ex.range7 : rangeDays === 14 ? ex.range14 : ex.range30})`}
                description={labels.chart7DaysDesc}
              />
              <div className="mt-2 flex items-center gap-4 text-xs text-rutin-muted">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-rutin-primary" aria-hidden="true" />
                  {ex.legendDone}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-rutin-primary/25" aria-hidden="true" />
                  {ex.legendTotal}
                </span>
              </div>
              <div className="mt-4 flex h-56 items-end justify-between gap-1 sm:gap-2 border-t border-rutin-border pt-6 overflow-x-auto">
                {rangeStats.map((day, idx) => {
                  const totalHeightPct = Math.round((day.tasksTotal / maxBar) * 100);
                  const doneHeightPct = Math.round((day.tasksCompleted / maxBar) * 100);
                  const showLabel = rangeDays <= 14 || idx % 5 === 0 || idx === rangeStats.length - 1;
                  return (
                    <div
                      key={day.isoDate}
                      title={`${day.isoDate}: ${day.tasksCompleted}/${day.tasksTotal}`}
                      className="flex flex-1 min-w-[10px] flex-col items-center gap-1.5 h-full"
                    >
                      {rangeDays <= 14 ? (
                        <span className="text-[10px] font-semibold text-rutin-text tabular-nums">
                          {day.tasksCompleted}
                        </span>
                      ) : null}
                      <div className="relative flex w-full max-w-[40px] flex-1 items-end rounded-md bg-rutin-surface-subtle overflow-hidden">
                        <div
                          className="absolute inset-x-0 bottom-0 rounded-t-sm bg-rutin-primary/25 transition-all duration-300"
                          style={{ height: `${totalHeightPct}%` }}
                          aria-hidden="true"
                        />
                        <div
                          className="relative w-full rounded-t-sm bg-rutin-primary transition-all duration-300"
                          style={{ height: `${doneHeightPct}%` }}
                          aria-label={`${day.label}: ${day.tasksCompleted} completed`}
                        />
                      </div>
                      <span className="text-[10px] text-rutin-muted tabular-nums h-4">
                        {showLabel ? day.label : ''}
                      </span>
                    </div>
                  );
                })}
              </div>
            </Card>

            <Card>
              <CardHeader title={labels.chartCategoriesTitle} />
              <div className="space-y-4 border-t border-rutin-border pt-4">
                {categoryBreakdown.length === 0 ? (
                  <p className="text-sm text-rutin-muted py-6 text-center">—</p>
                ) : (
                  categoryBreakdown.map((cat) => (
                    <div key={cat.id} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-rutin-text">{cat.name}</span>
                        <span className="text-rutin-muted tabular-nums">
                          {cat.count} ({cat.percent}%)
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-rutin-surface-subtle">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{ width: `${cat.percent}%`, backgroundColor: cat.color }}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>

          {/* Daily Focus Chart + Weekday Productivity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            <Card>
              <CardHeader title={ex.focusChartTitle} description={ex.focusChartDesc} />
              <div className="mt-4 flex h-44 items-end justify-between gap-1 sm:gap-2 border-t border-rutin-border pt-5">
                {rangeStats.map((day, idx) => {
                  const pct = Math.round((day.focusMinutes / maxFocusBar) * 100);
                  const showLabel = rangeDays <= 14 || idx % 5 === 0 || idx === rangeStats.length - 1;
                  return (
                    <div
                      key={day.isoDate}
                      title={`${day.isoDate}: ${day.focusMinutes} ${labels.minutes}`}
                      className="flex flex-1 min-w-[8px] flex-col items-center gap-1.5 h-full"
                    >
                      {rangeDays <= 7 && day.focusMinutes > 0 ? (
                        <span className="text-[10px] font-semibold text-rutin-text tabular-nums">
                          {day.focusMinutes}
                        </span>
                      ) : (
                        <span className="h-3" />
                      )}
                      <div className="relative flex w-full max-w-[32px] flex-1 items-end rounded-md bg-rutin-surface-subtle overflow-hidden">
                        <div
                          className="w-full rounded-t-sm bg-rutin-warning transition-all duration-300"
                          style={{ height: `${pct}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-rutin-muted tabular-nums h-4">
                        {showLabel ? day.label : ''}
                      </span>
                    </div>
                  );
                })}
              </div>
            </Card>

            <Card>
              <CardHeader
                title={ex.weekdayTitle}
                description={ex.weekdayDesc}
                action={<Calendar className="h-4 w-4 text-rutin-muted" aria-hidden="true" />}
              />
              <div className="space-y-3 border-t border-rutin-border pt-4">
                {weekdayStats.map((item) => {
                  const pct = Math.round((item.completedCount / maxWeekday) * 100);
                  return (
                    <div key={item.dayIndex} className="flex items-center gap-3 text-xs">
                      <span className="w-24 shrink-0 font-medium text-rutin-text truncate">
                        {getLongWeekday(item.dayIndex, preferences.language)}
                      </span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-rutin-surface-subtle">
                        <div
                          className="h-full rounded-full bg-rutin-success transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="w-20 shrink-0 text-right text-rutin-muted tabular-nums">
                        {ex.completedTasksLabel(item.completedCount)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>

          {/* Secondary Insights: Priority Distribution + Top Habit Streaks */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            <Card>
              <CardHeader title={ex.priorityTitle} />
              <div className="space-y-4 border-t border-rutin-border pt-4">
                {priorityBreakdown.map((item) => (
                  <div key={item.priority} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-rutin-text">{item.priority}</span>
                      <span className="text-rutin-muted tabular-nums">
                        {item.count} ({item.percent}%)
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-rutin-surface-subtle">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${item.percent}%`,
                          backgroundColor: PRIORITY_COLORS[item.priority],
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <CardHeader title={ex.streaksTitle} />
              <div className="border-t border-rutin-border pt-2">
                {topStreaks.length === 0 ? (
                  <p className="py-6 text-center text-sm text-rutin-muted">—</p>
                ) : (
                  <ul className="divide-y divide-rutin-border">
                    {topStreaks.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-3 py-3 text-sm"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Trophy className="h-4 w-4 shrink-0 text-rutin-warning" aria-hidden="true" />
                          <span className="truncate font-medium text-rutin-text">{item.name}</span>
                        </div>
                        <span className="text-xs font-semibold text-rutin-muted tabular-nums shrink-0">
                          {item.bestStreak} {labels.days} · {labels.streak}: {item.currentStreak}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
