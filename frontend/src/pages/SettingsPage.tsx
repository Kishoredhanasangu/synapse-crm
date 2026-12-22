import { useState, type FormEvent } from 'react';
import {
  Calendar,
  KeyRound,
  Mail,
  RefreshCw,
  Shield,
  User,
} from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardHeader } from '@/components/common/Card';
import { ErrorState } from '@/components/common/ErrorState';
import { FormField, TextInput } from '@/components/common/FormField';
import { LoadingState } from '@/components/common/LoadingState';
import { PageHeader } from '@/components/common/PageHeader';
import { useAuth } from '@/context/AuthContext';
import { useNotification } from '@/context/NotificationContext';
import { useWorkspace } from '@/context/WorkspaceContext';
import { useBackendHealth } from '@/hooks/useBackendHealth';
import { cn } from '@/utils/cn';

function PreferenceToggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-3.5 first:pt-0 last:pb-0">
      <div>
        <p className="text-sm font-medium text-slate-900">{label}</p>
        <p className="mt-0.5 text-xs text-slate-500">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1',
          checked ? 'bg-blue-600' : 'bg-slate-200'
        )}
      >
        <span
          className={cn(
            'inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform',
            checked ? 'translate-x-6' : 'translate-x-1'
          )}
        />
      </button>
    </div>
  );
}

export function SettingsPage() {
  const { status, message, checkHealth } = useBackendHealth();
  const { isConfigured, user } = useAuth();
  const {
    workspace,
    profile,
    preferences,
    updateWorkspace,
    updateProfile,
    updatePreferences,
  } = useWorkspace();
  const { notify } = useNotification();

  const [wsForm, setWsForm] = useState(workspace);
  const [wsError, setWsError] = useState<string | null>(null);

  const [profileForm, setProfileForm] = useState(profile);
  const [profileError, setProfileError] = useState<string | null>(null);

  const handleSaveWorkspace = (event: FormEvent) => {
    event.preventDefault();
    if (!wsForm.businessName.trim() || !wsForm.businessEmail.trim()) {
      setWsError('Business name and business email are required.');
      return;
    }
    setWsError(null);
    updateWorkspace({ ...wsForm });
    notify('Workspace profile saved', 'Changes stored locally in Phase 2 preview.', 'success');
  };

  const handleSaveProfile = (event: FormEvent) => {
    event.preventDefault();
    if (!profileForm.fullName.trim() || !profileForm.email.trim()) {
      setProfileError('User name and profile email are required.');
      return;
    }
    setProfileError(null);
    updateProfile({ ...profileForm });
    notify('User profile saved', 'Display profile updated locally.', 'success');
  };

  const initials = (profileForm.fullName || 'WO')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Manage workspace details, user profile, integration status, notifications, and backend health."
      />

      {/* A. Workspace Profile */}
      <Card>
        <CardHeader
          title="Workspace Profile"
          subtitle="Business identity used across invoices, emails, and reports (stored locally)"
        />
        <form onSubmit={handleSaveWorkspace} className="space-y-4 p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Business Name" htmlFor="ws-name" required>
              <TextInput
                id="ws-name"
                value={wsForm.businessName}
                onChange={(e) => setWsForm({ ...wsForm, businessName: e.target.value })}
              />
            </FormField>
            <FormField label="Business Email" htmlFor="ws-email" required>
              <TextInput
                id="ws-email"
                type="email"
                value={wsForm.businessEmail}
                onChange={(e) => setWsForm({ ...wsForm, businessEmail: e.target.value })}
              />
            </FormField>
            <FormField label="Business Category" htmlFor="ws-category">
              <TextInput
                id="ws-category"
                value={wsForm.businessCategory}
                onChange={(e) => setWsForm({ ...wsForm, businessCategory: e.target.value })}
              />
            </FormField>
            <FormField label="Contact Phone" htmlFor="ws-phone">
              <TextInput
                id="ws-phone"
                value={wsForm.phone}
                onChange={(e) => setWsForm({ ...wsForm, phone: e.target.value })}
              />
            </FormField>
            <FormField label="Website" htmlFor="ws-website">
              <TextInput
                id="ws-website"
                value={wsForm.website}
                onChange={(e) => setWsForm({ ...wsForm, website: e.target.value })}
              />
            </FormField>
            <FormField label="Address" htmlFor="ws-address">
              <TextInput
                id="ws-address"
                value={wsForm.address}
                onChange={(e) => setWsForm({ ...wsForm, address: e.target.value })}
              />
            </FormField>
          </div>
          {wsError && (
            <p className="text-xs text-rose-600" role="alert">
              {wsError}
            </p>
          )}
          <div className="flex justify-end">
            <Button type="submit" size="sm">
              Save Workspace Profile
            </Button>
          </div>
        </form>
      </Card>

      {/* B. User Profile */}
      <Card>
        <CardHeader
          title="User Profile"
          subtitle="Account owner profile placeholder (not connected to live Auth yet)"
        />
        <form onSubmit={handleSaveProfile} className="space-y-4 p-5">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-blue-50 text-base font-semibold text-blue-700 ring-1 ring-inset ring-blue-200">
              {initials}
            </div>
            <div>
              <p className="text-sm font-medium text-slate-900">Profile Avatar Placeholder</p>
              <p className="mt-0.5 text-xs text-slate-500">
                Image upload will be enabled after Firebase Storage and Auth are connected.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <FormField label="Full Name" htmlFor="profile-name" required>
              <TextInput
                id="profile-name"
                value={profileForm.fullName}
                onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
              />
            </FormField>
            <FormField label="Profile Email" htmlFor="profile-email" required>
              <TextInput
                id="profile-email"
                type="email"
                value={profileForm.email}
                onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
              />
            </FormField>
            <FormField label="Role" htmlFor="profile-role">
              <TextInput
                id="profile-role"
                value={profileForm.role}
                onChange={(e) => setProfileForm({ ...profileForm, role: e.target.value })}
              />
            </FormField>
          </div>
          {profileError && (
            <p className="text-xs text-rose-600" role="alert">
              {profileError}
            </p>
          )}
          <div className="flex justify-end">
            <Button type="submit" size="sm">
              Save User Profile
            </Button>
          </div>
        </form>
      </Card>

      {/* C. Integrations */}
      <Card>
        <CardHeader
          title="Integrations"
          subtitle="External OAuth and Firebase services (all integrations remain unconnected in Phase 2)"
        />
        <div className="divide-y divide-slate-100 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <Mail className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900">Gmail</p>
                <p className="text-xs text-slate-500">
                  Required for Email Agent inbox sync and reply sending.
                </p>
              </div>
            </div>
            <Badge variant="neutral">Not Connected</Badge>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <Calendar className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900">Google Calendar</p>
                <p className="text-xs text-slate-500">
                  Required for Scheduler Agent availability checks and event sync.
                </p>
              </div>
            </div>
            <Badge variant="neutral">Not Connected</Badge>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                <KeyRound className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900">Firebase Authentication</p>
                <p className="text-xs text-slate-500">
                  Reads public config from <code className="font-mono">VITE_FIREBASE_*</code>{' '}
                  environment variables.
                </p>
              </div>
            </div>
            <Badge variant={isConfigured ? 'emerald' : 'amber'}>
              {isConfigured ? 'Configured' : 'Not Connected'}
            </Badge>
          </div>
        </div>
      </Card>

      {/* D. Notifications */}
      <Card>
        <CardHeader
          title="Notifications"
          subtitle="Choose which alerts Synapse should highlight once live services are connected"
        />
        <div className="divide-y divide-slate-100 p-5">
          <PreferenceToggle
            label="Email notifications"
            description="Alert when urgent or high-priority customer emails arrive."
            checked={preferences.emailNotifications}
            onChange={(val) => {
              updatePreferences({ ...preferences, emailNotifications: val });
              notify('Preference updated', 'Email notification setting saved locally.', 'info');
            }}
          />
          <PreferenceToggle
            label="Payment reminders"
            description="Notify before invoices approach due dates or become overdue."
            checked={preferences.paymentReminders}
            onChange={(val) => {
              updatePreferences({ ...preferences, paymentReminders: val });
              notify('Preference updated', 'Payment reminder setting saved locally.', 'info');
            }}
          />
          <PreferenceToggle
            label="Meeting notifications"
            description="Show reminders ahead of upcoming scheduled calls."
            checked={preferences.meetingNotifications}
            onChange={(val) => {
              updatePreferences({ ...preferences, meetingNotifications: val });
              notify('Preference updated', 'Meeting notification setting saved locally.', 'info');
            }}
          />
          <PreferenceToggle
            label="Agent activity notifications"
            description="Receive summaries when specialized AI agents complete or flag tasks."
            checked={preferences.agentActivityNotifications}
            onChange={(val) => {
              updatePreferences({ ...preferences, agentActivityNotifications: val });
              notify(
                'Preference updated',
                'Agent activity notification setting saved locally.',
                'info'
              );
            }}
          />
        </div>
      </Card>

      {/* E. Security + Backend Health */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Security & Session"
            subtitle="Account protection and active session status"
          />
          <div className="space-y-3 p-5">
            <div className="flex items-start gap-3 rounded-lg border border-slate-200/80 bg-slate-50/70 px-4 py-3">
              <Shield className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
              <div>
                <p className="text-sm font-medium text-slate-900">Authentication Status</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {user
                    ? `Signed in as ${user.email}`
                    : 'No active Firebase Authentication session. Sign-in will be enabled once Firebase credentials are configured.'}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-lg border border-slate-200/80 bg-slate-50/70 px-4 py-3">
              <User className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
              <div>
                <p className="text-sm font-medium text-slate-900">Session Information</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Local preview session only. No authentication tokens or API secrets are stored in
                  the browser.
                </p>
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Backend Connectivity"
            subtitle="Live health check against GET /api/health"
            action={
              <Button variant="secondary" size="sm" onClick={() => void checkHealth()}>
                <RefreshCw className="h-3.5 w-3.5" />
                Recheck
              </Button>
            }
          />
          <div className="p-5">
            {status === 'loading' && <LoadingState label="Checking backend health..." />}
            {status === 'online' && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50/60 px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-emerald-900">Backend API is reachable</p>
                  <p className="mt-0.5 text-xs text-emerald-700">{message}</p>
                </div>
                <Badge variant="emerald">Online</Badge>
              </div>
            )}
            {status === 'offline' && (
              <ErrorState
                title="Backend API unreachable"
                message={message}
                onRetry={() => void checkHealth()}
              />
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
