import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Cloud,
  ExternalLink,
  Flame,
  Globe,
  HardDrive,
  KeyRound,
  Loader2,
  LogOut,
  MapPin,
  Settings,
  Sparkles,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader } from '../../components/ui/Card';
import { UserAvatar } from '../../components/ui/UserAvatar';
import { useToast } from '../../components/ui/Toast';
import { cn } from '../../utils/cn';
import { formatLocalizedDate, toISODateLocal } from '../../utils/date';
import { useAuth } from '../auth/AuthContext';
import { usePreferences } from '../preferences/PreferencesContext';
import { computeHabitStreak } from '../workspace/analytics';
import { computeRoutineScore } from '../workspace/scoring';
import { useWorkspace } from '../workspace/WorkspaceContext';
import { compressAvatarFile } from './avatarUtils';
import { PROFILE_COPY } from './copy';
import { useProfile } from './ProfileContext';
import { sanitizeUsername, sanitizeWebsiteUrl, validateAvatarFile } from './storage';
import {
  AVATAR_ACCENTS,
  BANNER_THEMES,
  type AvatarAccentId,
  type BannerThemeId,
} from './types';

export function ProfilePage() {
  const navigate = useNavigate();
  const { preferences } = usePreferences();
  const copy = PROFILE_COPY[preferences.language];
  const { user, signOut, updatePassword } = useAuth();
  const { profile, saving, saveProfile, uploadAvatar, removeAvatar, effectiveName } = useProfile();
  const { data } = useWorkspace();
  const { showToast } = useToast();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [processingPhoto, setProcessingPhoto] = useState(false);

  const [displayName, setDisplayName] = useState(profile.displayName || effectiveName);
  const [username, setUsername] = useState(profile.username);
  const [roleTitle, setRoleTitle] = useState(profile.roleTitle);
  const [bio, setBio] = useState(profile.bio);
  const [location, setLocation] = useState(profile.location);
  const [website, setWebsite] = useState(profile.website);
  const [bannerTheme, setBannerTheme] = useState<BannerThemeId>(profile.bannerTheme);
  const [avatarAccent, setAvatarAccent] = useState<AvatarAccentId>(profile.avatarAccent);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwSubmitting, setPwSubmitting] = useState(false);
  const [pwMessage, setPwMessage] = useState<{ tone: 'error' | 'success'; text: string } | null>(
    null
  );

  // Keep form aligned when remote Supabase profile finishes hydrating
  useEffect(() => {
    setDisplayName(profile.displayName);
    setUsername(profile.username);
    setRoleTitle(profile.roleTitle);
    setBio(profile.bio);
    setLocation(profile.location);
    setWebsite(profile.website);
    setBannerTheme(profile.bannerTheme);
    setAvatarAccent(profile.avatarAccent);
  }, [
    profile.displayName,
    profile.username,
    profile.roleTitle,
    profile.bio,
    profile.location,
    profile.website,
    profile.bannerTheme,
    profile.avatarAccent,
  ]);

  const activeBanner =
    BANNER_THEMES.find((theme) => theme.id === bannerTheme) ?? BANNER_THEMES[0];

  const todayIso = toISODateLocal(new Date());
  const stats = useMemo(() => {
    const tasksDone = data.tasks.filter((t) => t.status === 'Completed').length;
    const bestStreak = data.habits.reduce((max, habit) => {
      const s = computeHabitStreak(habit.id, data.habitLogs, todayIso);
      return Math.max(max, s.bestStreak);
    }, 0);
    const focusMinutes = data.focusSessions.reduce((sum, s) => sum + s.durationMinutes, 0);
    const score = computeRoutineScore(data, todayIso);
    return { tasksDone, bestStreak, focusMinutes, score: score.total };
  }, [data, todayIso]);

  const memberSinceText = useMemo(() => {
    if (!user?.created_at) return null;
    try {
      return formatLocalizedDate(new Date(user.created_at), preferences.language);
    } catch {
      return null;
    }
  }, [user?.created_at, preferences.language]);

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const validation = validateAvatarFile(file);
    if (!validation.ok) {
      showToast({
        tone: 'error',
        title: copy.changePhoto,
        description: validation.reason === 'size' ? copy.photoSizeError : copy.photoTypeError,
      });
      return;
    }

    setProcessingPhoto(true);
    try {
      const { blob, dataUrl } = await compressAvatarFile(file, 256);
      const res = await uploadAvatar(blob, dataUrl);
      if (res.ok) {
        showToast({ tone: 'success', title: copy.title, description: copy.photoSaved });
      } else {
        showToast({
          tone: 'error',
          title: copy.title,
          description: res.error ?? copy.photoErrorGeneric,
        });
      }
    } catch {
      showToast({ tone: 'error', title: copy.changePhoto, description: copy.photoErrorGeneric });
    } finally {
      setProcessingPhoto(false);
    }
  };

  const handleRemovePhoto = async () => {
    const res = await removeAvatar();
    if (res.ok) {
      showToast({ tone: 'info', title: copy.title, description: copy.photoRemoved });
    } else {
      showToast({ tone: 'error', title: copy.title, description: res.error ?? copy.photoErrorGeneric });
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const rawSite = website.trim();
    if (rawSite && !sanitizeWebsiteUrl(rawSite)) {
      showToast({ tone: 'error', title: copy.websiteLabel, description: copy.invalidWebsite });
      return;
    }

    const res = await saveProfile({
      displayName,
      username: sanitizeUsername(username),
      roleTitle,
      bio,
      location,
      website: rawSite ? sanitizeWebsiteUrl(rawSite) : '',
      bannerTheme,
      avatarAccent,
    });

    if (res.ok) {
      showToast({ tone: 'success', title: copy.title, description: copy.savedToast });
    } else {
      showToast({ tone: 'error', title: copy.title, description: res.error ?? copy.photoErrorGeneric });
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMessage(null);
    if (newPassword.length < 8) {
      setPwMessage({ tone: 'error', text: copy.passwordTooShort });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwMessage({ tone: 'error', text: copy.passwordMismatch });
      return;
    }
    setPwSubmitting(true);
    const res = await updatePassword(newPassword);
    setPwSubmitting(false);
    if (res.error) {
      setPwMessage({ tone: 'error', text: res.error });
      return;
    }
    setNewPassword('');
    setConfirmPassword('');
    setPwMessage({ tone: 'success', text: copy.passwordUpdated });
    showToast({ tone: 'success', title: copy.securityTitle, description: copy.passwordUpdated });
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  const heroDisplayName = displayName.trim() || effectiveName || copy.guestName;
  const heroUsername = sanitizeUsername(username);
  const safeHeroWebsite = website.trim() ? sanitizeWebsiteUrl(website.trim()) : '';

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-rutin-text">{copy.title}</h1>
          <p className="mt-1 text-sm text-rutin-muted">{copy.subtitle}</p>
        </div>
        <Link
          to="/pengaturan"
          className="inline-flex items-center gap-2 self-start rounded-lg border border-rutin-border bg-rutin-surface px-3.5 py-2 text-xs font-semibold text-rutin-text hover:bg-rutin-hover transition-colors whitespace-nowrap"
        >
          <Settings className="h-3.5 w-3.5 text-rutin-muted" aria-hidden="true" />
          <span>{copy.openSettingsBtn}</span>
        </Link>
      </div>

      {/* Modern Hero Banner + Overlapping Avatar Card */}
      <div className="overflow-hidden rounded-2xl border border-rutin-border/90 bg-rutin-surface shadow-[var(--rutin-shadow-card)]">
        <div
          className={cn(
            'relative h-36 sm:h-44 w-full bg-gradient-to-br transition-all duration-300',
            activeBanner.className
          )}
        >
          {/* Subtle topographic contour wave matching RUTIN identity */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.18]"
            viewBox="0 0 900 200"
            preserveAspectRatio="xMidYMid slice"
            fill="none"
          >
            <g stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round">
              <path d="M-30 160 C160 60, 320 180, 540 90 C700 24, 800 90, 940 20" />
              <path d="M-30 195 C180 95, 360 205, 570 120 C730 55, 830 125, 950 55" />
            </g>
          </svg>

          {/* Status indicator badge */}
          <div className="absolute top-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-black/25 px-3 py-1 text-xs font-medium text-white backdrop-blur-md">
            {user ? (
              <>
                <Cloud className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                <span>{copy.cloudSynced}</span>
              </>
            ) : (
              <>
                <HardDrive className="h-3.5 w-3.5 text-blue-200" aria-hidden="true" />
                <span>{copy.localMode}</span>
              </>
            )}
          </div>
        </div>

        <div className="px-5 sm:px-8 pb-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between -mt-12 sm:-mt-14 relative z-10">
            {/* Avatar + quick camera overlay */}
            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
              <div className="relative self-start">
                <UserAvatar
                  src={profile.avatarUrl}
                  name={heroDisplayName}
                  email={user?.email}
                  accent={avatarAccent}
                  size="xl"
                  className="ring-4 ring-rutin-surface shadow-lg"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={processingPhoto || saving}
                  aria-label={copy.changePhoto}
                  title={copy.changePhoto}
                  className="absolute bottom-1 right-1 flex h-9 w-9 items-center justify-center rounded-full border-2 border-rutin-surface bg-rutin-primary text-white shadow-md hover:bg-rutin-primary-dark transition-transform hover:scale-105 cursor-pointer disabled:opacity-60"
                >
                  {processingPhoto ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Camera className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => void handlePhotoSelect(e)}
                  className="sr-only"
                />
              </div>

              <div className="min-w-0 sm:pb-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-rutin-text truncate">
                    {heroDisplayName}
                  </h2>
                  {user ? (
                    <UserCheck className="h-5 w-5 text-rutin-primary shrink-0" aria-hidden="true" />
                  ) : null}
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-rutin-muted">
                  {heroUsername ? <span className="font-medium text-rutin-primary">@{heroUsername}</span> : null}
                  {roleTitle.trim() ? <span>{roleTitle.trim()}</span> : null}
                  {user?.email ? <span className="truncate">{user.email}</span> : null}
                </div>
              </div>
            </div>

            {/* Photo action buttons */}
            <div className="flex flex-wrap items-center gap-2 sm:pb-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={processingPhoto || saving}
              >
                <Camera className="h-4 w-4" aria-hidden="true" />
                <span>{processingPhoto ? copy.uploadingPhoto : copy.changePhoto}</span>
              </Button>
              {profile.avatarUrl ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void handleRemovePhoto()}
                  disabled={processingPhoto || saving}
                  className="text-rutin-danger border-rutin-danger/30 hover:bg-rutin-danger-soft hover:text-rutin-danger"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  <span>{copy.removePhoto}</span>
                </Button>
              ) : null}
            </div>
          </div>

          <p className="mt-2.5 text-[11px] text-rutin-muted">{copy.photoHint}</p>

          {/* Bio & metadata row */}
          {bio.trim() || location.trim() || safeHeroWebsite || memberSinceText ? (
            <div className="mt-4 pt-4 border-t border-rutin-border space-y-2.5">
              {bio.trim() ? (
                <p className="text-sm text-rutin-text leading-relaxed max-w-2xl">{bio.trim()}</p>
              ) : null}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-rutin-muted">
                {location.trim() ? (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{location.trim()}</span>
                  </span>
                ) : null}
                {safeHeroWebsite ? (
                  <a
                    href={safeHeroWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-rutin-primary hover:underline"
                  >
                    <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate max-w-[220px]">
                      {safeHeroWebsite.replace(/^https?:\/\//i, '').replace(/\/$/, '')}
                    </span>
                    <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </a>
                ) : null}
                {memberSinceText ? (
                  <span>
                    {copy.memberSince}: {memberSinceText}
                  </span>
                ) : null}
              </div>
            </div>
          ) : null}

          {/* Real Productivity Stats Strip (clean unboxed hairline grid) */}
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-y-4 gap-x-4 sm:gap-x-0 sm:gap-y-0 sm:divide-x divide-rutin-border/80 pt-5 border-t border-rutin-border/80">
            <div className="sm:pr-5">
              <div className="flex items-center gap-1.5 text-xs text-rutin-muted">
                <CheckCircle2 className="h-3.5 w-3.5 text-rutin-success" aria-hidden="true" />
                <span>{copy.statsTasksDone}</span>
              </div>
              <p className="mt-1.5 text-2xl font-bold tracking-tight text-rutin-text tabular-nums">{stats.tasksDone}</p>
            </div>
            <div className="sm:px-5">
              <div className="flex items-center gap-1.5 text-xs text-rutin-muted">
                <Flame className="h-3.5 w-3.5 text-rutin-warning" aria-hidden="true" />
                <span>{copy.statsBestStreak}</span>
              </div>
              <p className="mt-1.5 text-2xl font-bold tracking-tight text-rutin-text tabular-nums">
                {stats.bestStreak} <span className="text-xs font-medium text-rutin-muted">{copy.daysUnit}</span>
              </p>
            </div>
            <div className="sm:px-5">
              <div className="flex items-center gap-1.5 text-xs text-rutin-muted">
                <Clock className="h-3.5 w-3.5 text-rutin-primary" aria-hidden="true" />
                <span>{copy.statsFocusMinutes}</span>
              </div>
              <p className="mt-1.5 text-2xl font-bold tracking-tight text-rutin-text tabular-nums">
                {stats.focusMinutes} <span className="text-xs font-medium text-rutin-muted">{copy.minutesUnit}</span>
              </p>
            </div>
            <div className="sm:pl-5">
              <div className="flex items-center gap-1.5 text-xs text-rutin-muted">
                <Sparkles className="h-3.5 w-3.5 text-rutin-primary" aria-hidden="true" />
                <span>{copy.statsScore}</span>
              </div>
              <p className="mt-1.5 text-2xl font-bold tracking-tight text-rutin-text tabular-nums">
                {stats.score} <span className="text-xs font-medium text-rutin-muted">/100</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Edit Profile Form + Account/Security Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <Card className="lg:col-span-2">
          <CardHeader title={copy.editSectionTitle} description={copy.editSectionDesc} />
          <form onSubmit={(e) => void handleSaveProfile(e)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="profile-display-name"
                  className="block text-xs font-semibold text-rutin-text mb-1.5"
                >
                  {copy.displayNameLabel}
                </label>
                <input
                  id="profile-display-name"
                  type="text"
                  maxLength={80}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder={copy.displayNamePlaceholder}
                  className="w-full rounded-xl border border-rutin-border bg-rutin-bg px-3.5 py-2.5 text-sm text-rutin-text placeholder:text-rutin-muted focus:border-rutin-primary focus:bg-rutin-surface focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-username"
                  className="block text-xs font-semibold text-rutin-text mb-1.5"
                >
                  {copy.usernameLabel}
                </label>
                <div className="relative">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-rutin-muted"
                  >
                    @
                  </span>
                  <input
                    id="profile-username"
                    type="text"
                    maxLength={32}
                    value={username}
                    onChange={(e) => setUsername(sanitizeUsername(e.target.value))}
                    placeholder={copy.usernamePlaceholder}
                    className="w-full rounded-xl border border-rutin-border bg-rutin-bg py-2.5 pl-8 pr-3.5 text-sm text-rutin-text placeholder:text-rutin-muted focus:border-rutin-primary focus:bg-rutin-surface focus:outline-none transition-colors"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="profile-role"
                  className="block text-xs font-semibold text-rutin-text mb-1.5"
                >
                  {copy.roleLabel}
                </label>
                <input
                  id="profile-role"
                  type="text"
                  maxLength={60}
                  value={roleTitle}
                  onChange={(e) => setRoleTitle(e.target.value)}
                  placeholder={copy.rolePlaceholder}
                  className="w-full rounded-xl border border-rutin-border bg-rutin-bg px-3.5 py-2.5 text-sm text-rutin-text placeholder:text-rutin-muted focus:border-rutin-primary focus:bg-rutin-surface focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-location"
                  className="block text-xs font-semibold text-rutin-text mb-1.5"
                >
                  {copy.locationLabel}
                </label>
                <input
                  id="profile-location"
                  type="text"
                  maxLength={80}
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder={copy.locationPlaceholder}
                  className="w-full rounded-xl border border-rutin-border bg-rutin-bg px-3.5 py-2.5 text-sm text-rutin-text placeholder:text-rutin-muted focus:border-rutin-primary focus:bg-rutin-surface focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="profile-website"
                className="block text-xs font-semibold text-rutin-text mb-1.5"
              >
                {copy.websiteLabel}
              </label>
              <input
                id="profile-website"
                type="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder={copy.websitePlaceholder}
                className="w-full rounded-xl border border-rutin-border bg-rutin-bg px-3.5 py-2.5 text-sm text-rutin-text placeholder:text-rutin-muted focus:border-rutin-primary focus:bg-rutin-surface focus:outline-none transition-colors"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="profile-bio" className="text-xs font-semibold text-rutin-text">
                  {copy.bioLabel}
                </label>
                <span className="text-[11px] text-rutin-muted tabular-nums">{bio.length}/280</span>
              </div>
              <textarea
                id="profile-bio"
                rows={3}
                maxLength={280}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder={copy.bioPlaceholder}
                className="w-full resize-none rounded-xl border border-rutin-border bg-rutin-bg px-3.5 py-2.5 text-sm text-rutin-text placeholder:text-rutin-muted focus:border-rutin-primary focus:bg-rutin-surface focus:outline-none transition-colors leading-relaxed"
              />
            </div>

            {/* Banner Gradient Theme Picker */}
            <div className="pt-2 border-t border-rutin-border">
              <p className="text-xs font-semibold text-rutin-text mb-2.5">
                {copy.bannerThemeLabel}
              </p>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                {BANNER_THEMES.map((theme) => {
                  const selected = bannerTheme === theme.id;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => setBannerTheme(theme.id)}
                      aria-pressed={selected}
                      className={cn(
                        'group flex flex-col items-center gap-1.5 rounded-xl border p-1.5 transition-all cursor-pointer',
                        selected
                          ? 'border-rutin-primary bg-rutin-primary-soft'
                          : 'border-rutin-border hover:border-rutin-primary/50'
                      )}
                    >
                      <span
                        className="relative flex h-8 w-full items-center justify-center rounded-lg"
                        style={{ background: theme.swatch }}
                      >
                        {selected ? (
                          <Check className="h-4 w-4 text-white drop-shadow-sm" aria-hidden="true" />
                        ) : null}
                      </span>
                      <span className="text-[10px] font-medium text-rutin-text truncate w-full text-center">
                        {theme.label.split(' ')[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Initials Avatar Gradient Picker */}
            <div>
              <p className="text-xs font-semibold text-rutin-text mb-2.5">
                {copy.avatarAccentLabel}
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                {AVATAR_ACCENTS.map((accent) => {
                  const selected = avatarAccent === accent.id;
                  return (
                    <button
                      key={accent.id}
                      type="button"
                      onClick={() => setAvatarAccent(accent.id)}
                      aria-label={accent.label}
                      aria-pressed={selected}
                      className={cn(
                        'flex h-10 w-10 items-center justify-center rounded-full transition-transform cursor-pointer',
                        selected ? 'ring-2 ring-offset-2 ring-rutin-primary scale-105' : 'hover:scale-105'
                      )}
                      style={{ background: accent.swatch }}
                    >
                      {selected ? (
                        <Check className="h-4 w-4 text-white" aria-hidden="true" />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-3 flex justify-end border-t border-rutin-border">
              <Button type="submit" variant="primary" disabled={saving}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
                <span>{saving ? copy.saving : copy.saveChanges}</span>
              </Button>
            </div>
          </form>
        </Card>

        {/* Right Column: Account Security or Cloud Sign-In Prompt */}
        <div className="space-y-6">
          {user ? (
            <Card>
              <CardHeader title={copy.securityTitle} description={copy.securityDesc} />
              <div className="space-y-4">
                <div className="rounded-xl bg-rutin-bg px-3.5 py-2.5">
                  <p className="text-[11px] font-medium text-rutin-muted">{copy.emailLabel}</p>
                  <p className="mt-0.5 text-sm font-semibold text-rutin-text break-all">
                    {user.email}
                  </p>
                </div>

                <form onSubmit={(e) => void handlePasswordChange(e)} className="space-y-3">
                  <div>
                    <label
                      htmlFor="profile-new-password"
                      className="block text-xs font-semibold text-rutin-text mb-1"
                    >
                      {copy.newPasswordLabel}
                    </label>
                    <input
                      id="profile-new-password"
                      type="password"
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder={copy.passwordPlaceholder}
                      className="w-full rounded-xl border border-rutin-border bg-rutin-bg px-3.5 py-2 text-sm text-rutin-text placeholder:text-rutin-muted focus:border-rutin-primary focus:bg-rutin-surface focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="profile-confirm-password"
                      className="block text-xs font-semibold text-rutin-text mb-1"
                    >
                      {copy.confirmPasswordLabel}
                    </label>
                    <input
                      id="profile-confirm-password"
                      type="password"
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder={copy.passwordPlaceholder}
                      className="w-full rounded-xl border border-rutin-border bg-rutin-bg px-3.5 py-2 text-sm text-rutin-text placeholder:text-rutin-muted focus:border-rutin-primary focus:bg-rutin-surface focus:outline-none"
                    />
                  </div>

                  {pwMessage ? (
                    <p
                      role="alert"
                      className={cn(
                        'text-xs leading-relaxed',
                        pwMessage.tone === 'success' ? 'text-rutin-success' : 'text-rutin-danger'
                      )}
                    >
                      {pwMessage.text}
                    </p>
                  ) : null}

                  <Button
                    type="submit"
                    variant="outline"
                    className="w-full"
                    disabled={pwSubmitting || !newPassword}
                  >
                    {pwSubmitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <KeyRound className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>{copy.updatePasswordBtn}</span>
                  </Button>
                </form>

                <div className="pt-3 border-t border-rutin-border">
                  <Button
                    variant="outline"
                    className="w-full text-rutin-danger border-rutin-danger/30 hover:bg-rutin-danger-soft hover:text-rutin-danger"
                    onClick={() => void handleSignOut()}
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>{copy.signOutBtn}</span>
                  </Button>
                </div>
              </div>
            </Card>
          ) : (
            <Card>
              <CardHeader title={copy.connectTitle} description={copy.connectDesc} />
              <div className="flex flex-col gap-2.5">
                <Link
                  to="/login"
                  className="inline-flex min-h-[42px] w-full items-center justify-center rounded-xl bg-rutin-primary px-4 py-2 text-sm font-semibold text-rutin-on-primary hover:bg-rutin-primary-dark transition-colors"
                >
                  {copy.signInBtn}
                </Link>
                <Link
                  to="/register"
                  className="inline-flex min-h-[42px] w-full items-center justify-center rounded-xl border border-rutin-border bg-rutin-surface px-4 py-2 text-sm font-semibold text-rutin-text hover:bg-rutin-hover transition-colors"
                >
                  {copy.registerBtn}
                </Link>
              </div>
            </Card>
          )}

          <Card>
            <CardHeader title={copy.prefsLinkTitle} description={copy.prefsLinkDesc} />
            <Link
              to="/pengaturan"
              className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl border border-rutin-border bg-rutin-bg px-4 py-2 text-sm font-medium text-rutin-text hover:border-rutin-primary hover:text-rutin-primary transition-colors"
            >
              <Settings className="h-4 w-4" aria-hidden="true" />
              <span>{copy.openSettingsBtn}</span>
            </Link>
          </Card>
        </div>
      </div>
    </div>
  );
}
