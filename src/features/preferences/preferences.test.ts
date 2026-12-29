import test from 'node:test';
import assert from 'node:assert/strict';
import { parsePreferences } from './storage';
import { DEFAULT_PREFERENCES, LANGUAGE_OPTIONS } from './types';
import { TRANSLATIONS } from './i18n';

test('parsePreferences falls back safely on null or invalid input', () => {
  assert.deepEqual(parsePreferences(null), DEFAULT_PREFERENCES);
  assert.deepEqual(parsePreferences('bad'), DEFAULT_PREFERENCES);
});

test('parsePreferences accepts valid fields and replaces invalid fields', () => {
  const parsed = parsePreferences({
    theme: 'contrast',
    fontSize: 18,
    lineSpacing: 2.0,
    dyslexiaFont: true,
    reducedMotion: 'yes', // invalid
    colorblindMode: true,
    language: 'ja',
    displayName: 'Naufal',
    dailyFocusGoal: 90,
    defaultPriority: 'High',
  });
  assert.equal(parsed.theme, 'contrast');
  assert.equal(parsed.fontSize, 18);
  assert.equal(parsed.lineSpacing, 2.0);
  assert.equal(parsed.dyslexiaFont, true);
  assert.equal(parsed.reducedMotion, false);
  assert.equal(parsed.colorblindMode, true);
  assert.equal(parsed.language, 'ja');
  assert.equal(parsed.displayName, 'Naufal');
  assert.equal(parsed.dailyFocusGoal, 90);
  assert.equal(parsed.defaultPriority, 'High');
});

test('parsePreferences rejects invalid personalization options', () => {
  const parsed = parsePreferences({
    language: 'klingon',
    dailyFocusGoal: 999,
    defaultPriority: 'Urgent',
  });
  assert.equal(parsed.language, DEFAULT_PREFERENCES.language);
  assert.equal(parsed.dailyFocusGoal, DEFAULT_PREFERENCES.dailyFocusGoal);
  assert.equal(parsed.defaultPriority, DEFAULT_PREFERENCES.defaultPriority);
});

test('i18n dictionaries contain matching top-level and nested keys across all 8 languages', () => {
  const flattenKeys = (obj: Record<string, unknown>, prefix = ''): string[] => {
    const keys: string[] = [];
    for (const [k, v] of Object.entries(obj)) {
      const path = prefix ? `${prefix}.${k}` : k;
      if (v && typeof v === 'object') {
        keys.push(...flattenKeys(v as Record<string, unknown>, path));
      } else {
        keys.push(path);
      }
    }
    return keys.sort();
  };

  assert.equal(LANGUAGE_OPTIONS.length, 8);
  const idKeys = flattenKeys(TRANSLATIONS.id as unknown as Record<string, unknown>);
  for (const opt of LANGUAGE_OPTIONS) {
    const keys = flattenKeys(TRANSLATIONS[opt.code] as unknown as Record<string, unknown>);
    assert.deepEqual(keys, idKeys, `Key mismatch for locale: ${opt.code}`);
  }
});
