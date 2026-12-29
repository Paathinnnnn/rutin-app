import { useEffect, useRef, useState } from 'react';
import { Check, Globe } from 'lucide-react';
import { cn } from '../../utils/cn';
import { usePreferences } from './PreferencesContext';
import { LANGUAGE_OPTIONS } from './types';

export function LanguageMenu() {
  const { preferences, t, setLanguage } = usePreferences();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const currentLang =
    LANGUAGE_OPTIONS.find((item) => item.code === preferences.language) ?? LANGUAGE_OPTIONS[0];

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label={t.accessibility.languageLabel}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          'inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border px-2.5 sm:px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer',
          open
            ? 'border-rutin-primary bg-rutin-primary-soft text-rutin-primary'
            : 'border-rutin-border bg-rutin-surface text-rutin-text hover:bg-rutin-hover'
        )}
      >
        <Globe className="h-4 w-4 shrink-0 text-rutin-muted" aria-hidden="true" />
        <span className="text-xs font-semibold">{currentLang.shortLabel}</span>
      </button>

      {open ? (
        <div
          role="menu"
          aria-label={t.accessibility.languageLabel}
          className="absolute right-0 top-full z-50 mt-2 w-60 max-h-[380px] overflow-y-auto rounded-2xl border border-rutin-border bg-rutin-surface p-2 shadow-2xl"
        >
          <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-rutin-muted">
            {t.accessibility.languageLabel} ({LANGUAGE_OPTIONS.length})
          </p>
          <div className="space-y-0.5">
            {LANGUAGE_OPTIONS.map((option) => {
              const active = preferences.language === option.code;
              return (
                <button
                  key={option.code}
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  onClick={() => {
                    setLanguage(option.code);
                    setOpen(false);
                  }}
                  className={cn(
                    'flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-sm transition-colors cursor-pointer',
                    active
                      ? 'bg-rutin-primary-soft font-semibold text-rutin-primary'
                      : 'font-medium text-rutin-text hover:bg-rutin-hover'
                  )}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={cn(
                        'inline-flex h-6 min-w-[28px] shrink-0 items-center justify-center rounded-md px-1 text-[10px] font-bold tracking-wide',
                        active
                          ? 'bg-rutin-primary text-rutin-on-primary'
                          : 'bg-rutin-surface-subtle text-rutin-muted'
                      )}
                    >
                      {option.shortLabel}
                    </span>
                    <span className="truncate">{option.label}</span>
                  </div>
                  {active ? <Check className="h-4 w-4 shrink-0" aria-hidden="true" /> : null}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
