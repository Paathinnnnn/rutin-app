export type ThemeMode = 'light' | 'dark' | 'contrast';
export type FontSizeOption = 14 | 16 | 18 | 20;
export type LineSpacingOption = 1.5 | 1.8 | 2.0;
export type LanguageCode = 'id' | 'en' | 'zh' | 'ja' | 'ko' | 'ms' | 'es' | 'fr';
export type DefaultPriorityOption = 'Low' | 'Medium' | 'High';
export type FocusGoalOption = 30 | 60 | 90 | 120 | 180;

export interface AccessibilityPreferences {
  theme: ThemeMode;
  fontSize: FontSizeOption;
  lineSpacing: LineSpacingOption;
  dyslexiaFont: boolean;
  reducedMotion: boolean;
  colorblindMode: boolean;
  language: LanguageCode;
  displayName: string;
  dailyFocusGoal: FocusGoalOption;
  defaultPriority: DefaultPriorityOption;
}

export const PREFERENCES_STORAGE_KEY = 'rutin_preferences_v1';

export const DEFAULT_PREFERENCES: AccessibilityPreferences = {
  theme: 'light',
  fontSize: 16,
  lineSpacing: 1.5,
  dyslexiaFont: false,
  reducedMotion: false,
  colorblindMode: false,
  language: 'id',
  displayName: '',
  dailyFocusGoal: 60,
  defaultPriority: 'Medium',
};

export const FONT_SIZE_OPTIONS: FontSizeOption[] = [14, 16, 18, 20];
export const LINE_SPACING_OPTIONS: LineSpacingOption[] = [1.5, 1.8, 2.0];
export const FOCUS_GOAL_OPTIONS: FocusGoalOption[] = [30, 60, 90, 120, 180];
export const DEFAULT_PRIORITY_OPTIONS: DefaultPriorityOption[] = ['Low', 'Medium', 'High'];

export const LANGUAGE_OPTIONS: Array<{
  code: LanguageCode;
  label: string;
  shortLabel: string;
  region: string;
}> = [
  { code: 'id', label: 'Bahasa Indonesia', shortLabel: 'ID', region: 'Indonesia' },
  { code: 'en', label: 'English', shortLabel: 'EN', region: 'Global' },
  { code: 'ms', label: 'Bahasa Melayu', shortLabel: 'MS', region: 'Malaysia' },
  { code: 'zh', label: '中文（简体）', shortLabel: '中文', region: '中国' },
  { code: 'ja', label: '日本語', shortLabel: 'JP', region: '日本' },
  { code: 'ko', label: '한국어', shortLabel: 'KR', region: '한국' },
  { code: 'es', label: 'Español', shortLabel: 'ES', region: 'España' },
  { code: 'fr', label: 'Français', shortLabel: 'FR', region: 'France' },
];
