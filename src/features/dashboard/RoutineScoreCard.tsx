import { AlertTriangle, CheckCircle2, Sparkles } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { cn } from '../../utils/cn';
import type { LanguageCode } from '../preferences/types';
import type { RoutineScoreBreakdown, SmartInsight } from '../workspace/scoring';

interface RoutineScoreCardProps {
  score: RoutineScoreBreakdown;
  insights: SmartInsight[];
  locale: LanguageCode;
}

const COPY: Record<
  LanguageCode,
  {
    title: string;
    subtitle: string;
    tasks: string;
    habits: string;
    focus: string;
    plan: string;
  }
> = {
  id: {
    title: 'Skor Rutinitas Hari Ini',
    subtitle: 'Dihitung otomatis dari tugas, kebiasaan, fokus, dan refleksi.',
    tasks: 'Tugas',
    habits: 'Kebiasaan',
    focus: 'Fokus',
    plan: 'Rencana',
  },
  en: {
    title: "Today's Routine Score",
    subtitle: 'Calculated live from tasks, habits, focus, and daily planning.',
    tasks: 'Tasks',
    habits: 'Habits',
    focus: 'Focus',
    plan: 'Planning',
  },
  zh: {
    title: '今日效率评分',
    subtitle: '基于任务、习惯、专注时长与每日规划实时计算。',
    tasks: '任务',
    habits: '习惯',
    focus: '专注',
    plan: '规划',
  },
  ms: {
    title: 'Skor Rutin Hari Ini',
    subtitle: 'Dikira automatik daripada tugasan, tabiat, fokus, dan refleksi.',
    tasks: 'Tugasan',
    habits: 'Tabiat',
    focus: 'Fokus',
    plan: 'Rancang',
  },
  ja: {
    title: '今日のルーティンスコア',
    subtitle: 'タスク・習慣・集中時間・計画から自動算出。',
    tasks: 'タスク',
    habits: '習慣',
    focus: '集中',
    plan: '計画',
  },
  ko: {
    title: '오늘의 루틴 점수',
    subtitle: '활동, 습관, 집중 시간 및 계획으로 자동 계산됩니다.',
    tasks: '활동',
    habits: '습관',
    focus: '집중',
    plan: '계획',
  },
  es: {
    title: 'Puntuación de rutina',
    subtitle: 'Calculada con tareas, hábitos, enfoque y planificación.',
    tasks: 'Tareas',
    habits: 'Hábitos',
    focus: 'Enfoque',
    plan: 'Plan',
  },
  fr: {
    title: 'Score de routine du jour',
    subtitle: 'Calculé selon vos tâches, habitudes, focus et planning.',
    tasks: 'Tâches',
    habits: 'Habitudes',
    focus: 'Focus',
    plan: 'Plan',
  },
};

export function RoutineScoreCard({ score, insights, locale }: RoutineScoreCardProps) {
  const c = COPY[locale];
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - Math.min(100, Math.max(0, score.total)) / 100);
  const strokeColor =
    score.total >= 75
      ? 'var(--rutin-success)'
      : score.total >= 40
        ? 'var(--rutin-primary)'
        : 'var(--rutin-warning)';

  const breakdownItems = [
    { label: c.tasks, value: score.taskScore, max: 40 },
    { label: c.habits, value: score.habitScore, max: 30 },
    { label: c.focus, value: score.focusScore, max: 20 },
    { label: c.plan, value: score.planScore, max: 10 },
  ];

  return (
    <Card className="p-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        {/* Radial score gauge */}
        <div className="lg:col-span-6 flex items-center gap-4">
          <div className="relative h-24 w-24 shrink-0">
            <svg className="h-full w-full -rotate-90" viewBox="0 0 88 88" aria-hidden="true">
              <circle
                cx="44"
                cy="44"
                r={radius}
                fill="none"
                stroke="var(--rutin-border)"
                strokeWidth="7"
              />
              <circle
                cx="44"
                cy="44"
                r={radius}
                fill="none"
                stroke={strokeColor}
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-[stroke-dashoffset] duration-300"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold leading-none text-rutin-text tabular-nums">
                {score.total}
              </span>
              <span className="mt-0.5 text-[11px] font-semibold text-rutin-muted">
                {score.grade}
              </span>
            </div>
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="text-base font-semibold text-rutin-text">{c.title}</h2>
            <p className="mt-0.5 text-xs text-rutin-muted leading-relaxed">{c.subtitle}</p>
            <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-x-3 gap-y-2">
              {breakdownItems.map((item) => (
                <div key={item.label} className="min-w-0">
                  <p className="text-[11px] text-rutin-muted whitespace-nowrap">{item.label}</p>
                  <p className="text-xs font-semibold text-rutin-text tabular-nums">
                    {item.value}/{item.max}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Actionable Smart Insights */}
        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {insights.map((insight) => {
            const Icon =
              insight.tone === 'warning'
                ? AlertTriangle
                : insight.tone === 'success'
                  ? CheckCircle2
                  : Sparkles;
            return (
              <div
                key={insight.id}
                className={cn(
                  'flex items-start gap-2.5 rounded-xl border p-3.5',
                  insight.tone === 'warning'
                    ? 'border-rutin-warning/40 bg-rutin-warning-soft'
                    : insight.tone === 'success'
                      ? 'border-rutin-success/40 bg-rutin-success-soft'
                      : 'border-rutin-border bg-rutin-bg'
                )}
              >
                <Icon
                  className={cn(
                    'h-4 w-4 shrink-0 mt-0.5',
                    insight.tone === 'warning'
                      ? 'text-rutin-warning'
                      : insight.tone === 'success'
                        ? 'text-rutin-success'
                        : 'text-rutin-primary'
                  )}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-rutin-text leading-snug">
                    {insight.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-rutin-muted leading-relaxed">
                    {insight.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
}
