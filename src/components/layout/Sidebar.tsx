import { NavLink } from 'react-router-dom';
import { ChevronRight, X } from 'lucide-react';
import { MAIN_NAV_ITEMS } from './navConfig';
import { cn } from '../../utils/cn';
import { UserAvatar } from '../ui/UserAvatar';
import { PWAInstallButton } from '../pwa/PWAInstallButton';
import { useAuth } from '../../features/auth/AuthContext';
import { usePreferences } from '../../features/preferences/PreferencesContext';
import { useProfile } from '../../features/profile/ProfileContext';
import { PROFILE_COPY } from '../../features/profile/copy';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface BrandMarkProps {
  size?: 'md' | 'lg';
}

export function BrandMark({ size = 'md' }: BrandMarkProps) {
  const iconClass = size === 'lg' ? 'h-11 w-11 rounded-xl shrink-0 shadow-sm' : 'h-8 w-8 rounded-lg shrink-0';
  const textClass =
    size === 'lg'
      ? 'text-2xl font-bold tracking-tight text-rutin-text whitespace-nowrap shrink-0'
      : 'text-lg font-bold tracking-tight text-rutin-text whitespace-nowrap shrink-0';

  return (
    <div className="flex items-center gap-3">
      <img
        src={`${import.meta.env.BASE_URL}icon.svg?v=2`}
        alt=""
        width={size === 'lg' ? 44 : 32}
        height={size === 'lg' ? 44 : 32}
        className={iconClass}
      />
      <span className={textClass}>RUTIN</span>
    </div>
  );
}

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const { preferences, t } = usePreferences();
  const { user } = useAuth();
  const { profile, effectiveName } = useProfile();
  const profileCopy = PROFILE_COPY[preferences.language];

  const navContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-rutin-border px-5 shrink-0">
        <NavLink to="/" onClick={onCloseMobile} className="rounded-md focus-visible:outline-2">
          <BrandMark />
        </NavLink>
        <button
          type="button"
          aria-label={t.common.closeMenu}
          onClick={onCloseMobile}
          className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-lg text-rutin-muted hover:bg-rutin-hover hover:text-rutin-text cursor-pointer"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-1">
          {MAIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  end={item.path === '/'}
                  onClick={onCloseMobile}
                  className={({ isActive }) =>
                    cn(
                      'flex min-h-11 lg:min-h-10 items-center gap-3 rounded-xl px-3.5 py-2 text-sm whitespace-nowrap transition-all duration-150',
                      isActive
                        ? 'bg-rutin-primary-soft text-rutin-primary font-semibold ring-1 ring-rutin-primary/15'
                        : 'font-medium text-rutin-muted hover:bg-rutin-hover hover:text-rutin-text'
                    )
                  }
                >
                  <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                  <span>{t.nav[item.labelKey]}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-rutin-border p-3 space-y-2.5 shrink-0">
        <NavLink
          to="/profil"
          onClick={onCloseMobile}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-2.5 rounded-xl border p-2.5 transition-all duration-150',
              isActive
                ? 'border-rutin-primary/35 bg-rutin-primary-soft'
                : 'border-rutin-border/80 bg-rutin-bg/70 hover:border-rutin-primary/35 hover:bg-rutin-hover'
            )
          }
        >
          <UserAvatar
            src={profile.avatarUrl}
            name={effectiveName || profileCopy.guestName}
            email={user?.email}
            accent={profile.avatarAccent}
            size="sm"
          />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-rutin-text truncate">
              {effectiveName || profileCopy.guestName}
            </p>
            <p className="text-[11px] text-rutin-muted truncate">
              {profile.username
                ? `@${profile.username}`
                : user?.email ?? profileCopy.localMode}
            </p>
          </div>
          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-rutin-muted" aria-hidden="true" />
        </NavLink>
        <PWAInstallButton />
        <p className="px-1 text-[11px] text-rutin-muted leading-relaxed">
          {t.common.sidebarFooter}
        </p>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-60 lg:flex-col border-r border-rutin-border/80 bg-rutin-surface">
        {navContent}
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            aria-hidden="true"
            className="fixed inset-0 bg-black/50"
            onClick={onCloseMobile}
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] border-r border-rutin-border bg-rutin-surface shadow-xl">
            {navContent}
          </aside>
        </div>
      ) : null}
    </>
  );
}
