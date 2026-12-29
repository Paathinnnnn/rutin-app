import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LogOut, Menu, Search } from 'lucide-react';
import { MAIN_NAV_ITEMS } from './navConfig';
import { UserAvatar } from '../ui/UserAvatar';
import { useAuth } from '../../features/auth/AuthContext';
import { usePreferences } from '../../features/preferences/PreferencesContext';
import { useProfile } from '../../features/profile/ProfileContext';
import { PROFILE_COPY } from '../../features/profile/copy';
import { LanguageMenu } from '../../features/preferences/LanguageMenu';
import { AccessibilityMenu } from '../../features/preferences/AccessibilityMenu';
import { CommandPalette } from '../../features/search/CommandPalette';
import { WORKSPACE_LABELS } from '../../features/workspace/labels';
import type { LanguageCode } from '../../features/preferences/types';

const SIGN_OUT_LABELS: Record<LanguageCode, string> = {
  id: 'Keluar',
  en: 'Sign out',
  ms: 'Log keluar',
  zh: '退出登录',
  ja: 'ログアウト',
  ko: '로그아웃',
  es: 'Cerrar sesión',
  fr: 'Se déconnecter',
};

interface TopBarProps {
  onOpenMobileMenu: () => void;
}

export function TopBar({ onOpenMobileMenu }: TopBarProps) {
  const { preferences, t } = usePreferences();
  const { user, signOut } = useAuth();
  const { profile, effectiveName } = useProfile();
  const profileCopy = PROFILE_COPY[preferences.language];
  const labels = WORKSPACE_LABELS[preferences.language];
  const location = useLocation();
  const [paletteOpen, setPaletteOpen] = useState(false);

  const currentTitle = useMemo(() => {
    if (location.pathname.startsWith('/profil')) {
      return profileCopy.title;
    }
    const item =
      MAIN_NAV_ITEMS.find((entry) =>
        entry.path === '/' ? location.pathname === '/' : location.pathname.startsWith(entry.path)
      ) ?? MAIN_NAV_ITEMS[0];
    return t.nav[item.labelKey];
  }, [location.pathname, profileCopy.title, t.nav]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-rutin-border/80 bg-rutin-surface/82 backdrop-blur-md px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            aria-label={t.common.openMenu}
            onClick={onOpenMobileMenu}
            className="inline-flex lg:hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl text-rutin-text hover:bg-rutin-hover cursor-pointer transition-colors"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <p className="text-sm font-semibold tracking-tight text-rutin-text truncate whitespace-nowrap">
            {currentTitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setPaletteOpen(true)}
          aria-label={labels.commandPlaceholder}
          className="hidden md:flex flex-1 max-w-sm items-center justify-between gap-2 rounded-xl border border-rutin-border/90 bg-rutin-bg/80 px-3.5 py-2 text-sm text-rutin-muted hover:border-rutin-primary/45 hover:bg-rutin-surface hover:text-rutin-text transition-all duration-150 cursor-pointer"
        >
          <span className="flex items-center gap-2 truncate">
            <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{t.common.searchPlaceholder}</span>
          </span>
          <kbd className="shrink-0 rounded border border-rutin-border bg-rutin-surface px-1.5 py-0.5 font-mono text-[10px] text-rutin-muted">
            Ctrl K
          </kbd>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            aria-label={labels.commandPlaceholder}
            onClick={() => setPaletteOpen(true)}
            className="inline-flex md:hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-rutin-border bg-rutin-surface text-rutin-muted hover:bg-rutin-hover hover:text-rutin-text cursor-pointer"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </button>
          <LanguageMenu />
          <AccessibilityMenu />
          <Link
            to="/profil"
            aria-label={profileCopy.title}
            title={effectiveName || profileCopy.title}
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-rutin-border bg-rutin-surface p-1 sm:pr-3 hover:border-rutin-primary/50 hover:bg-rutin-hover transition-colors whitespace-nowrap shrink-0"
          >
            <UserAvatar
              src={profile.avatarUrl}
              name={effectiveName || profileCopy.guestName}
              email={user?.email}
              accent={profile.avatarAccent}
              size="sm"
            />
            <span className="hidden sm:inline max-w-[120px] truncate text-xs font-semibold text-rutin-text">
              {effectiveName || profileCopy.navLabel}
            </span>
          </Link>
          {user ? (
            <button
              type="button"
              onClick={() => void signOut()}
              title={SIGN_OUT_LABELS[preferences.language]}
              aria-label={SIGN_OUT_LABELS[preferences.language]}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-rutin-border bg-rutin-surface text-rutin-muted hover:bg-rutin-danger-soft hover:text-rutin-danger hover:border-rutin-danger/40 transition-colors shrink-0 cursor-pointer"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <Link
              to="/login"
              className="hidden sm:inline-flex min-h-10 items-center justify-center rounded-lg bg-rutin-primary px-3.5 py-2 text-xs font-semibold text-rutin-on-primary hover:bg-rutin-primary-dark transition-colors whitespace-nowrap shrink-0"
              aria-label={t.common.signIn}
            >
              {t.common.signIn}
            </Link>
          )}
        </div>
      </header>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </>
  );
}
