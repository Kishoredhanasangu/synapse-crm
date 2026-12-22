import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from '@/components/layout/Sidebar';
import { Topbar } from '@/components/layout/Topbar';
import { useBackendHealth } from '@/hooks/useBackendHealth';

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Overview',
  '/assistant': 'AI Assistant',
  '/emails': 'Email Management',
  '/invoices': 'Invoice Management',
  '/scheduler': 'Scheduler',
  '/activity': 'Activity History',
  '/settings': 'Settings',
};

export function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();
  const { status: backendStatus } = useBackendHealth();

  const pageTitle = ROUTE_TITLES[pathname] ?? 'Synapse';

  return (
    <div className="flex h-full min-h-screen bg-slate-50">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        backendStatus={backendStatus}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar title={pageTitle} onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
