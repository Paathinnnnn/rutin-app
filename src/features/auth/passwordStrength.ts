export interface PasswordStrengthResult {
  score: 0 | 1 | 2 | 3 | 4;
  level: 'weak' | 'fair' | 'good' | 'strong';
}

/**
 * Computes an honest client-side password strength score (0..4)
 * from length and character diversity without leaking or storing passwords.
 */
export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  if (!password) return { score: 0, level: 'weak' };

  let points = 0;
  if (password.length >= 8) points += 1;
  if (password.length >= 12) points += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) points += 1;
  if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) points += 1;

  const score = Math.min(4, Math.max(1, points)) as 1 | 2 | 3 | 4;
  const level: PasswordStrengthResult['level'] =
    score >= 4 ? 'strong' : score === 3 ? 'good' : score === 2 ? 'fair' : 'weak';

  return { score, level };
}
