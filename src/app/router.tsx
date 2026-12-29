import { createBrowserRouter } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { TasksPage } from '../features/tasks/TasksPage';
import { CalendarPage } from '../features/calendar/CalendarPage';
import { HabitsPage } from '../features/habits/HabitsPage';
import { NotesPage } from '../features/notes/NotesPage';
import { StatisticsPage } from '../features/statistics/StatisticsPage';
import { SettingsPage } from '../features/settings/SettingsPage';
import { ProfilePage } from '../features/profile/ProfilePage';
import { LoginPage } from '../features/auth/LoginPage';
import { RegisterPage } from '../features/auth/RegisterPage';
import { NotFoundPage } from '../features/NotFoundPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'aktivitas', element: <TasksPage /> },
      { path: 'kalender', element: <CalendarPage /> },
      { path: 'kebiasaan', element: <HabitsPage /> },
      { path: 'catatan', element: <NotesPage /> },
      { path: 'statistik', element: <StatisticsPage /> },
      { path: 'pengaturan', element: <SettingsPage /> },
      { path: 'profil', element: <ProfilePage /> },
    ],
  },
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  { path: '*', element: <NotFoundPage /> },
], {
  basename: import.meta.env.BASE_URL,
});
