export type BannerThemeId = 'royal' | 'ocean' | 'indigo' | 'emerald' | 'sunset' | 'slate';
export type AvatarAccentId = 'blue' | 'violet' | 'emerald' | 'amber' | 'rose' | 'slate';

export interface ProfileData {
  displayName: string;
  username: string;
  bio: string;
  roleTitle: string;
  location: string;
  website: string;
  avatarUrl: string;
  bannerTheme: BannerThemeId;
  avatarAccent: AvatarAccentId;
  updatedAt: string | null;
}

export const PROFILE_STORAGE_KEY = 'rutin.profile.v1';

export const DEFAULT_PROFILE: ProfileData = {
  displayName: '',
  username: '',
  bio: '',
  roleTitle: '',
  location: '',
  website: '',
  avatarUrl: '',
  bannerTheme: 'royal',
  avatarAccent: 'blue',
  updatedAt: null,
};

export const BANNER_THEMES: ReadonlyArray<{
  id: BannerThemeId;
  label: string;
  className: string;
  swatch: string;
}> = [
  {
    id: 'royal',
    label: 'Royal Blue',
    className: 'from-[#1E40AF] via-[#2563EB] to-[#0EA5E9]',
    swatch: 'linear-gradient(135deg, #1E40AF, #0EA5E9)',
  },
  {
    id: 'ocean',
    label: 'Ocean Teal',
    className: 'from-[#0F766E] via-[#0D9488] to-[#06B6D4]',
    swatch: 'linear-gradient(135deg, #0F766E, #06B6D4)',
  },
  {
    id: 'indigo',
    label: 'Deep Indigo',
    className: 'from-[#1E1B4B] via-[#3730A3] to-[#6366F1]',
    swatch: 'linear-gradient(135deg, #1E1B4B, #6366F1)',
  },
  {
    id: 'emerald',
    label: 'Forest Mint',
    className: 'from-[#065F46] via-[#059669] to-[#10B981]',
    swatch: 'linear-gradient(135deg, #065F46, #10B981)',
  },
  {
    id: 'sunset',
    label: 'Warm Sunset',
    className: 'from-[#9A3412] via-[#EA580C] to-[#F59E0B]',
    swatch: 'linear-gradient(135deg, #9A3412, #F59E0B)',
  },
  {
    id: 'slate',
    label: 'Minimal Slate',
    className: 'from-[#0F172A] via-[#1E293B] to-[#475569]',
    swatch: 'linear-gradient(135deg, #0F172A, #475569)',
  },
];

export const AVATAR_ACCENTS: ReadonlyArray<{
  id: AvatarAccentId;
  label: string;
  className: string;
  swatch: string;
}> = [
  {
    id: 'blue',
    label: 'Blue',
    className: 'from-[#2563EB] to-[#0EA5E9]',
    swatch: 'linear-gradient(135deg, #2563EB, #0EA5E9)',
  },
  {
    id: 'violet',
    label: 'Violet',
    className: 'from-[#6366F1] to-[#A855F7]',
    swatch: 'linear-gradient(135deg, #6366F1, #A855F7)',
  },
  {
    id: 'emerald',
    label: 'Emerald',
    className: 'from-[#059669] to-[#10B981]',
    swatch: 'linear-gradient(135deg, #059669, #10B981)',
  },
  {
    id: 'amber',
    label: 'Amber',
    className: 'from-[#D97706] to-[#F59E0B]',
    swatch: 'linear-gradient(135deg, #D97706, #F59E0B)',
  },
  {
    id: 'rose',
    label: 'Rose',
    className: 'from-[#E11D48] to-[#F97316]',
    swatch: 'linear-gradient(135deg, #E11D48, #F97316)',
  },
  {
    id: 'slate',
    label: 'Slate',
    className: 'from-[#334155] to-[#64748B]',
    swatch: 'linear-gradient(135deg, #334155, #64748B)',
  },
];

export const MAX_AVATAR_BYTES = 5 * 1024 * 1024;
export const ALLOWED_AVATAR_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
