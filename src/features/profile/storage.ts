import {
  ALLOWED_AVATAR_TYPES,
  AVATAR_ACCENTS,
  BANNER_THEMES,
  DEFAULT_PROFILE,
  MAX_AVATAR_BYTES,
  PROFILE_STORAGE_KEY,
  type AvatarAccentId,
  type BannerThemeId,
  type ProfileData,
} from './types';

const BANNER_SET = new Set<string>(BANNER_THEMES.map((t) => t.id));
const ACCENT_SET = new Set<string>(AVATAR_ACCENTS.map((a) => a.id));
const SAFE_DATA_IMAGE_REGEX = /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i;

export function isValidBannerTheme(value: unknown): value is BannerThemeId {
  return typeof value === 'string' && BANNER_SET.has(value);
}

export function isValidAvatarAccent(value: unknown): value is AvatarAccentId {
  return typeof value === 'string' && ACCENT_SET.has(value);
}

/**
 * Strictly validates avatar URLs: allows http/https URLs and safe raster base64
 * data URIs while explicitly rejecting `data:image/svg+xml` or `javascript:` URIs.
 */
export function isValidAvatarUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (SAFE_DATA_IMAGE_REGEX.test(trimmed)) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizeWebsiteUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return '';
  try {
    const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
    return parsed.toString();
  } catch {
    return '';
  }
}

export function sanitizeUsername(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/^@+/, '')
    .replace(/[^a-z0-9._-]/g, '')
    .slice(0, 32);
}

export function getInitials(name?: string | null, email?: string | null): string {
  const cleanName = (name ?? '').trim();
  if (cleanName) {
    const parts = cleanName.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return cleanName.slice(0, 2).toUpperCase();
  }
  const cleanEmail = (email ?? '').trim();
  if (cleanEmail) {
    const local = cleanEmail.split('@')[0] ?? '';
    return local.slice(0, 2).toUpperCase() || 'RT';
  }
  return 'RT';
}

export function validateAvatarFile(file: { type: string; size: number }): {
  ok: boolean;
  reason?: 'type' | 'size';
} {
  if (!ALLOWED_AVATAR_TYPES.includes(file.type.toLowerCase())) {
    return { ok: false, reason: 'type' };
  }
  if (file.size <= 0 || file.size > MAX_AVATAR_BYTES) {
    return { ok: false, reason: 'size' };
  }
  return { ok: true };
}

export function parseProfile(raw: unknown): ProfileData {
  if (!raw || typeof raw !== 'object') return DEFAULT_PROFILE;
  const obj = raw as Record<string, unknown>;

  const rawAvatar = typeof obj.avatarUrl === 'string' ? obj.avatarUrl.trim() : '';
  const rawWebsite = typeof obj.website === 'string' ? obj.website.trim() : '';

  return {
    displayName: typeof obj.displayName === 'string' ? obj.displayName.slice(0, 80) : '',
    username: typeof obj.username === 'string' ? sanitizeUsername(obj.username) : '',
    bio: typeof obj.bio === 'string' ? obj.bio.slice(0, 280) : '',
    roleTitle: typeof obj.roleTitle === 'string' ? obj.roleTitle.slice(0, 60) : '',
    location: typeof obj.location === 'string' ? obj.location.slice(0, 80) : '',
    website: rawWebsite ? sanitizeWebsiteUrl(rawWebsite) : '',
    avatarUrl: rawAvatar && isValidAvatarUrl(rawAvatar) ? rawAvatar : '',
    bannerTheme: isValidBannerTheme(obj.bannerTheme) ? obj.bannerTheme : DEFAULT_PROFILE.bannerTheme,
    avatarAccent: isValidAvatarAccent(obj.avatarAccent)
      ? obj.avatarAccent
      : DEFAULT_PROFILE.avatarAccent,
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : null,
  };
}

export function loadLocalProfile(): ProfileData {
  if (typeof window === 'undefined') return DEFAULT_PROFILE;
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return DEFAULT_PROFILE;
    return parseProfile(JSON.parse(raw));
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveLocalProfile(profile: ProfileData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
