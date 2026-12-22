import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import { NotificationProvider } from '@/context/NotificationContext';
import { WorkspaceProvider } from '@/context/WorkspaceContext';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { AssistantPage } from '@/pages/AssistantPage';
import { EmailsPage } from '@/pages/EmailsPage';
import { HistoryPage } from '@/pages/HistoryPage';
import { InvoicesPage } from '@/pages/InvoicesPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { OverviewPage } from '@/pages/OverviewPage';
import { SchedulerPage } from '@/pages/SchedulerPage';
import { SettingsPage } from '@/pages/SettingsPage';

export default function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <WorkspaceProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<DashboardLayout />}>
                <Route path="/" element={<OverviewPage />} />
                <Route path="/assistant" element={<AssistantPage />} />
                <Route path="/emails" element={<EmailsPage />} />
                <Route path="/invoices" element={<InvoicesPage />} />
                <Route path="/scheduler" element={<SchedulerPage />} />
                <Route path="/activity" element={<HistoryPage />} />
                <Route path="/history" element={<Navigate to="/activity" replace />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </WorkspaceProvider>
      </NotificationProvider>
    </AuthProvider>
  );
}
