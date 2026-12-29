import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluatePasswordStrength } from './passwordStrength';

test('evaluatePasswordStrength scores empty, weak, fair, good, and strong passwords accurately', () => {
  assert.deepEqual(evaluatePasswordStrength(''), { score: 0, level: 'weak' });
  assert.deepEqual(evaluatePasswordStrength('abc'), { score: 1, level: 'weak' });
  assert.deepEqual(evaluatePasswordStrength('abcdefgh'), { score: 1, level: 'weak' });
  assert.deepEqual(evaluatePasswordStrength('Abcdefgh'), { score: 2, level: 'fair' });
  assert.deepEqual(evaluatePasswordStrength('Abcdefg1'), { score: 3, level: 'good' });
  assert.deepEqual(evaluatePasswordStrength('RutinStrong#2027'), { score: 4, level: 'strong' });
});
