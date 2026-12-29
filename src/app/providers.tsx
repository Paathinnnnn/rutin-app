import type { ReactNode } from 'react';
import { ToastProvider } from '../components/ui/Toast';
import { AuthProvider } from '../features/auth/AuthContext';
import { PreferencesProvider } from '../features/preferences/PreferencesContext';
import { ProfileProvider } from '../features/profile/ProfileContext';
import { WorkspaceProvider } from '../features/workspace/WorkspaceContext';

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <PreferencesProvider>
      <ToastProvider>
        <AuthProvider>
          <ProfileProvider>
            <WorkspaceProvider>{children}</WorkspaceProvider>
          </ProfileProvider>
        </AuthProvider>
      </ToastProvider>
    </PreferencesProvider>
  );
}
