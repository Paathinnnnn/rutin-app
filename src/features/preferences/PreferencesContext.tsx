import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { TRANSLATIONS, type Translations } from './i18n';
import { loadPreferences, savePreferences } from './storage';
import {
  DEFAULT_PREFERENCES,
  type AccessibilityPreferences,
  type DefaultPriorityOption,
  type FocusGoalOption,
  type FontSizeOption,
  type LanguageCode,
  type LineSpacingOption,
  type ThemeMode,
} from './types';

interface PreferencesContextValue {
  preferences: AccessibilityPreferences;
  t: Translations;
  setTheme: (theme: ThemeMode) => void;
  setFontSize: (fontSize: FontSizeOption) => void;
  setLineSpacing: (lineSpacing: LineSpacingOption) => void;
  setDyslexiaFont: (enabled: boolean) => void;
  setReducedMotion: (enabled: boolean) => void;
  setColorblindMode: (enabled: boolean) => void;
  setLanguage: (language: LanguageCode) => void;
  setDisplayName: (displayName: string) => void;
  setDailyFocusGoal: (minutes: FocusGoalOption) => void;
  setDefaultPriority: (priority: DefaultPriorityOption) => void;
  resetPreferences: () => void;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

function applyPreferencesToDocument(prefs: AccessibilityPreferences): void {
  const root = document.documentElement;
  root.setAttribute('data-theme', prefs.theme);
  root.classList.toggle('dark', prefs.theme === 'dark' || prefs.theme === 'contrast');
  root.style.fontSize = `${prefs.fontSize}px`;
  root.style.setProperty('--rutin-line-height', String(prefs.lineSpacing));
  root.setAttribute('data-dyslexia', String(prefs.dyslexiaFont));
  root.setAttribute('data-reduced-motion', String(prefs.reducedMotion));
  root.setAttribute('data-colorblind', String(prefs.colorblindMode));
  root.lang = prefs.language;

  const themeMeta = document.querySelector('meta[name="theme-color"]');
  if (themeMeta) {
    const color =
      prefs.theme === 'contrast' ? '#000000' : prefs.theme === 'dark' ? '#111A2E' : '#3478F6';
    themeMeta.setAttribute('content', color);
  }
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<AccessibilityPreferences>(() => loadPreferences());

  useEffect(() => {
    applyPreferencesToDocument(preferences);
    savePreferences(preferences);
  }, [preferences]);

  const update = useCallback(
    <K extends keyof AccessibilityPreferences>(key: K, value: AccessibilityPreferences[K]) => {
      setPreferences((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const setTheme = useCallback((theme: ThemeMode) => update('theme', theme), [update]);
  const setFontSize = useCallback((fontSize: FontSizeOption) => update('fontSize', fontSize), [update]);
  const setLineSpacing = useCallback(
    (lineSpacing: LineSpacingOption) => update('lineSpacing', lineSpacing),
    [update]
  );
  const setDyslexiaFont = useCallback((v: boolean) => update('dyslexiaFont', v), [update]);
  const setReducedMotion = useCallback((v: boolean) => update('reducedMotion', v), [update]);
  const setColorblindMode = useCallback((v: boolean) => update('colorblindMode', v), [update]);
  const setLanguage = useCallback((lang: LanguageCode) => update('language', lang), [update]);
  const setDisplayName = useCallback((name: string) => update('displayName', name), [update]);
  const setDailyFocusGoal = useCallback(
    (minutes: FocusGoalOption) => update('dailyFocusGoal', minutes),
    [update]
  );
  const setDefaultPriority = useCallback(
    (priority: DefaultPriorityOption) => update('defaultPriority', priority),
    [update]
  );
  const resetPreferences = useCallback(() => {
    setPreferences({ ...DEFAULT_PREFERENCES });
  }, []);

  const value = useMemo<PreferencesContextValue>(
    () => ({
      preferences,
      t: TRANSLATIONS[preferences.language] ?? TRANSLATIONS.id,
      setTheme,
      setFontSize,
      setLineSpacing,
      setDyslexiaFont,
      setReducedMotion,
      setColorblindMode,
      setLanguage,
      setDisplayName,
      setDailyFocusGoal,
      setDefaultPriority,
      resetPreferences,
    }),
    [
      preferences,
      setTheme,
      setFontSize,
      setLineSpacing,
      setDyslexiaFont,
      setReducedMotion,
      setColorblindMode,
      setLanguage,
      setDisplayName,
      setDailyFocusGoal,
      setDefaultPriority,
      resetPreferences,
    ]
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences(): PreferencesContextValue {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error('usePreferences harus digunakan di dalam PreferencesProvider.');
  }
  return ctx;
}
