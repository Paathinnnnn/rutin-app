import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { supabase } from '../../lib/supabase/client';
import { useAuth } from '../auth/AuthContext';
import { usePreferences } from '../preferences/PreferencesContext';
import {
  isValidAvatarAccent,
  isValidAvatarUrl,
  isValidBannerTheme,
  loadLocalProfile,
  parseProfile,
  sanitizeUsername,
  sanitizeWebsiteUrl,
  saveLocalProfile,
} from './storage';
import type { AvatarAccentId, BannerThemeId, ProfileData } from './types';

interface ProfileContextValue {
  profile: ProfileData;
  saving: boolean;
  saveError: string | null;
  saveProfile: (
    patch: Partial<
      Pick<
        ProfileData,
        'displayName' | 'username' | 'bio' | 'roleTitle' | 'location' | 'website' | 'bannerTheme' | 'avatarAccent'
      >
    >
  ) => Promise<{ ok: boolean; error?: string }>;
  uploadAvatar: (blob: Blob, dataUrl: string) => Promise<{ ok: boolean; error?: string }>;
  removeAvatar: () => Promise<{ ok: boolean; error?: string }>;
  effectiveName: string;
}

interface RemoteProfileRow {
  name?: string | null;
  avatar_url?: string | null;
  username?: string | null;
  bio?: string | null;
  role_title?: string | null;
  location?: string | null;
  website?: string | null;
  banner_theme?: string | null;
  avatar_accent?: string | null;
  updated_at?: string | null;
}

const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { preferences, setDisplayName } = usePreferences();
  const activeClient = user && supabase ? supabase : null;

  const [profile, setProfile] = useState<ProfileData>(() => {
    const local = loadLocalProfile();
    if (!local.displayName && preferences.displayName) {
      return { ...local, displayName: preferences.displayName };
    }
    return local;
  });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Sync profile from Supabase `profiles` table when signed in
  useEffect(() => {
    if (!activeClient || !user) {
      const local = loadLocalProfile();
      setProfile((prev) =>
        local.displayName || local.avatarUrl || local.updatedAt
          ? local
          : { ...local, displayName: prev.displayName || preferences.displayName }
      );
      setSaveError(null);
      return;
    }

    let cancelled = false;
    void activeClient
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (cancelled) return;
        const metaName =
          typeof user.user_metadata?.name === 'string' ? user.user_metadata.name : '';
        const metaAvatar =
          typeof user.user_metadata?.avatar_url === 'string'
            ? user.user_metadata.avatar_url
            : '';

        if (error || !data) {
          const fallback = parseProfile({
            ...loadLocalProfile(),
            displayName: metaName || loadLocalProfile().displayName || preferences.displayName,
            avatarUrl: metaAvatar || loadLocalProfile().avatarUrl,
          });
          setProfile(fallback);
          return;
        }

        const row = data as RemoteProfileRow;
        const merged = parseProfile({
          displayName: row.name ?? metaName ?? '',
          username: row.username ?? '',
          bio: row.bio ?? '',
          roleTitle: row.role_title ?? '',
          location: row.location ?? '',
          website: row.website ?? '',
          avatarUrl:
            row.avatar_url && isValidAvatarUrl(row.avatar_url)
              ? row.avatar_url
              : metaAvatar && isValidAvatarUrl(metaAvatar)
                ? metaAvatar
                : '',
          bannerTheme: isValidBannerTheme(row.banner_theme) ? row.banner_theme : 'royal',
          avatarAccent: isValidAvatarAccent(row.avatar_accent) ? row.avatar_accent : 'blue',
          updatedAt: row.updated_at ?? null,
        });
        setProfile(merged);
        saveLocalProfile(merged);
        if (merged.displayName && merged.displayName !== preferences.displayName) {
          setDisplayName(merged.displayName);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeClient, user]); // eslint-disable-line react-hooks/exhaustive-deps

  const persistRemote = useCallback(
    async (next: ProfileData): Promise<{ ok: boolean; error?: string }> => {
      if (!activeClient || !user) return { ok: true };

      // Keep Supabase Auth metadata aligned for fast header hydration across reloads
      const authUpdate = await activeClient.auth.updateUser({
        data: {
          name: next.displayName,
          avatar_url: next.avatarUrl.startsWith('http') ? next.avatarUrl : '',
        },
      });
      if (authUpdate.error) {
        return { ok: false, error: authUpdate.error.message };
      }

      // Attempt full profile upsert (extended columns first, fallback to base columns if DB hasn't run latest schema)
      const fullPayload = {
        id: user.id,
        email: user.email ?? '',
        name: next.displayName,
        avatar_url: next.avatarUrl || null,
        username: next.username,
        bio: next.bio,
        role_title: next.roleTitle,
        location: next.location,
        website: next.website,
        banner_theme: next.bannerTheme,
        avatar_accent: next.avatarAccent,
      };

      const { error } = await activeClient
        .from('profiles')
        .upsert(fullPayload, { onConflict: 'id' });

      if (error) {
        const baseRes = await activeClient.from('profiles').upsert(
          {
            id: user.id,
            email: user.email ?? '',
            name: next.displayName,
            avatar_url: next.avatarUrl || null,
          },
          { onConflict: 'id' }
        );
        if (baseRes.error) {
          return { ok: false, error: baseRes.error.message };
        }
      }

      return { ok: true };
    },
    [activeClient, user]
  );

  const saveProfile = useCallback(
    async (
      patch: Partial<
        Pick<
          ProfileData,
          | 'displayName'
          | 'username'
          | 'bio'
          | 'roleTitle'
          | 'location'
          | 'website'
          | 'bannerTheme'
          | 'avatarAccent'
        >
      >
    ): Promise<{ ok: boolean; error?: string }> => {
      const next: ProfileData = {
        ...profile,
        displayName:
          patch.displayName !== undefined ? patch.displayName.trim().slice(0, 80) : profile.displayName,
        username:
          patch.username !== undefined ? sanitizeUsername(patch.username) : profile.username,
        bio: patch.bio !== undefined ? patch.bio.trim().slice(0, 280) : profile.bio,
        roleTitle:
          patch.roleTitle !== undefined ? patch.roleTitle.trim().slice(0, 60) : profile.roleTitle,
        location:
          patch.location !== undefined ? patch.location.trim().slice(0, 80) : profile.location,
        website:
          patch.website !== undefined ? sanitizeWebsiteUrl(patch.website) : profile.website,
        bannerTheme: (patch.bannerTheme ?? profile.bannerTheme) as BannerThemeId,
        avatarAccent: (patch.avatarAccent ?? profile.avatarAccent) as AvatarAccentId,
        updatedAt: new Date().toISOString(),
      };

      setSaving(true);
      setSaveError(null);
      setProfile(next);
      saveLocalProfile(next);
      if (next.displayName !== preferences.displayName) {
        setDisplayName(next.displayName);
      }

      const res = await persistRemote(next);
      setSaving(false);
      if (!res.ok) {
        setSaveError(res.error ?? 'Failed to save profile.');
      }
      return res;
    },
    [profile, preferences.displayName, setDisplayName, persistRemote]
  );

  const uploadAvatar = useCallback(
    async (blob: Blob, dataUrl: string): Promise<{ ok: boolean; error?: string }> => {
      if (!isValidAvatarUrl(dataUrl)) {
        return { ok: false, error: 'Invalid image format.' };
      }

      setSaving(true);
      setSaveError(null);
      let finalUrl = dataUrl;

      if (activeClient && user) {
        const path = `${user.id}/avatar.jpg`;
        const uploadRes = await activeClient.storage
          .from('avatars')
          .upload(path, blob, { contentType: 'image/jpeg', upsert: true });

        if (!uploadRes.error) {
          const { data } = activeClient.storage.from('avatars').getPublicUrl(path);
          if (data?.publicUrl) {
            finalUrl = `${data.publicUrl}?t=${Date.now()}`;
          }
        }
        // If bucket hasn't been created yet, gracefully fall back to compressed data URL in `profiles.avatar_url`
      }

      const next: ProfileData = {
        ...profile,
        avatarUrl: finalUrl,
        updatedAt: new Date().toISOString(),
      };
      setProfile(next);
      saveLocalProfile(next);

      const res = await persistRemote(next);
      setSaving(false);
      if (!res.ok) {
        setSaveError(res.error ?? 'Failed to save avatar.');
      }
      return res;
    },
    [activeClient, user, profile, persistRemote]
  );

  const removeAvatar = useCallback(async (): Promise<{ ok: boolean; error?: string }> => {
    setSaving(true);
    setSaveError(null);

    if (activeClient && user) {
      await activeClient.storage.from('avatars').remove([`${user.id}/avatar.jpg`]).catch(() => {});
    }

    const next: ProfileData = {
      ...profile,
      avatarUrl: '',
      updatedAt: new Date().toISOString(),
    };
    setProfile(next);
    saveLocalProfile(next);

    const res = await persistRemote(next);
    setSaving(false);
    if (!res.ok) {
      setSaveError(res.error ?? 'Failed to remove avatar.');
    }
    return res;
  }, [activeClient, user, profile, persistRemote]);

  const effectiveName = useMemo(() => {
    const metaName =
      typeof user?.user_metadata?.name === 'string' ? user.user_metadata.name.trim() : '';
    return (
      profile.displayName.trim() ||
      preferences.displayName.trim() ||
      metaName ||
      (user?.email ? user.email.split('@')[0] : '')
    );
  }, [profile.displayName, preferences.displayName, user]);

  const value = useMemo<ProfileContextValue>(
    () => ({
      profile,
      saving,
      saveError,
      saveProfile,
      uploadAvatar,
      removeAvatar,
      effectiveName,
    }),
    [profile, saving, saveError, saveProfile, uploadAvatar, removeAvatar, effectiveName]
  );

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile(): ProfileContextValue {
  const ctx = useContext(ProfileContext);
  if (!ctx) {
    throw new Error('useProfile harus digunakan di dalam ProfileProvider.');
  }
  return ctx;
}
