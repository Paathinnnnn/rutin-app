import {
  DEFAULT_PREFERENCES,
  DEFAULT_PRIORITY_OPTIONS,
  FOCUS_GOAL_OPTIONS,
  PREFERENCES_STORAGE_KEY,
  type AccessibilityPreferences,
  type DefaultPriorityOption,
  type FocusGoalOption,
  type FontSizeOption,
  type LanguageCode,
  type LineSpacingOption,
  type ThemeMode,
} from './types';

const VALID_THEMES: ThemeMode[] = ['light', 'dark', 'contrast'];
const VALID_FONT_SIZES: FontSizeOption[] = [14, 16, 18, 20];
const VALID_LINE_SPACINGS: LineSpacingOption[] = [1.5, 1.8, 2.0];
const VALID_LANGUAGES: LanguageCode[] = ['id', 'en', 'ms', 'zh', 'ja', 'ko', 'es', 'fr'];

/**
 * Pure parser that validates untrusted persisted JSON and safely falls back
 * to defaults per field when corrupted or missing.
 */
export function parsePreferences(raw: unknown): AccessibilityPreferences {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_PREFERENCES };
  }

  const input = raw as Record<string, unknown>;

  const theme = VALID_THEMES.includes(input.theme as ThemeMode)
    ? (input.theme as ThemeMode)
    : DEFAULT_PREFERENCES.theme;

  const fontSize = VALID_FONT_SIZES.includes(input.fontSize as FontSizeOption)
    ? (input.fontSize as FontSizeOption)
    : DEFAULT_PREFERENCES.fontSize;

  const lineSpacing = VALID_LINE_SPACINGS.includes(input.lineSpacing as LineSpacingOption)
    ? (input.lineSpacing as LineSpacingOption)
    : DEFAULT_PREFERENCES.lineSpacing;

  const language = VALID_LANGUAGES.includes(input.language as LanguageCode)
    ? (input.language as LanguageCode)
    : DEFAULT_PREFERENCES.language;

  const displayName =
    typeof input.displayName === 'string'
      ? input.displayName.slice(0, 60)
      : DEFAULT_PREFERENCES.displayName;

  const dailyFocusGoal = FOCUS_GOAL_OPTIONS.includes(input.dailyFocusGoal as FocusGoalOption)
    ? (input.dailyFocusGoal as FocusGoalOption)
    : DEFAULT_PREFERENCES.dailyFocusGoal;

  const defaultPriority = DEFAULT_PRIORITY_OPTIONS.includes(
    input.defaultPriority as DefaultPriorityOption
  )
    ? (input.defaultPriority as DefaultPriorityOption)
    : DEFAULT_PREFERENCES.defaultPriority;

  return {
    theme,
    fontSize,
    lineSpacing,
    dyslexiaFont:
      typeof input.dyslexiaFont === 'boolean'
        ? input.dyslexiaFont
        : DEFAULT_PREFERENCES.dyslexiaFont,
    reducedMotion:
      typeof input.reducedMotion === 'boolean'
        ? input.reducedMotion
        : DEFAULT_PREFERENCES.reducedMotion,
    colorblindMode:
      typeof input.colorblindMode === 'boolean'
        ? input.colorblindMode
        : DEFAULT_PREFERENCES.colorblindMode,
    language,
    displayName,
    dailyFocusGoal,
    defaultPriority,
  };
}

export function loadPreferences(): AccessibilityPreferences {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_PREFERENCES };
  }

  try {
    const raw = window.localStorage.getItem(PREFERENCES_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PREFERENCES };
    return parsePreferences(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

export function savePreferences(prefs: AccessibilityPreferences): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota / privacy mode errors gracefully
  }
}
