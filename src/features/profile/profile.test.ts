import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getInitials,
  isValidAvatarUrl,
  parseProfile,
  sanitizeUsername,
  sanitizeWebsiteUrl,
  validateAvatarFile,
} from './storage';

test('isValidAvatarUrl accepts https and raster base64 images while rejecting svg/javascript XSS vectors', () => {
  assert.equal(isValidAvatarUrl('https://cdn.example.com/avatar.jpg'), true);
  assert.equal(isValidAvatarUrl('data:image/jpeg;base64,/9j/4AAQSkZJRg=='), true);
  assert.equal(isValidAvatarUrl('data:image/png;base64,iVBORw0KGgo='), true);
  assert.equal(isValidAvatarUrl('data:image/svg+xml;base64,PHN2Zz4='), false);
  assert.equal(isValidAvatarUrl('javascript:alert(1)'), false);
  assert.equal(isValidAvatarUrl(''), false);
});

test('sanitizeWebsiteUrl normalizes valid web links and rejects unsafe schemes', () => {
  assert.equal(sanitizeWebsiteUrl('https://github.com/naufal'), 'https://github.com/naufal');
  assert.equal(sanitizeWebsiteUrl('github.com/naufal'), 'https://github.com/naufal');
  assert.equal(sanitizeWebsiteUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeWebsiteUrl(''), '');
});

test('sanitizeUsername strips @ and invalid characters safely', () => {
  assert.equal(sanitizeUsername('@Naufal.Rutin!'), 'naufal.rutin');
  assert.equal(sanitizeUsername('   '), '');
});

test('getInitials generates crisp 2-letter uppercase initials from name or email', () => {
  assert.equal(getInitials('Muhammad Naufal', null), 'MN');
  assert.equal(getInitials('Naufal', null), 'NA');
  assert.equal(getInitials('', 'alex.dev@example.com'), 'AL');
  assert.equal(getInitials('', ''), 'RT');
});

test('validateAvatarFile enforces allowed raster image types and 5MB cap', () => {
  assert.deepEqual(validateAvatarFile({ type: 'image/jpeg', size: 1024 * 500 }), { ok: true });
  assert.deepEqual(validateAvatarFile({ type: 'image/webp', size: 2048 }), { ok: true });
  assert.deepEqual(validateAvatarFile({ type: 'image/svg+xml', size: 1024 }), {
    ok: false,
    reason: 'type',
  });
  assert.deepEqual(validateAvatarFile({ type: 'image/png', size: 6 * 1024 * 1024 }), {
    ok: false,
    reason: 'size',
  });
});

test('parseProfile sanitizes invalid fields and falls back safely', () => {
  const result = parseProfile({
    displayName: 'Naufal',
    username: '@Naufal_2027!!',
    avatarUrl: 'data:image/svg+xml;base64,PHN2Zz4=',
    website: 'javascript:void(0)',
    bannerTheme: 'unknown-theme',
    avatarAccent: 'violet',
  });
  assert.equal(result.displayName, 'Naufal');
  assert.equal(result.username, 'naufal_2027');
  assert.equal(result.avatarUrl, '');
  assert.equal(result.website, '');
  assert.equal(result.bannerTheme, 'royal');
  assert.equal(result.avatarAccent, 'violet');
});
