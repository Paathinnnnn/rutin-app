import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { usePreferences } from './preferences/PreferencesContext';

export function NotFoundPage() {
  const { t } = usePreferences();

  return (
    <div className="min-h-screen bg-rutin-bg flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <Card>
          <EmptyState
            icon={Compass}
            title={t.notFound.title}
            description={t.notFound.desc}
            action={
              <Link
                to="/"
                className="inline-flex min-h-10 items-center justify-center rounded-lg bg-rutin-primary px-4 py-2 text-sm font-medium text-rutin-on-primary hover:bg-rutin-primary-dark transition-colors"
              >
                {t.common.backToDashboard}
              </Link>
            }
          />
        </Card>
      </div>
    </div>
  );
}
