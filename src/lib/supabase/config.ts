export interface SupabaseEnvInput {
  VITE_SUPABASE_URL?: string;
  VITE_SUPABASE_ANON_KEY?: string;
}

export interface SupabaseConfigStatus {
  isConfigured: boolean;
  hasUrl: boolean;
  hasAnonKey: boolean;
  urlHost: string | null;
  issues: string[];
  url: string;
  anonKey: string;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isUuid(value: string): boolean {
  return UUID_REGEX.test(value.trim());
}

export function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Pure validator for client-safe Supabase environment variables.
 * Never returns or logs raw secret values in status summaries.
 */
export function resolveSupabaseConfig(env: SupabaseEnvInput): SupabaseConfigStatus {
  const url = (env.VITE_SUPABASE_URL ?? '').trim();
  const anonKey = (env.VITE_SUPABASE_ANON_KEY ?? '').trim();

  const issues: string[] = [];
  let hasUrl = false;
  let urlHost: string | null = null;

  if (!url) {
    issues.push('VITE_SUPABASE_URL belum diisi.');
  } else if (!isValidHttpUrl(url)) {
    issues.push('VITE_SUPABASE_URL harus berupa URL http/https yang valid.');
  } else {
    hasUrl = true;
    urlHost = new URL(url).host;
  }

  const hasAnonKey = anonKey.length > 0;
  if (!hasAnonKey) {
    issues.push('VITE_SUPABASE_ANON_KEY belum diisi.');
  }

  return {
    isConfigured: hasUrl && hasAnonKey,
    hasUrl,
    hasAnonKey,
    urlHost,
    issues,
    url,
    anonKey,
  };
}
