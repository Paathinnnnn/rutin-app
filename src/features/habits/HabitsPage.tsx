import { useMemo, useState } from 'react';
import {
  Check,
  CheckCheck,
  Flame,
  Pause,
  Pencil,
  Play,
  Plus,
  Repeat,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { useToast } from '../../components/ui/Toast';
import type { HabitRecord } from '../../types/database';
import { cn } from '../../utils/cn';
import { toISODateLocal } from '../../utils/date';
import { usePreferences } from '../preferences/PreferencesContext';
import type { LanguageCode } from '../preferences/types';
import { computeHabitStreak, getLastNDaysIso } from '../workspace/analytics';
import { WORKSPACE_LABELS } from '../workspace/labels';
import { useWorkspace } from '../workspace/WorkspaceContext';

const EXTRA: Record<
  LanguageCode,
  {
    todayBanner: string;
    checkAllToday: string;
    checkedAllToast: string;
    allDoneToday: string;
    filterActive: string;
    filterPaused: string;
    filterAll: string;
    pause: string;
    resume: string;
    pausedBadge: string;
    edit: string;
    savedToast: string;
    days7: string;
    days14: string;
    quickStarters: string;
    starters: string[];
  }
> = {
  id: {
    todayBanner: 'Progres kebiasaan hari ini',
    checkAllToday: 'Tandai Semua Selesai',
    checkedAllToast: 'Semua kebiasaan aktif hari ini sudah ditandai selesai!',
    allDoneToday: 'Semua tuntas hari ini!',
    filterActive: 'Aktif',
    filterPaused: 'Dijeda',
    filterAll: 'Semua',
    pause: 'Jeda',
    resume: 'Lanjutkan',
    pausedBadge: 'Dijeda',
    edit: 'Edit',
    savedToast: 'Perubahan kebiasaan tersimpan.',
    days7: '7 Hari',
    days14: '14 Hari',
    quickStarters: 'Ide cepat:',
    starters: ['Minum 2L air', 'Baca 20 menit', 'Jalan kaki 30 menit', 'Jurnal malam'],
  },
  en: {
    todayBanner: "Today's habit progress",
    checkAllToday: 'Mark All Done',
    checkedAllToast: 'All active habits for today marked complete!',
    allDoneToday: 'All done today!',
    filterActive: 'Active',
    filterPaused: 'Paused',
    filterAll: 'All',
    pause: 'Pause',
    resume: 'Resume',
    pausedBadge: 'Paused',
    edit: 'Edit',
    savedToast: 'Habit updated.',
    days7: '7 Days',
    days14: '14 Days',
    quickStarters: 'Quick ideas:',
    starters: ['Drink 2L water', 'Read 20 min', 'Walk 30 min', 'Evening journal'],
  },
  ms: {
    todayBanner: 'Kemajuan tabiat hari ini',
    checkAllToday: 'Tandakan Semua Siap',
    checkedAllToast: 'Semua tabiat aktif hari ini telah selesai!',
    allDoneToday: 'Semua siap hari ini!',
    filterActive: 'Aktif',
    filterPaused: 'Dijeda',
    filterAll: 'Semua',
    pause: 'Jeda',
    resume: 'Sambung',
    pausedBadge: 'Dijeda',
    edit: 'Sunting',
    savedToast: 'Tabiat dikemas kini.',
    days7: '7 Hari',
    days14: '14 Hari',
    quickStarters: 'Idea pantas:',
    starters: ['Minum 2L air', 'Baca 20 minit', 'Jalan 30 minit', 'Jurnal malam'],
  },
  zh: {
    todayBanner: '今日习惯进度',
    checkAllToday: '全部打卡',
    checkedAllToast: '今日所有活跃习惯已完成打卡！',
    allDoneToday: '今日已全部完成！',
    filterActive: '进行中',
    filterPaused: '已暂停',
    filterAll: '全部',
    pause: '暂停',
    resume: '恢复',
    pausedBadge: '已暂停',
    edit: '编辑',
    savedToast: '习惯已更新。',
    days7: '7 天',
    days14: '14 天',
    quickStarters: '快速灵感：',
    starters: ['喝 2L 水', '阅读 20 分钟', '步行 30 分钟', '晚间日记'],
  },
  ja: {
    todayBanner: '今日の習慣進捗',
    checkAllToday: 'すべて完了',
    checkedAllToast: '今日のアクティブな習慣をすべて完了しました！',
    allDoneToday: '今日はすべて完了！',
    filterActive: 'アクティブ',
    filterPaused: '一時停止',
    filterAll: 'すべて',
    pause: '一時停止',
    resume: '再開',
    pausedBadge: '停止中',
    edit: '編集',
    savedToast: '習慣を更新しました。',
    days7: '7日間',
    days14: '14日間',
    quickStarters: 'アイデア:',
    starters: ['水を2L飲む', '読書20分', '散歩30分', '夜の日記'],
  },
  ko: {
    todayBanner: '오늘의 습관 진행률',
    checkAllToday: '모두 완료',
    checkedAllToast: '오늘의 모든 활성 습관이 완료되었습니다!',
    allDoneToday: '오늘 모두 완료!',
    filterActive: '진행 중',
    filterPaused: '일시중지',
    filterAll: '전체',
    pause: '일시중지',
    resume: '재개',
    pausedBadge: '일시중지',
    edit: '수정',
    savedToast: '습관이 저장되었습니다.',
    days7: '7일',
    days14: '14일',
    quickStarters: '빠른 아이디어:',
    starters: ['물 2L 마시기', '독서 20분', '걷기 30분', '저녁 일기'],
  },
  es: {
    todayBanner: 'Progreso de hábitos hoy',
    checkAllToday: 'Marcar todo',
    checkedAllToast: '¡Todos los hábitos activos completados!',
    allDoneToday: '¡Todo listo hoy!',
    filterActive: 'Activos',
    filterPaused: 'Pausados',
    filterAll: 'Todos',
    pause: 'Pausar',
    resume: 'Reanudar',
    pausedBadge: 'Pausado',
    edit: 'Editar',
    savedToast: 'Hábito actualizado.',
    days7: '7 días',
    days14: '14 días',
    quickStarters: 'Ideas rápidas:',
    starters: ['Beber 2L agua', 'Leer 20 min', 'Caminar 30 min', 'Diario nocturno'],
  },
  fr: {
    todayBanner: 'Progrès des habitudes du jour',
    checkAllToday: 'Tout valider',
    checkedAllToast: 'Toutes les habitudes actives du jour sont validées !',
    allDoneToday: 'Tout est terminé !',
    filterActive: 'Actives',
    filterPaused: 'En pause',
    filterAll: 'Toutes',
    pause: 'Pause',
    resume: 'Reprendre',
    pausedBadge: 'En pause',
    edit: 'Modifier',
    savedToast: 'Habitude mise à jour.',
    days7: '7 jours',
    days14: '14 jours',
    quickStarters: 'Idées rapides :',
    starters: ['Boire 2L d’eau', 'Lire 20 min', 'Marcher 30 min', 'Journal du soir'],
  },
};

export function HabitsPage() {
  const { preferences, t } = usePreferences();
  const labels = WORKSPACE_LABELS[preferences.language];
  const ex = EXTRA[preferences.language];
  const { data, addHabit, updateHabit, toggleHabitActive, deleteHabit, toggleHabitLog } =
    useWorkspace();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [frequencyKey, setFrequencyKey] = useState<'Daily' | 'Weekly'>('Daily');
  const [filterMode, setFilterMode] = useState<'active' | 'paused' | 'all'>('active');
  const [matrixDays, setMatrixDays] = useState<7 | 14>(7);
  const [deleteTarget, setDeleteTarget] = useState<HabitRecord | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editFreq, setEditFreq] = useState<'Daily' | 'Weekly'>('Daily');

  const today = useMemo(() => new Date(), []);
  const todayIso = toISODateLocal(today);
  const daysIso = useMemo(() => getLastNDaysIso(matrixDays, today), [matrixDays, today]);

  const activeHabits = useMemo(() => data.habits.filter((h) => h.is_active), [data.habits]);
  const pausedHabits = useMemo(() => data.habits.filter((h) => !h.is_active), [data.habits]);

  const visibleHabits = useMemo(() => {
    if (filterMode === 'active') return activeHabits;
    if (filterMode === 'paused') return pausedHabits;
    return data.habits;
  }, [filterMode, activeHabits, pausedHabits, data.habits]);

  const completedTodayCount = useMemo(
    () =>
      activeHabits.filter((h) =>
        data.habitLogs.some((l) => l.habit_id === h.id && l.log_date === todayIso && l.is_completed)
      ).length,
    [activeHabits, data.habitLogs, todayIso]
  );

  const todayPct =
    activeHabits.length > 0 ? Math.round((completedTodayCount / activeHabits.length) * 100) : 0;

  const formatFreq = (raw: string) => {
    const low = raw.toLowerCase();
    if (low === 'daily' || low === 'harian' || low === '每日') return labels.daily;
    if (low === 'weekly' || low === 'mingguan' || low === '每周') return labels.weekly;
    return raw;
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    addHabit({
      name: trimmed,
      description: description.trim() || null,
      frequency: frequencyKey === 'Weekly' ? 'Weekly' : 'Daily',
      start_date: todayIso,
    });
    setName('');
    setDescription('');
    setFilterMode('active');
    showToast({ tone: 'success', title: labels.addHabit, description: trimmed });
  };

  const handleStartEdit = (habit: HabitRecord) => {
    setEditingId(habit.id);
    setEditName(habit.name);
    setEditDesc(habit.description ?? '');
    setEditFreq(habit.frequency.toLowerCase().includes('week') ? 'Weekly' : 'Daily');
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId || !editName.trim()) return;
    updateHabit(editingId, {
      name: editName.trim(),
      description: editDesc.trim() || null,
      frequency: editFreq,
    });
    setEditingId(null);
    showToast({ tone: 'success', title: ex.edit, description: ex.savedToast });
  };

  const handleCheckAllToday = () => {
    for (const habit of activeHabits) {
      const done = data.habitLogs.some(
        (l) => l.habit_id === habit.id && l.log_date === todayIso && l.is_completed
      );
      if (!done) toggleHabitLog(habit.id, todayIso);
    }
    showToast({ tone: 'success', title: ex.todayBanner, description: ex.checkedAllToast });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-rutin-text">{t.habits.title}</h1>
        <p className="mt-1 text-sm text-rutin-muted">{t.habits.subtitle}</p>
      </div>

      {/* Today Progress Summary Strip */}
      {activeHabits.length > 0 ? (
        <Card className="p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold text-rutin-text">{ex.todayBanner}</p>
                <span className="text-xs font-semibold text-rutin-primary tabular-nums">
                  {completedTodayCount}/{activeHabits.length} ({todayPct}%)
                </span>
              </div>
              <div className="mt-2 h-2 w-full max-w-md overflow-hidden rounded-full bg-rutin-surface-subtle">
                <div
                  className="h-full rounded-full bg-rutin-success transition-all duration-300"
                  style={{ width: `${todayPct}%` }}
                />
              </div>
            </div>
            {completedTodayCount < activeHabits.length ? (
              <Button variant="secondary" size="sm" onClick={handleCheckAllToday}>
                <CheckCheck className="h-4 w-4" aria-hidden="true" />
                <span>{ex.checkAllToday}</span>
              </Button>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rutin-success shrink-0">
                <CheckCheck className="h-4 w-4" aria-hidden="true" />
                {ex.allDoneToday}
              </span>
            )}
          </div>
        </Card>
      ) : null}

      {/* Add Habit Form + Quick Starter Chips */}
      <Card className="space-y-3">
        <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-4 space-y-1.5">
            <label htmlFor="habit-name" className="block text-xs font-medium text-rutin-muted">
              {labels.habitName}
            </label>
            <input
              id="habit-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={labels.habitName}
              className="w-full rounded-lg border border-rutin-border bg-rutin-bg px-3.5 py-2.5 text-sm text-rutin-text placeholder:text-rutin-muted focus:border-rutin-primary focus:bg-rutin-surface focus:outline-none"
            />
          </div>
          <div className="md:col-span-4 space-y-1.5">
            <label htmlFor="habit-desc" className="block text-xs font-medium text-rutin-muted">
              {labels.descLabel}
            </label>
            <input
              id="habit-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={labels.descLabel}
              className="w-full rounded-lg border border-rutin-border bg-rutin-bg px-3.5 py-2.5 text-sm text-rutin-text placeholder:text-rutin-muted focus:border-rutin-primary focus:bg-rutin-surface focus:outline-none"
            />
          </div>
          <div className="md:col-span-2 space-y-1.5">
            <label htmlFor="habit-freq" className="block text-xs font-medium text-rutin-muted">
              {labels.habitFreq}
            </label>
            <select
              id="habit-freq"
              value={frequencyKey}
              onChange={(e) => setFrequencyKey(e.target.value as 'Daily' | 'Weekly')}
              className="w-full rounded-lg border border-rutin-border bg-rutin-surface px-3 py-2.5 text-sm text-rutin-text focus:border-rutin-primary focus:outline-none"
            >
              <option value="Daily">{labels.daily}</option>
              <option value="Weekly">{labels.weekly}</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <Button type="submit" variant="primary" className="w-full" disabled={!name.trim()}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{labels.addCategory}</span>
            </Button>
          </div>
        </form>

        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[11px] font-medium text-rutin-muted mr-1">{ex.quickStarters}</span>
          {ex.starters.map((starter) => (
            <button
              key={starter}
              type="button"
              onClick={() => setName(starter)}
              className="rounded-lg border border-rutin-border bg-rutin-bg px-2.5 py-1 text-xs text-rutin-muted hover:border-rutin-primary hover:text-rutin-primary transition-colors cursor-pointer"
            >
              + {starter}
            </button>
          ))}
        </div>
      </Card>

      {/* Filter Tabs + 7/14-Day Toggle */}
      {data.habits.length > 0 ? (
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'active', label: ex.filterActive, count: activeHabits.length },
                { id: 'paused', label: ex.filterPaused, count: pausedHabits.length },
                { id: 'all', label: ex.filterAll, count: data.habits.length },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterMode(tab.id)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                  filterMode === tab.id
                    ? 'border-rutin-primary bg-rutin-primary-soft text-rutin-primary'
                    : 'border-rutin-border bg-rutin-surface text-rutin-muted hover:text-rutin-text'
                )}
              >
                <span>{tab.label}</span>
                <span className="tabular-nums opacity-75">{tab.count}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-rutin-surface-subtle p-1 self-start sm:self-auto shrink-0">
            <button
              type="button"
              onClick={() => setMatrixDays(7)}
              className={cn(
                'rounded-md px-3 py-1 text-xs font-medium transition-colors cursor-pointer',
                matrixDays === 7
                  ? 'bg-rutin-surface text-rutin-primary shadow-sm'
                  : 'text-rutin-muted hover:text-rutin-text'
              )}
            >
              {ex.days7}
            </button>
            <button
              type="button"
              onClick={() => setMatrixDays(14)}
              className={cn(
                'rounded-md px-3 py-1 text-xs font-medium transition-colors cursor-pointer',
                matrixDays === 14
                  ? 'bg-rutin-surface text-rutin-primary shadow-sm'
                  : 'text-rutin-muted hover:text-rutin-text'
              )}
            >
              {ex.days14}
            </button>
          </div>
        </div>
      ) : null}

      {/* Habit Matrix */}
      {visibleHabits.length === 0 ? (
        <Card>
          <EmptyState
            icon={Repeat}
            title={t.dashboard.habitsEmptyTitle}
            description={t.dashboard.habitsEmptyDesc}
          />
        </Card>
      ) : (
        <div className="space-y-4">
          {visibleHabits.map((habit) => {
            const streak = computeHabitStreak(habit.id, data.habitLogs, todayIso);
            const completedInWindow = daysIso.filter((iso) =>
              data.habitLogs.some(
                (l) => l.habit_id === habit.id && l.log_date === iso && l.is_completed
              )
            ).length;
            const pct = Math.round((completedInWindow / matrixDays) * 100);
            const isEditing = editingId === habit.id;

            return (
              <Card
                key={habit.id}
                className={cn(
                  'p-5 transition-shadow hover:shadow-md',
                  !habit.is_active && 'opacity-75'
                )}
              >
                {isEditing ? (
                  <form onSubmit={handleSaveEdit} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="md:col-span-4 rounded-lg border border-rutin-border bg-rutin-bg px-3 py-2 text-sm text-rutin-text focus:border-rutin-primary focus:outline-none"
                    />
                    <input
                      type="text"
                      value={editDesc}
                      onChange={(e) => setEditDesc(e.target.value)}
                      placeholder={labels.descLabel}
                      className="md:col-span-4 rounded-lg border border-rutin-border bg-rutin-bg px-3 py-2 text-sm text-rutin-text focus:border-rutin-primary focus:outline-none"
                    />
                    <select
                      value={editFreq}
                      onChange={(e) => setEditFreq(e.target.value as 'Daily' | 'Weekly')}
                      className="md:col-span-2 rounded-lg border border-rutin-border bg-rutin-surface px-3 py-2 text-sm text-rutin-text focus:border-rutin-primary focus:outline-none"
                    >
                      <option value="Daily">{labels.daily}</option>
                      <option value="Weekly">{labels.weekly}</option>
                    </select>
                    <div className="md:col-span-2 flex items-center gap-1.5 justify-end">
                      <Button type="submit" variant="primary" size="sm">
                        {labels.save}
                      </Button>
                      <Button
                        type="button"
                        variant="icon"
                        aria-label={labels.cancel}
                        onClick={() => setEditingId(null)}
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </form>
                ) : (
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-base font-semibold text-rutin-text">{habit.name}</h2>
                          {!habit.is_active ? (
                            <span className="text-[11px] font-semibold text-rutin-muted">
                              ({ex.pausedBadge})
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-0.5 text-xs text-rutin-muted">
                          {[formatFreq(habit.frequency), habit.description].filter(Boolean).join(' · ')}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-rutin-muted tabular-nums">
                          <span className="inline-flex items-center gap-1 font-medium text-rutin-warning">
                            <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                            {labels.streak}: {streak.currentStreak} {labels.days}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                            {labels.bestStreak}: {streak.bestStreak} {labels.days}
                          </span>
                          <span>
                            {matrixDays === 7 ? ex.days7 : ex.days14}: {completedInWindow}/{matrixDays} ({pct}%)
                          </span>
                        </div>

                        <div className="mt-2 h-1.5 w-full max-w-sm overflow-hidden rounded-full bg-rutin-surface-subtle">
                          <div
                            className="h-full rounded-full bg-rutin-success transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-1 self-end sm:self-start shrink-0">
                        <Button
                          variant="icon"
                          aria-label={habit.is_active ? ex.pause : ex.resume}
                          title={habit.is_active ? ex.pause : ex.resume}
                          onClick={() => toggleHabitActive(habit.id)}
                          className="min-h-8 min-w-8 p-1.5"
                        >
                          {habit.is_active ? (
                            <Pause className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Play className="h-4 w-4 text-rutin-success" aria-hidden="true" />
                          )}
                        </Button>
                        <Button
                          variant="icon"
                          aria-label={`${ex.edit} ${habit.name}`}
                          title={ex.edit}
                          onClick={() => handleStartEdit(habit)}
                          className="min-h-8 min-w-8 p-1.5"
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </Button>
                        <Button
                          variant="icon"
                          aria-label={`${labels.delete} ${habit.name}`}
                          title={labels.delete}
                          onClick={() => setDeleteTarget(habit)}
                          className="min-h-8 min-w-8 p-1.5 hover:text-rutin-danger"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </Button>
                      </div>
                    </div>

                    {/* 7- or 14-day toggle grid */}
                    <div className="flex items-center gap-2 overflow-x-auto pb-1">
                      {daysIso.map((iso) => {
                        const checked = data.habitLogs.some(
                          (l) => l.habit_id === habit.id && l.log_date === iso && l.is_completed
                        );
                        const [, m, d] = iso.split('-');
                        const isToday = iso === todayIso;
                        return (
                          <button
                            key={iso}
                            type="button"
                            onClick={() => toggleHabitLog(habit.id, iso)}
                            aria-label={`${habit.name} — ${iso}`}
                            aria-pressed={checked}
                            className={cn(
                              'flex h-12 w-11 shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl border text-[11px] font-semibold tabular-nums transition-colors cursor-pointer',
                              checked
                                ? 'border-rutin-success bg-rutin-success text-white'
                                : isToday
                                  ? 'border-rutin-primary bg-rutin-primary-soft text-rutin-primary hover:bg-rutin-primary hover:text-rutin-on-primary'
                                  : 'border-rutin-border bg-rutin-bg text-rutin-muted hover:bg-rutin-hover hover:text-rutin-text'
                            )}
                          >
                            <span>
                              {d}/{m}
                            </span>
                            {checked ? (
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <span className="h-3.5" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={labels.delete}
        description={deleteTarget ? `${labels.delete} "${deleteTarget.name}"?` : ''}
        confirmLabel={labels.delete}
        cancelLabel={labels.cancel}
        variant="danger"
        onConfirm={() => {
          if (deleteTarget) {
            deleteHabit(deleteTarget.id);
            showToast({ tone: 'info', title: labels.delete, description: deleteTarget.name });
            setDeleteTarget(null);
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
