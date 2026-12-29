import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from './useOnlineStatus';
import { usePreferences } from '../../features/preferences/PreferencesContext';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  const { t } = usePreferences();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg border border-rutin-warning bg-rutin-warning-soft px-3.5 py-2 text-xs font-medium text-rutin-warning-text shadow-md"
    >
      <WifiOff className="h-4 w-4 shrink-0 text-rutin-warning" aria-hidden="true" />
      <span>{t.pwa.offlineBanner}</span>
    </div>
  );
}
