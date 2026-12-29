import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Flame,
  MoonStar,
  Plus,
  Repeat,
  Sun,
  Sunrise,
  Sunset,
} from 'lucide-react';
import { UserAvatar } from '../../components/ui/UserAvatar';
import {
  formatLocalizedDate,
  formatTimeClock,
  getGreeting,
  getTimePeriod,
  type TimePeriod,
} from '../../utils/date';
import { cn } from '../../utils/cn';
import type { LanguageCode } from '../preferences/types';
import type { AvatarAccentId } from '../profile/types';

interface DashboardHeroProps {
  locale: LanguageCode;
  userName?: string | null;
  avatarUrl?: string | null;
  avatarAccent?: AvatarAccentId;
  todayTasksTotal: number;
  todayTasksDone: number;
  habitsTotal: number;
  habitsDone: number;
  bestStreak: number;
  quickTitle: string;
  onQuickTitleChange: (value: string) => void;
  onQuickAdd: (e: React.FormEvent) => void;
  quickPlaceholder: string;
  quickButtonLabel: string;
  syncLabel?: string | null;
  isHighContrast?: boolean;
}

const PERIOD_STYLES: Record<
  TimePeriod,
  {
    gradient: string;
    waveColor: string;
    orbColor: string;
    icon: typeof Sun;
  }
> = {
  morning: {
    gradient: 'from-[#0B1730] via-[#132C5C] to-[#1D4E89]',
    waveColor: '#93C5FD',
    orbColor: 'bg-[#FDE68A]/22',
    icon: Sunrise,
  },
  afternoon: {
    gradient: 'from-[#0B1936] via-[#16366E] to-[#1E56A0]',
    waveColor: '#BAE6FD',
    orbColor: 'bg-[#60A5FA]/20',
    icon: Sun,
  },
  evening: {
    gradient: 'from-[#0A1328] via-[#1E2552] to-[#3B2F63]',
    waveColor: '#FCD34D',
    orbColor: 'bg-[#F59E0B]/20',
    icon: Sunset,
  },
  night: {
    gradient: 'from-[#060C1A] via-[#0E1B3A] to-[#1E294E]',
    waveColor: '#93C5FD',
    orbColor: 'bg-[#38BDF8]/16',
    icon: MoonStar,
  },
};

function getContextualSubtitle(
  locale: LanguageCode,
  tasksTotal: number,
  tasksDone: number,
  habitsTotal: number,
  habitsDone: number
): string {
  const remainingTasks = Math.max(0, tasksTotal - tasksDone);
  const allTasksDone = tasksTotal > 0 && remainingTasks === 0;
  const allHabitsDone = habitsTotal > 0 && habitsDone >= habitsTotal;

  if (locale === 'en') {
    if (tasksTotal === 0 && habitsTotal === 0) {
      return 'Ready to design a calm, productive rhythm for today?';
    }
    if (allTasksDone && (habitsTotal === 0 || allHabitsDone)) {
      return 'Everything on today’s list is complete — great consistency!';
    }
    if (remainingTasks > 0) {
      return `${remainingTasks} task${remainingTasks > 1 ? 's' : ''} waiting today — start with what matters most.`;
    }
    return `All tasks complete! ${Math.max(0, habitsTotal - habitsDone)} habit${habitsTotal - habitsDone > 1 ? 's' : ''} left today.`;
  }

  if (locale === 'zh') {
    if (tasksTotal === 0 && habitsTotal === 0) {
      return '准备好安排今天高效而从容的节奏了吗？';
    }
    if (allTasksDone && (habitsTotal === 0 || allHabitsDone)) {
      return '今日任务与习惯全部完成，保持得太棒了！';
    }
    if (remainingTasks > 0) {
      return `今天还有 ${remainingTasks} 项任务待完成，先从最重要的开始吧。`;
    }
    return `任务已全部完成！还剩 ${Math.max(0, habitsTotal - habitsDone)} 个习惯等待打卡。`;
  }

  if (locale === 'ja') {
    if (tasksTotal === 0 && habitsTotal === 0) {
      return '今日の心地よいリズムを整えましょう。';
    }
    if (allTasksDone && (habitsTotal === 0 || allHabitsDone)) {
      return '今日のタスクと習慣をすべて達成しました！';
    }
    if (remainingTasks > 0) {
      return `今日の残りタスクは ${remainingTasks} 件。大切なことから始めましょう。`;
    }
    return `タスク完了！あと ${Math.max(0, habitsTotal - habitsDone)} 個の習慣を残しています。`;
  }

  if (locale === 'ko') {
    if (tasksTotal === 0 && habitsTotal === 0) {
      return '오늘 하루의 생산적인 리듬을 만들어 볼까요?';
    }
    if (allTasksDone && (habitsTotal === 0 || allHabitsDone)) {
      return '오늘의 모든 목표를 완료했어요. 정말 멋져요!';
    }
    if (remainingTasks > 0) {
      return `오늘 ${remainingTasks}개의 활동이 남았어요. 가장 중요한 것부터 시작해 보세요.`;
    }
    return `할 일 완료! 습관 ${Math.max(0, habitsTotal - habitsDone)}개만 더 체크하면 돼요.`;
  }

  if (locale === 'ms') {
    if (tasksTotal === 0 && habitsTotal === 0) {
      return 'Sedia menyusun ritma terbaik anda hari ini?';
    }
    if (allTasksDone && (habitsTotal === 0 || allHabitsDone)) {
      return 'Hebat! Semua tugasan dan tabiat hari ini sudah selesai.';
    }
    if (remainingTasks > 0) {
      return `${remainingTasks} aktiviti menanti hari ini — mulakan dengan yang paling penting.`;
    }
    return `Semua tugasan selesai! Tinggal ${Math.max(0, habitsTotal - habitsDone)} tabiat lagi.`;
  }

  if (locale === 'es') {
    if (tasksTotal === 0 && habitsTotal === 0) {
      return '¿Listo para diseñar un ritmo tranquilo y productivo hoy?';
    }
    if (allTasksDone && (habitsTotal === 0 || allHabitsDone)) {
      return '¡Todo completado hoy — excelente constancia!';
    }
    if (remainingTasks > 0) {
      return `${remainingTasks} tarea${remainingTasks > 1 ? 's' : ''} pendiente${remainingTasks > 1 ? 's' : ''} hoy.`;
    }
    return `¡Tareas listas! Quedan ${Math.max(0, habitsTotal - habitsDone)} hábito(s) hoy.`;
  }

  if (locale === 'fr') {
    if (tasksTotal === 0 && habitsTotal === 0) {
      return 'Prêt à organiser une journée calme et productive ?';
    }
    if (allTasksDone && (habitsTotal === 0 || allHabitsDone)) {
      return "Tout est terminé aujourd'hui — bravo pour votre régularité !";
    }
    if (remainingTasks > 0) {
      return `${remainingTasks} tâche${remainingTasks > 1 ? 's' : ''} restante${remainingTasks > 1 ? 's' : ''} aujourd'hui.`;
    }
    return `Tâches terminées ! Il reste ${Math.max(0, habitsTotal - habitsDone)} habitude(s).`;
  }

  if (tasksTotal === 0 && habitsTotal === 0) {
    return 'Siap menyusun ritme terbaikmu hari ini? Mulai dari satu langkah kecil.';
  }
  if (allTasksDone && (habitsTotal === 0 || allHabitsDone)) {
    return 'Luar biasa! Seluruh target tugas dan kebiasaan hari ini sudah tuntas.';
  }
  if (remainingTasks > 0) {
    return `${remainingTasks} aktivitas menanti hari ini — selesaikan yang paling penting dulu.`;
  }
  return `Semua tugas selesai! Tinggal ${Math.max(0, habitsTotal - habitsDone)} kebiasaan lagi untuk hari ini.`;
}

const STAT_LABELS: Record<LanguageCode, { progress: string; tasks: string; habits: string; streak: string; days: string }> = {
  id: { progress: 'Progres', tasks: 'Tugas', habits: 'Kebiasaan', streak: 'Streak', days: 'hr' },
  en: { progress: 'Progress', tasks: 'Tasks', habits: 'Habits', streak: 'Streak', days: 'd' },
  ms: { progress: 'Kemajuan', tasks: 'Tugasan', habits: 'Tabiat', streak: 'Streak', days: 'hr' },
  zh: { progress: '今日进度', tasks: '任务', habits: '习惯', streak: '连续', days: '天' },
  ja: { progress: '進捗', tasks: 'タスク', habits: '習慣', streak: '連続', days: '日' },
  ko: { progress: '진행률', tasks: '활동', habits: '습관', streak: '연속', days: '일' },
  es: { progress: 'Progreso', tasks: 'Tareas', habits: 'Hábitos', streak: 'Racha', days: 'd' },
  fr: { progress: 'Progrès', tasks: 'Tâches', habits: 'Habitudes', streak: 'Série', days: 'j' },
};

export function DashboardHero({
  locale,
  userName,
  avatarUrl,
  avatarAccent = 'blue',
  todayTasksTotal,
  todayTasksDone,
  habitsTotal,
  habitsDone,
  bestStreak,
  quickTitle,
  onQuickTitleChange,
  onQuickAdd,
  quickPlaceholder,
  quickButtonLabel,
  syncLabel,
  isHighContrast = false,
}: DashboardHeroProps) {
  const [now, setNow] = useState<Date>(() => new Date());

  // Keep live clock ticking smoothly every 15 seconds
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(id);
  }, []);

  const period = getTimePeriod(now.getHours());
  const style = PERIOD_STYLES[period];
  const PeriodIcon = style.icon;
  const greeting = getGreeting(now.getHours(), locale);
  const formattedDate = formatLocalizedDate(now, locale);
  const clockText = formatTimeClock(now);
  const sl = STAT_LABELS[locale];

  const firstName = useMemo(() => {
    if (!userName) return null;
    const clean = userName.trim();
    if (!clean) return null;
    return clean.split(/\s+/)[0];
  }, [userName]);

  const subtitle = getContextualSubtitle(
    locale,
    todayTasksTotal,
    todayTasksDone,
    habitsTotal,
    habitsDone
  );

  // Combined real daily progress percentage (tasks + habits today)
  const totalTargets = todayTasksTotal + habitsTotal;
  const completedTargets = todayTasksDone + habitsDone;
  const dailyPct = totalTargets > 0 ? Math.round((completedTargets / totalTargets) * 100) : 0;

  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - dailyPct / 100);

  return (
    <section
      className={cn(
        'relative overflow-hidden rounded-[22px] p-6 sm:p-8 shadow-[0_14px_40px_-20px_rgba(8,16,32,0.55)]',
        isHighContrast
          ? 'bg-black border-2 border-[#FFD60A] text-white'
          : `bg-gradient-to-br ${style.gradient} text-white ring-1 ring-white/10`
      )}
    >
      {/* Decorative topographic contour wave lines matching the login identity */}
      {!isHighContrast ? (
        <>
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.16]"
            viewBox="0 0 900 300"
            preserveAspectRatio="xMidYMid slice"
            fill="none"
          >
            <g stroke={style.waveColor} strokeWidth="2.5" strokeLinecap="round">
              <path d="M-40 240 C160 120, 320 260, 520 140 C690 38, 790 110, 940 30" />
              <path d="M-40 280 C180 155, 345 290, 550 175 C720 80, 815 150, 940 75" />
              <path d="M40 320 C240 210, 395 315, 595 215 C740 140, 845 190, 960 130" />
              <path d="M520 -20 C620 65, 740 10, 940 10" />
            </g>
          </svg>
          <div
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute -top-16 right-8 h-48 w-48 rounded-full blur-3xl',
              style.orbColor
            )}
          />
          {period === 'night' ? (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-60">
              <span className="absolute top-6 right-[30%] h-1 w-1 rounded-full bg-white" />
              <span className="absolute top-14 right-[18%] h-1.5 w-1.5 rounded-full bg-blue-200/80" />
              <span className="absolute top-24 right-[38%] h-1 w-1 rounded-full bg-white/70" />
              <span className="absolute bottom-20 left-[44%] h-1 w-1 rounded-full bg-emerald-200/70" />
            </div>
          ) : null}
        </>
      ) : null}

      <div className="relative z-10 flex flex-col gap-5">
        {/* Top row: Greeting + live clock + radial progress ring */}
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-medium text-white/85">
              <span className="inline-flex items-center gap-1.5">
                <PeriodIcon className="h-4 w-4 shrink-0 text-[#FDE68A]" aria-hidden="true" />
                <span>{formattedDate}</span>
              </span>
              <span className="text-white/40" aria-hidden="true">
                •
              </span>
              <span className="font-mono text-xs font-semibold tabular-nums text-white">
                {clockText}
              </span>
              {syncLabel ? (
                <>
                  <span className="hidden sm:inline text-white/40" aria-hidden="true">
                    •
                  </span>
                  <span className="hidden sm:inline truncate max-w-[260px] text-white/75">
                    {syncLabel}
                  </span>
                </>
              ) : null}
            </div>

            <div className="mt-2.5 flex items-center gap-3.5">
              {(avatarUrl || firstName) ? (
                <Link
                  to="/profil"
                  aria-label="Profil"
                  className="shrink-0 rounded-full ring-2 ring-white/40 hover:ring-white/80 transition-all"
                >
                  <UserAvatar
                    src={avatarUrl}
                    name={userName}
                    accent={avatarAccent}
                    size="md"
                  />
                </Link>
              ) : null}
              <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-tight leading-tight text-white truncate">
                {greeting}
                {firstName ? `, ${firstName}` : ''}
              </h1>
            </div>
            <p className="mt-1.5 max-w-xl text-sm text-white/85 leading-relaxed">
              {subtitle}
            </p>

            {/* Inline compact live momentum strip */}
            <div className="mt-3.5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/90">
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#6EE7B7]" aria-hidden="true" />
                <span>
                  <strong className="font-semibold text-white">
                    {todayTasksDone}/{todayTasksTotal}
                  </strong>{' '}
                  {sl.tasks}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Repeat className="h-3.5 w-3.5 text-[#93C5FD]" aria-hidden="true" />
                <span>
                  <strong className="font-semibold text-white">
                    {habitsDone}/{habitsTotal}
                  </strong>{' '}
                  {sl.habits}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Flame className="h-3.5 w-3.5 text-[#FCD34D]" aria-hidden="true" />
                <span>
                  <strong className="font-semibold text-white">
                    {bestStreak}
                  </strong>{' '}
                  {sl.days} {sl.streak}
                </span>
              </span>
            </div>
          </div>

          {/* Live Daily Progress Ring */}
          <div className="flex items-center gap-4 self-start md:self-center shrink-0 rounded-2xl bg-white/[0.06] ring-1 ring-white/12 px-4 py-3 backdrop-blur-md">
            <div className="relative h-20 w-20 shrink-0">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 84 84" aria-hidden="true">
                <circle
                  cx="42"
                  cy="42"
                  r={radius}
                  fill="none"
                  stroke="rgba(255,255,255,0.16)"
                  strokeWidth="6.5"
                />
                <circle
                  cx="42"
                  cy="42"
                  r={radius}
                  fill="none"
                  stroke={isHighContrast ? '#FFD60A' : '#34D399'}
                  strokeWidth="6.5"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className="transition-[stroke-dashoffset] duration-500 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-lg font-bold leading-none tabular-nums text-white">
                  {dailyPct}%
                </span>
              </div>
            </div>
            <div className="min-w-0 pr-1">
              <p className="text-xs font-medium text-white/70">
                {sl.progress}
              </p>
              <p className="mt-0.5 text-sm font-semibold text-white tabular-nums">
                {completedTargets} / {totalTargets}
              </p>
            </div>
          </div>
        </div>

        {/* Integrated Quick-Add Bar */}
        <form
          onSubmit={onQuickAdd}
          className="flex flex-col gap-2 sm:flex-row sm:items-center pt-1"
        >
          <label htmlFor="quick-add-task" className="sr-only">
            {quickPlaceholder}
          </label>
          <input
            id="quick-add-task"
            type="text"
            value={quickTitle}
            onChange={(e) => onQuickTitleChange(e.target.value)}
            placeholder={quickPlaceholder}
            className="flex-1 min-w-0 rounded-xl border border-white/18 bg-white/[0.09] px-4 py-2.5 text-sm text-white placeholder:text-white/60 backdrop-blur-md focus:border-white/45 focus:bg-white/[0.15] focus:outline-none focus:ring-2 focus:ring-white/20 transition-all duration-150"
          />
          <button
            type="submit"
            disabled={!quickTitle.trim()}
            className={cn(
              'inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed',
              isHighContrast
                ? 'bg-[#FFD60A] text-black hover:bg-[#FFEA61]'
                : 'bg-white text-[#0B1730] hover:bg-blue-50 shadow-sm'
            )}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{quickButtonLabel}</span>
          </button>
        </form>
      </div>
    </section>
  );
}
