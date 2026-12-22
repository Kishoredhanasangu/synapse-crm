import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { SAMPLE_ACTIVITIES } from '@/data/sampleActivities';
import { SAMPLE_EMAILS } from '@/data/sampleEmails';
import { SAMPLE_INVOICES } from '@/data/sampleInvoices';
import { SAMPLE_MEETINGS } from '@/data/sampleMeetings';
import type {
  ActivityRecord,
  EmailDraft,
  EmailRecord,
  InvoiceRecord,
  MeetingRecord,
  NotificationPreferences,
  UserProfileSettings,
  WorkspaceSettings,
} from '@/types/dashboard';

interface WorkspaceContextValue {
  emails: EmailRecord[];
  drafts: EmailDraft[];
  invoices: InvoiceRecord[];
  meetings: MeetingRecord[];
  activities: ActivityRecord[];
  workspace: WorkspaceSettings;
  profile: UserProfileSettings;
  preferences: NotificationPreferences;
  toggleEmailRead: (id: string) => void;
  markEmailRead: (id: string) => void;
  toggleEmailStar: (id: string) => void;
  saveEmailDraft: (draft: Omit<EmailDraft, 'savedAt'>) => void;
  addInvoice: (invoice: Omit<InvoiceRecord, 'id'>) => void;
  updateInvoice: (invoice: InvoiceRecord) => void;
  deleteInvoice: (id: string) => void;
  addMeeting: (meeting: Omit<MeetingRecord, 'id'>) => void;
  updateMeeting: (meeting: MeetingRecord) => void;
  cancelMeeting: (id: string) => void;
  updateWorkspace: (settings: WorkspaceSettings) => void;
  updateProfile: (profile: UserProfileSettings) => void;
  updatePreferences: (prefs: NotificationPreferences) => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

const INITIAL_WORKSPACE: WorkspaceSettings = {
  businessName: 'Synapse Studio (Sample)',
  businessEmail: 'hello@synapsestudio.example',
  businessCategory: 'Creative & Consulting Services',
  phone: '+1 (555) 014-8920',
  website: 'https://synapsestudio.example',
  address: '420 Market Street, Suite 500, San Francisco, CA',
};

const INITIAL_PROFILE: UserProfileSettings = {
  fullName: 'Workspace Owner',
  email: 'owner@synapsestudio.example',
  role: 'Founder',
};

const INITIAL_PREFERENCES: NotificationPreferences = {
  emailNotifications: true,
  paymentReminders: true,
  meetingNotifications: true,
  agentActivityNotifications: false,
};

/**
 * Local in-memory Phase 2 state store initialized exclusively from separated
 * sample data modules. All edits stay strictly in client memory for preview.
 */
export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [emails, setEmails] = useState<EmailRecord[]>(SAMPLE_EMAILS);
  const [drafts, setDrafts] = useState<EmailDraft[]>([]);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>(SAMPLE_INVOICES);
  const [meetings, setMeetings] = useState<MeetingRecord[]>(SAMPLE_MEETINGS);
  const [activities] = useState<ActivityRecord[]>(SAMPLE_ACTIVITIES);
  const [workspace, setWorkspace] = useState<WorkspaceSettings>(INITIAL_WORKSPACE);
  const [profile, setProfile] = useState<UserProfileSettings>(INITIAL_PROFILE);
  const [preferences, setPreferences] = useState<NotificationPreferences>(INITIAL_PREFERENCES);

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      emails,
      drafts,
      invoices,
      meetings,
      activities,
      workspace,
      profile,
      preferences,
      toggleEmailRead: (id) =>
        setEmails((prev) =>
          prev.map((item) => (item.id === id ? { ...item, unread: !item.unread } : item))
        ),
      markEmailRead: (id) =>
        setEmails((prev) =>
          prev.map((item) => (item.id === id ? { ...item, unread: false } : item))
        ),
      toggleEmailStar: (id) =>
        setEmails((prev) =>
          prev.map((item) => (item.id === id ? { ...item, starred: !item.starred } : item))
        ),
      saveEmailDraft: (draft) =>
        setDrafts((prev) => {
          const timestamp = new Intl.DateTimeFormat('en-US', {
            hour: 'numeric',
            minute: '2-digit',
          }).format(new Date());
          const nextDraft: EmailDraft = { ...draft, savedAt: timestamp };
          const filtered = prev.filter((item) => item.emailId !== draft.emailId);
          return [nextDraft, ...filtered];
        }),
      addInvoice: (invoice) =>
        setInvoices((prev) => [
          { ...invoice, id: `inv-${Date.now()}` },
          ...prev,
        ]),
      updateInvoice: (invoice) =>
        setInvoices((prev) => prev.map((item) => (item.id === invoice.id ? invoice : item))),
      deleteInvoice: (id) =>
        setInvoices((prev) => prev.filter((item) => item.id !== id)),
      addMeeting: (meeting) =>
        setMeetings((prev) => [{ ...meeting, id: `mtg-${Date.now()}` }, ...prev]),
      updateMeeting: (meeting) =>
        setMeetings((prev) => prev.map((item) => (item.id === meeting.id ? meeting : item))),
      cancelMeeting: (id) =>
        setMeetings((prev) =>
          prev.map((item) => (item.id === id ? { ...item, status: 'Cancelled' } : item))
        ),
      updateWorkspace: setWorkspace,
      updateProfile: setProfile,
      updatePreferences: setPreferences,
    }),
    [emails, drafts, invoices, meetings, activities, workspace, profile, preferences]
  );

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace(): WorkspaceContextValue {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error('useWorkspace must be used inside a WorkspaceProvider');
  }
  return ctx;
}
