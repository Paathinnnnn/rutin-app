import { useEffect, useRef, useState } from 'react';
import {
  Accessibility,
  Contrast,
  Eye,
  Moon,
  Palette,
  RotateCcw,
  Sparkles,
  Sun,
  Type,
} from 'lucide-react';
import { cn } from '../../utils/cn';
import { usePreferences } from './PreferencesContext';
import {
  FONT_SIZE_OPTIONS,
  LINE_SPACING_OPTIONS,
  type ThemeMode,
} from './types';

interface ToggleRowProps {
  icon: typeof Type;
  label: string;
  checked: boolean;
  onToggle: () => void;
}

function ToggleRow({ icon: Icon, label, checked, onToggle }: ToggleRowProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onToggle}
      className="flex w-full items-center justify-between gap-3 rounded-xl border border-rutin-border bg-rutin-surface-subtle px-3.5 py-2.5 text-left transition-colors hover:bg-rutin-hover cursor-pointer"
    >
      <span className="flex items-center gap-2.5 text-sm font-medium text-rutin-text min-w-0">
        <Icon className="h-4 w-4 shrink-0 text-rutin-muted" aria-hidden="true" />
        <span className="truncate">{label}</span>
      </span>
      <span
        aria-hidden="true"
        className={cn(
          'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-150',
          checked ? 'bg-rutin-primary' : 'bg-rutin-muted/35'
        )}
      >
        <span
          className={cn(
            'inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-150',
            checked ? 'translate-x-6' : 'translate-x-1'
          )}
        />
      </span>
    </button>
  );
}

interface AccessibilityMenuProps {
  inline?: boolean;
}

export function AccessibilityMenu({ inline = false }: AccessibilityMenuProps) {
  const {
    preferences,
    t,
    setTheme,
    setFontSize,
    setLineSpacing,
    setDyslexiaFont,
    setReducedMotion,
    setColorblindMode,
    resetPreferences,
  } = usePreferences();

  const [open, setOpen] = useState(inline);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (inline || !open) return;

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
  }, [inline, open]);

  const themeOptions: Array<{ value: ThemeMode; label: string; icon: typeof Sun }> = [
    { value: 'dark', label: t.accessibility.themeDark, icon: Moon },
    { value: 'light', label: t.accessibility.themeLight, icon: Sun },
    { value: 'contrast', label: t.accessibility.themeContrast, icon: Contrast },
  ];

  const panelContent = (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rutin-primary-soft text-rutin-primary">
          <Accessibility className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <h3 className="text-base font-bold text-rutin-text leading-tight">
            {t.accessibility.title}
          </h3>
          <p className="mt-0.5 text-[11px] font-medium tracking-wide text-rutin-muted">
            {t.accessibility.subtitle}
          </p>
        </div>
      </div>

      {/* Tema */}
      <div className="space-y-2">
        <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-rutin-muted">
          <Contrast className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.accessibility.themeLabel}</span>
        </p>
        <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={t.accessibility.themeLabel}>
          {themeOptions.map((option) => {
            const Icon = option.icon;
            const active = preferences.theme === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setTheme(option.value)}
                className={cn(
                  'flex flex-col items-center justify-center gap-1.5 rounded-2xl border px-2 py-3 text-[11px] font-bold tracking-wide transition-colors cursor-pointer',
                  active
                    ? 'border-rutin-primary bg-rutin-primary text-rutin-on-primary'
                    : 'border-rutin-border bg-rutin-surface-subtle text-rutin-text hover:bg-rutin-hover'
                )}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span className="whitespace-nowrap">{option.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Ukuran Font */}
      <div className="space-y-2">
        <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-rutin-muted">
          <Type className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.accessibility.fontSizeLabel}</span>
        </p>
        <div
          className="grid grid-cols-4 gap-1.5"
          role="radiogroup"
          aria-label={t.accessibility.fontSizeLabel}
        >
          {FONT_SIZE_OPTIONS.map((size) => {
            const active = preferences.fontSize === size;
            return (
              <button
                key={size}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setFontSize(size)}
                className={cn(
                  'flex min-h-10 items-center justify-center rounded-full border px-2 py-1.5 text-xs font-semibold tabular-nums transition-colors cursor-pointer',
                  active
                    ? 'border-rutin-primary bg-rutin-primary text-rutin-on-primary'
                    : 'border-rutin-border bg-rutin-surface-subtle text-rutin-text hover:bg-rutin-hover'
                )}
              >
                {size}px
              </button>
            );
          })}
        </div>
      </div>

      {/* Spasi */}
      <div className="space-y-2">
        <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-rutin-muted">
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.accessibility.spacingLabel}</span>
        </p>
        <div
          className="grid grid-cols-3 gap-2"
          role="radiogroup"
          aria-label={t.accessibility.spacingLabel}
        >
          {LINE_SPACING_OPTIONS.map((spacing) => {
            const active = preferences.lineSpacing === spacing;
            return (
              <button
                key={spacing}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setLineSpacing(spacing)}
                className={cn(
                  'flex min-h-10 items-center justify-center rounded-full border px-3 py-1.5 text-xs font-semibold tabular-nums transition-colors cursor-pointer',
                  active
                    ? 'border-rutin-primary bg-rutin-primary text-rutin-on-primary'
                    : 'border-rutin-border bg-rutin-surface-subtle text-rutin-text hover:bg-rutin-hover'
                )}
              >
                {spacing.toFixed(1)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Toggle Switches */}
      <div className="space-y-2 border-t border-rutin-border pt-3">
        <ToggleRow
          icon={Type}
          label={t.accessibility.dyslexiaFont}
          checked={preferences.dyslexiaFont}
          onToggle={() => setDyslexiaFont(!preferences.dyslexiaFont)}
        />
        <ToggleRow
          icon={Sparkles}
          label={t.accessibility.reducedMotion}
          checked={preferences.reducedMotion}
          onToggle={() => setReducedMotion(!preferences.reducedMotion)}
        />
        <ToggleRow
          icon={Palette}
          label={t.accessibility.colorblindMode}
          checked={preferences.colorblindMode}
          onToggle={() => setColorblindMode(!preferences.colorblindMode)}
        />
      </div>

      {/* Reset button */}
      <div className="flex justify-end pt-1">
        <button
          type="button"
          onClick={resetPreferences}
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-rutin-muted hover:bg-rutin-hover hover:text-rutin-text transition-colors cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.common.resetDefaults}</span>
        </button>
      </div>
    </div>
  );

  if (inline) {
    return <div className="max-w-md">{panelContent}</div>;
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label={t.accessibility.buttonLabel}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border px-2.5 sm:px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer',
          open
            ? 'border-rutin-primary bg-rutin-primary-soft text-rutin-primary'
            : 'border-rutin-border bg-rutin-surface text-rutin-text hover:bg-rutin-hover'
        )}
      >
        <Accessibility className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="hidden xl:inline">{t.accessibility.buttonLabel}</span>
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label={t.accessibility.title}
          className="fixed right-4 top-[4.5rem] z-50 w-[320px] max-w-[calc(100vw-2rem)] max-h-[calc(100vh-5.5rem)] overflow-y-auto rounded-2xl border border-rutin-border bg-rutin-surface p-5 shadow-2xl sm:absolute sm:right-0 sm:top-full sm:mt-2"
        >
          {panelContent}
        </div>
      ) : null}
    </div>
  );
}
