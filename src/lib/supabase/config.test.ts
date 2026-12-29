import test from 'node:test';
import assert from 'node:assert/strict';
import { isUuid, isValidHttpUrl, resolveSupabaseConfig } from './config';

test('isUuid validates canonical UUID v1-v5 values and rejects optimistic temp IDs', () => {
  assert.equal(isUuid('550e8400-e29b-41d4-a716-446655440000'), true);
  assert.equal(isUuid('  123e4567-e89b-12d3-a456-426614174000  '), true);
  assert.equal(isUuid('task-550e8400-e29b-41d4-a716-446655440000'), false);
  assert.equal(isUuid('note-1700000000000-42'), false);
  assert.equal(isUuid(''), false);
});

test('isValidHttpUrl validates http and https URLs strictly', () => {
  assert.equal(isValidHttpUrl('https://example.supabase.co'), true);
  assert.equal(isValidHttpUrl('http://localhost:54321'), true);
  assert.equal(isValidHttpUrl('ftp://example.com'), false);
  assert.equal(isValidHttpUrl('not-a-url'), false);
});

test('resolveSupabaseConfig reports missing env vars honestly', () => {
  const status = resolveSupabaseConfig({});
  assert.equal(status.isConfigured, false);
  assert.equal(status.hasUrl, false);
  assert.equal(status.hasAnonKey, false);
  assert.equal(status.urlHost, null);
  assert.equal(status.issues.length, 2);
});

test('resolveSupabaseConfig flags malformed URL', () => {
  const status = resolveSupabaseConfig({
    VITE_SUPABASE_URL: 'supabase-local',
    VITE_SUPABASE_ANON_KEY: 'public-anon-key',
  });
  assert.equal(status.isConfigured, false);
  assert.equal(status.hasUrl, false);
  assert.equal(status.hasAnonKey, true);
  assert.equal(status.issues.length, 1);
});

test('resolveSupabaseConfig accepts valid configuration and exposes host only', () => {
  const status = resolveSupabaseConfig({
    VITE_SUPABASE_URL: 'https://demo-project.supabase.co',
    VITE_SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.sample',
  });
  assert.equal(status.isConfigured, true);
  assert.equal(status.urlHost, 'demo-project.supabase.co');
  assert.deepEqual(status.issues, []);
});
