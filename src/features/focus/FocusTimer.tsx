import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { useToast } from '../../components/ui/Toast';
import { cn } from '../../utils/cn';
import { toISODateLocal } from '../../utils/date';
import { usePreferences } from '../preferences/PreferencesContext';
import { computeFocusSummary } from '../workspace/analytics';
import { WORKSPACE_LABELS } from '../workspace/labels';
import { useWorkspace } from '../workspace/WorkspaceContext';

type TimerMode = 'focus' | 'short' | 'break';

const MODE_MINUTES: Record<TimerMode, number> = {
  focus: 25,
  short: 15,
  break: 5,
};

export function FocusTimer() {
  const { preferences } = usePreferences();
  const labels = WORKSPACE_LABELS[preferences.language];
  const { data, logFocusSession } = useWorkspace();
  const { showToast } = useToast();

  const [mode, setMode] = useState<TimerMode>('focus');
  const [secondsLeft, setSecondsLeft] = useState(MODE_MINUTES.focus * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string>('');

  const openTasks = data.tasks.filter((t) => t.status !== 'Completed' && t.status !== 'Cancelled');

  const totalSeconds = MODE_MINUTES[mode] * 60;
  const progress = Math.max(0, Math.min(1, 1 - secondsLeft / totalSeconds));
  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const seconds = String(secondsLeft % 60).padStart(2, '0');

  const todaySummary = computeFocusSummary(data.focusSessions, toISODateLocal(new Date()));

  useEffect(() => {
    if (!isRunning) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setIsRunning(false);
          if (mode !== 'break') {
            logFocusSession(MODE_MINUTES[mode], selectedTaskId || null);
          }
          showToast({
            tone: 'success',
            title: labels.focusTitle,
            description: labels.focusDoneToast,
          });
          return MODE_MINUTES[mode] * 60;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isRunning, mode, selectedTaskId, logFocusSession, showToast, labels.focusTitle, labels.focusDoneToast]);

  const handleSelectMode = (nextMode: TimerMode) => {
    setIsRunning(false);
    setMode(nextMode);
    setSecondsLeft(MODE_MINUTES[nextMode] * 60);
  };

  const handleReset = () => {
    setIsRunning(false);
    setSecondsLeft(MODE_MINUTES[mode] * 60);
  };

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  return (
    <div className="flex flex-col items-center">
      {/* Mode segmented switch */}
      <div className="flex w-full items-center gap-1 rounded-xl bg-rutin-surface-subtle p-1 mb-5">
        {(
          [
            { key: 'focus', label: labels.focusMode },
            { key: 'short', label: labels.shortFocus },
            { key: 'break', label: labels.breakMode },
          ] as Array<{ key: TimerMode; label: string }>
        ).map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => handleSelectMode(item.key)}
            className={cn(
              'flex-1 rounded-lg px-2 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer',
              mode === item.key
                ? 'bg-rutin-surface text-rutin-primary shadow-sm'
                : 'text-rutin-muted hover:text-rutin-text'
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Optional linked task selector */}
      {openTasks.length > 0 ? (
        <div className="w-full mb-4">
          <label htmlFor="focus-task-select" className="sr-only">
            {labels.focusTitle}
          </label>
          <select
            id="focus-task-select"
            value={selectedTaskId}
            onChange={(e) => setSelectedTaskId(e.target.value)}
            className="w-full rounded-lg border border-rutin-border bg-rutin-bg px-3 py-1.5 text-xs text-rutin-text focus:border-rutin-primary focus:outline-none"
          >
            <option value="">
              {(
                {
                  id: 'Sesi fokus umum',
                  en: 'General focus session',
                  ms: 'Sesi fokus umum',
                  zh: '通用专注时段',
                  ja: '一般集中セッション',
                  ko: '일반 집중 세션',
                  es: 'Sesión de enfoque general',
                  fr: 'Session de focus générale',
                } as const
              )[preferences.language] ?? 'Sesi fokus umum'}
            </option>
            {openTasks.slice(0, 12).map((task) => (
              <option key={task.id} value={task.id}>
                {task.title}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      {/* SVG ring */}
      <div className="relative flex h-36 w-36 items-center justify-center mb-5">
        <svg className="h-full w-full -rotate-90" viewBox="0 0 132 132" aria-hidden="true">
          <circle
            cx="66"
            cy="66"
            r={radius}
            fill="none"
            stroke="var(--rutin-border)"
            strokeWidth="8"
          />
          <circle
            cx="66"
            cy="66"
            r={radius}
            fill="none"
            stroke={mode === 'break' ? 'var(--rutin-success)' : 'var(--rutin-primary)'}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className="transition-[stroke-dashoffset] duration-300"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            aria-live="off"
            className="text-3xl font-bold tracking-tight text-rutin-text tabular-nums"
          >
            {minutes}:{seconds}
          </span>
          <span className="mt-0.5 text-[11px] text-rutin-muted">
            {labels.focusTodayLabel}: {todaySummary.todayMinutes} {labels.minutes}
          </span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex w-full items-center gap-2">
        <Button
          variant="primary"
          className="flex-1"
          onClick={() => setIsRunning((prev) => !prev)}
        >
          {isRunning ? (
            <>
              <Pause className="h-4 w-4" aria-hidden="true" />
              <span>{labels.pause}</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>{labels.start}</span>
            </>
          )}
        </Button>
        <Button
          variant="outline"
          aria-label={labels.reset}
          onClick={handleReset}
          className="px-3"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
