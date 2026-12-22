import {
  Bot,
  Calendar,
  History,
  LayoutDashboard,
  Mail,
  Receipt,
  Settings,
  Sparkles,
  X,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { cn } from '@/utils/cn';
import type { HealthStatus } from '@/hooks/useBackendHealth';

export interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  end?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/assistant', label: 'AI Assistant', icon: Bot },
  { to: '/emails', label: 'Email Management', icon: Mail },
  { to: '/invoices', label: 'Invoice Management', icon: Receipt },
  { to: '/scheduler', label: 'Scheduler', icon: Calendar },
  { to: '/activity', label: 'Activity History', icon: History },
  { to: '/settings', label: 'Settings', icon: Settings },
];

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  backendStatus: HealthStatus;
}

export function Sidebar({ open, onClose, backendStatus }: SidebarProps) {
  return (
    <>
      {/* Mobile backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/30 backdrop-blur-[1px] lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200/80 bg-white transition-transform duration-200 ease-out lg:static lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Brand */}
        <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-semibold tracking-tight text-slate-900">Synapse</p>
              <p className="text-[11px] font-medium text-slate-400">AI Chief of Staff</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Primary">
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Workspace
          </p>
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  'group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={cn(
                      'h-4 w-4 shrink-0 transition-colors',
                      isActive ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-600'
                    )}
                  />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* System Status Footer */}
        <div className="border-t border-slate-100 p-4">
          <div className="rounded-lg border border-slate-200/70 bg-slate-50 px-3 py-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-slate-500">Backend API</span>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-700">
                <span
                  className={cn(
                    'h-2 w-2 rounded-full',
                    backendStatus === 'online' && 'bg-emerald-500',
                    backendStatus === 'offline' && 'bg-rose-400',
                    backendStatus === 'loading' && 'animate-pulse bg-amber-400'
                  )}
                />
                {backendStatus === 'online'
                  ? 'Connected'
                  : backendStatus === 'loading'
                    ? 'Checking'
                    : 'Offline'}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-slate-400">Phase 1 · Foundation</p>
          </div>
        </div>
      </aside>
    </>
  );
}
