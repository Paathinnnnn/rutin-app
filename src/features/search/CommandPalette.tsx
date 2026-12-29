import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckSquare,
  Database,
  Moon,
  NotebookPen,
  Repeat,
  Search,
  Sun,
  Contrast,
} from 'lucide-react';
import { MAIN_NAV_ITEMS } from '../../components/layout/navConfig';
import { usePreferences } from '../preferences/PreferencesContext';
import { WORKSPACE_LABELS } from '../workspace/labels';
import { useWorkspace } from '../workspace/WorkspaceContext';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const { preferences, t, setTheme } = usePreferences();
  const labels = WORKSPACE_LABELS[preferences.language];
  const { data, loadSampleData } = useWorkspace();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const trimmed = query.trim().toLowerCase();

  const matchingPages = useMemo(
    () =>
      MAIN_NAV_ITEMS.filter(
        (item) =>
          !trimmed ||
          t.nav[item.labelKey].toLowerCase().includes(trimmed) ||
          item.keywords.some((k) => k.includes(trimmed))
      ),
    [trimmed, t.nav]
  );

  const matchingTasks = useMemo(
    () =>
      trimmed
        ? data.tasks
            .filter((task) => task.title.toLowerCase().includes(trimmed))
            .slice(0, 4)
        : [],
    [trimmed, data.tasks]
  );

  const matchingHabits = useMemo(
    () =>
      trimmed
        ? data.habits
            .filter((habit) => habit.name.toLowerCase().includes(trimmed))
            .slice(0, 3)
        : [],
    [trimmed, data.habits]
  );

  const matchingNotes = useMemo(
    () =>
      trimmed
        ? data.notes
            .filter(
              (note) =>
                note.title.toLowerCase().includes(trimmed) ||
                (note.content ?? '').toLowerCase().includes(trimmed)
            )
            .slice(0, 3)
        : [],
    [trimmed, data.notes]
  );

  if (!open) return null;

  const hasAny =
    matchingPages.length > 0 ||
    matchingTasks.length > 0 ||
    matchingHabits.length > 0 ||
    matchingNotes.length > 0 ||
    !trimmed;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={labels.commandPlaceholder}
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 pt-16 sm:pt-24"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-rutin-border bg-rutin-surface shadow-2xl">
        <div className="flex items-center gap-3 border-b border-rutin-border px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-rutin-muted" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={labels.commandPlaceholder}
            className="w-full bg-transparent text-sm text-rutin-text placeholder:text-rutin-muted focus:outline-none"
          />
          <kbd className="hidden sm:inline-flex rounded-md border border-rutin-border bg-rutin-surface-subtle px-2 py-0.5 text-[11px] font-medium text-rutin-muted">
            Esc
          </kbd>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2 space-y-3">
          {matchingPages.length > 0 ? (
            <div>
              <p className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-rutin-muted">
                {labels.pagesGroup}
              </p>
              {matchingPages.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => {
                      navigate(item.path);
                      onClose();
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-medium text-rutin-text hover:bg-rutin-hover cursor-pointer"
                  >
                    <Icon className="h-4 w-4 text-rutin-primary shrink-0" aria-hidden="true" />
                    <span>{t.nav[item.labelKey]}</span>
                  </button>
                );
              })}
            </div>
          ) : null}

          {matchingTasks.length > 0 ? (
            <div>
              <p className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-rutin-muted">
                {labels.tasksGroup}
              </p>
              {matchingTasks.map((task) => (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => {
                    navigate('/aktivitas');
                    onClose();
                  }}
                  className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-sm text-rutin-text hover:bg-rutin-hover cursor-pointer"
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <CheckSquare className="h-4 w-4 text-rutin-muted shrink-0" aria-hidden="true" />
                    <span className="truncate">{task.title}</span>
                  </span>
                  <span className="text-xs text-rutin-muted shrink-0 tabular-nums">{task.task_date}</span>
                </button>
              ))}
            </div>
          ) : null}

          {matchingHabits.length > 0 ? (
            <div>
              <p className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-rutin-muted">
                {labels.habitsGroup}
              </p>
              {matchingHabits.map((habit) => (
                <button
                  key={habit.id}
                  type="button"
                  onClick={() => {
                    navigate('/kebiasaan');
                    onClose();
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm text-rutin-text hover:bg-rutin-hover cursor-pointer"
                >
                  <Repeat className="h-4 w-4 text-rutin-muted shrink-0" aria-hidden="true" />
                  <span className="truncate">{habit.name}</span>
                </button>
              ))}
            </div>
          ) : null}

          {matchingNotes.length > 0 ? (
            <div>
              <p className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-rutin-muted">
                {labels.notesGroup}
              </p>
              {matchingNotes.map((note) => (
                <button
                  key={note.id}
                  type="button"
                  onClick={() => {
                    navigate('/catatan');
                    onClose();
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm text-rutin-text hover:bg-rutin-hover cursor-pointer"
                >
                  <NotebookPen className="h-4 w-4 text-rutin-muted shrink-0" aria-hidden="true" />
                  <span className="truncate">{note.title}</span>
                </button>
              ))}
            </div>
          ) : null}

          {!trimmed ? (
            <div className="border-t border-rutin-border pt-2">
              <p className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-rutin-muted">
                {labels.quickActionsGroup}
              </p>
              <button
                type="button"
                onClick={() => {
                  setTheme('dark');
                  onClose();
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm text-rutin-text hover:bg-rutin-hover cursor-pointer"
              >
                <Moon className="h-4 w-4 text-rutin-muted shrink-0" aria-hidden="true" />
                <span>{t.accessibility.themeDark}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTheme('light');
                  onClose();
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm text-rutin-text hover:bg-rutin-hover cursor-pointer"
              >
                <Sun className="h-4 w-4 text-rutin-muted shrink-0" aria-hidden="true" />
                <span>{t.accessibility.themeLight}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTheme('contrast');
                  onClose();
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm text-rutin-text hover:bg-rutin-hover cursor-pointer"
              >
                <Contrast className="h-4 w-4 text-rutin-muted shrink-0" aria-hidden="true" />
                <span>{t.accessibility.themeContrast}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  loadSampleData();
                  onClose();
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm text-rutin-primary font-medium hover:bg-rutin-primary-soft cursor-pointer"
              >
                <Database className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{labels.loadSample}</span>
              </button>
            </div>
          ) : null}

          {!hasAny ? (
            <p className="px-3 py-6 text-center text-sm text-rutin-muted">{labels.noResults}</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
