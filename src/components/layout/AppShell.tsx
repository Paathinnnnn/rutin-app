import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AlertTriangle, X } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { OfflineIndicator } from '../pwa/OfflineIndicator';
import { usePreferences } from '../../features/preferences/PreferencesContext';
import { useWorkspace } from '../../features/workspace/WorkspaceContext';

export function AppShell() {
  const { t } = usePreferences();
  const { syncError, clearSyncError } = useWorkspace();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen rutin-canvas-bg text-rutin-text">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-rutin-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-rutin-on-primary"
      >
        {t.common.skipToContent}
      </a>

      <Sidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-h-screen flex-col lg:pl-60">
        <TopBar onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        <main
          id="main-content"
          className="flex-1 w-full max-w-[1280px] mx-auto px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
        >
          {syncError ? (
            <div
              role="alert"
              className="mb-5 flex items-start justify-between gap-3 rounded-xl border border-rutin-danger/40 bg-rutin-danger-soft px-4 py-3 text-sm text-rutin-danger"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                <p className="break-words">{syncError}</p>
              </div>
              <button
                type="button"
                onClick={clearSyncError}
                aria-label="Dismiss"
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md hover:bg-rutin-danger/10 cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : null}

          <div key={location.pathname} className="rutin-enter">
            <Outlet />
          </div>
        </main>
      </div>

      <OfflineIndicator />
    </div>
  );
}
