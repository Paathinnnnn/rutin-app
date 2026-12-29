import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import loginAtmosphere from '../../assets/images/rutin_login_atmosphere_1798005936690.jpg';
import { LanguageMenu } from '../preferences/LanguageMenu';
import { AccessibilityMenu } from '../preferences/AccessibilityMenu';
import { usePreferences } from '../preferences/PreferencesContext';
import { AUTH_EXTRA_COPY } from './authCopy';

interface AuthSplitLayoutProps {
  welcomeHeading: string;
  welcomeDesc: string;
  welcomeTagline: string;
  children: ReactNode;
}

/**
 * Full-bleed editorial split authentication layout pairing twilight architectural
 * photography, soft topographic contour lines, and a calm high-contrast form canvas.
 */
export function AuthSplitLayout({
  welcomeHeading,
  welcomeDesc,
  welcomeTagline,
  children,
}: AuthSplitLayoutProps) {
  const { preferences } = usePreferences();
  const copy = AUTH_EXTRA_COPY[preferences.language];
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 bg-rutin-surface text-rutin-text">
      {/* Left Full-Bleed Atmospheric Editorial Panel */}
      <aside className="relative lg:sticky lg:top-0 lg:col-span-6 xl:col-span-7 lg:h-screen bg-[#081020] text-white overflow-hidden flex flex-col justify-between min-h-[260px] sm:min-h-[300px] px-7 py-7 sm:px-12 sm:py-10 lg:px-14 lg:py-12">
        {/* Bespoke blue-hour study photography with zero-broken-image CSS fallback */}
        {!imgFailed ? (
          <img
            src={loginAtmosphere}
            alt="Minimalist wooden study desk lit by a warm lamp at twilight"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[50%_40%] lg:object-top scale-[1.03]"
          />
        ) : (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#0B1730] via-[#10254D] to-[#081020]"
          />
        )}

        {/* Measured multi-stop scrim guaranteeing crisp text contrast and seamless bottom blend */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#081020] via-[#081020]/70 via-40% to-[#081020]/30"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#081020]/65 via-transparent to-[#081020]/25"
        />

        {/* Delicate topographic motif echoing the RUTIN visual language */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.12]"
          viewBox="0 0 800 900"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
        >
          <g stroke="#93C5FD" strokeWidth="1.5" strokeLinecap="round">
            <path d="M-80 120 C120 120, 220 20, 240 -80" />
            <path d="M-80 185 C165 185, 290 60, 320 -80" />
            <path d="M-80 760 C180 700, 360 610, 560 590 C680 578, 760 530, 860 460" />
            <path d="M-40 845 C220 770, 410 695, 620 675 C720 665, 790 620, 870 565" />
          </g>
        </svg>

        {/* Brand Lockup */}
        <div className="relative z-10 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            <img
              src={`${import.meta.env.BASE_URL}icon.svg?v=2`}
              alt=""
              width={38}
              height={38}
              className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl shadow-lg ring-1 ring-white/15 shrink-0"
            />
            <span className="text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0">
              RUTIN
            </span>
          </Link>
          <span className="hidden sm:inline text-xs font-medium text-white/70 tracking-wide whitespace-nowrap">
            {welcomeTagline}
          </span>
        </div>

        {/* Bottom Editorial Copy & Unboxed Feature Strip */}
        <div className="relative z-10 mt-12 lg:mt-0 max-w-xl">
          <h2
            className="text-3xl sm:text-4xl xl:text-[46px] font-bold tracking-tight text-white leading-[1.12]"
            style={{ textWrap: 'balance' }}
          >
            {welcomeHeading}
          </h2>
          <p className="mt-3.5 text-sm sm:text-base text-slate-200/90 leading-relaxed max-w-md">
            {welcomeDesc}
          </p>

          {/* Clean unboxed 3-column capability strip (zero pill clutter) */}
          <div className="hidden sm:grid grid-cols-3 gap-6 mt-8 pt-6 border-t border-white/15">
            <div>
              <p className="text-xs font-semibold text-white">{copy.pillarTasks}</p>
              <p className="mt-1 text-[12px] text-slate-300/80 leading-snug">
                {copy.pillarTasksDesc}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-white">{copy.pillarHabits}</p>
              <p className="mt-1 text-[12px] text-slate-300/80 leading-snug">
                {copy.pillarHabitsDesc}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-white">{copy.pillarNotes}</p>
              <p className="mt-1 text-[12px] text-slate-300/80 leading-snug">
                {copy.pillarNotesDesc}
              </p>
            </div>
          </div>

          <p className="hidden lg:block mt-8 text-xs text-slate-300/65">
            RUTIN · {copy.showcaseQuote}
          </p>
        </div>
      </aside>

      {/* Right High-Craft Form Canvas */}
      <div className="lg:col-span-6 xl:col-span-5 flex flex-col min-h-0 bg-rutin-surface">
        {/* Clean single-row utility header inside the right column */}
        <header className="flex items-center justify-between gap-4 px-6 py-4 sm:px-10 sm:py-5">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-rutin-muted hover:text-rutin-text transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.backHome}</span>
          </Link>
          <div className="flex items-center gap-2 shrink-0">
            <LanguageMenu />
            <AccessibilityMenu />
          </div>
        </header>

        {/* Centered balanced form container */}
        <main className="flex-1 flex flex-col justify-center px-6 pb-8 pt-2 sm:px-12 lg:px-14">
          <div className="mx-auto w-full max-w-[400px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
