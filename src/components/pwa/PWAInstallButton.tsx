import { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { Button } from '../ui/Button';
import { usePWAInstall } from './usePWAInstall';
import { usePreferences } from '../../features/preferences/PreferencesContext';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export function PWAInstallButton({ compact = false }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const { t } = usePreferences();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <Button
        variant={compact ? 'outline' : 'secondary'}
        size="sm"
        onClick={() => void install()}
        className={compact ? '' : 'w-full'}
      >
        <Download className="h-4 w-4" aria-hidden="true" />
        <span>{t.pwa.installApp}</span>
      </Button>
    );
  }

  if (isIOS) {
    return (
      <>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowGuide(true)}
          className={compact ? '' : 'w-full'}
        >
          <Smartphone className="h-4 w-4" aria-hidden="true" />
          <span>{t.pwa.installIOS}</span>
        </Button>

        {showGuide ? (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowGuide(false);
            }}
          >
            <div className="w-full max-w-sm rounded-2xl border border-rutin-border bg-rutin-surface p-6 shadow-xl">
              <div className="flex items-start justify-between gap-4">
                <h3 id="ios-install-title" className="text-base font-semibold text-rutin-text">
                  {t.pwa.iosTitle}
                </h3>
                <Button
                  variant="icon"
                  aria-label={t.common.closeDialog}
                  onClick={() => setShowGuide(false)}
                  className="-mr-2 -mt-2 min-h-9 min-w-9 p-1.5"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
              <ol className="mt-3 space-y-2 text-sm text-rutin-muted list-decimal list-inside leading-relaxed">
                <li>
                  Safari: <strong className="text-rutin-text">Share</strong>
                </li>
                <li>
                  <strong className="text-rutin-text">Add to Home Screen</strong>
                </li>
                <li>
                  <strong className="text-rutin-text">Add</strong>
                </li>
              </ol>
              <Button variant="primary" className="mt-5 w-full" onClick={() => setShowGuide(false)}>
                {t.pwa.iosClose}
              </Button>
            </div>
          </div>
        ) : null}
      </>
    );
  }

  return null;
}
