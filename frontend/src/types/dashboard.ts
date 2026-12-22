export type AgentType = 'manager' | 'email' | 'invoice' | 'scheduler';

export interface SummaryMetric {
  id: string;
  label: string;
  value: string;
  change: string;
  trend: 'up' | 'down' | 'neutral';
  icon: 'mail' | 'receipt' | 'calendar' | 'bot';
  accent: 'blue' | 'amber' | 'emerald' | 'indigo';
  href?: string;
}

export interface WeeklyActivityPoint {
  day: string;
  emails: number;
  invoices: number;
  meetings: number;
}

/* ---------------- AI Assistant ---------------- */

export type ChatRole = 'user' | 'system_notice';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  timestamp: string;
  isError?: boolean;
}

/* ---------------- Email Management ---------------- */

export type EmailCategory = 'Urgent' | 'Normal' | 'Promotional';
export type EmailPriority = 'High' | 'Medium' | 'Low';

export interface EmailRecord {
  id: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  preview: string;
  body: string;
  receivedAt: string;
  category: EmailCategory;
  priority: EmailPriority;
  unread: boolean;
  starred: boolean;
}

export interface EmailDraft {
  emailId: string;
  to: string;
  subject: string;
  body: string;
  savedAt: string;
}

/* ---------------- Invoice Management ---------------- */

export type InvoiceStatus = 'Paid' | 'Pending' | 'Overdue';

export interface InvoiceRecord {
  id: string;
  invoiceNumber: string;
  customerName: string;
  customerEmail: string;
  issueDate: string;
  dueDate: string;
  amount: number;
  status: InvoiceStatus;
  description: string;
}

/* ---------------- Scheduler ---------------- */

export type MeetingStatus = 'Upcoming' | 'Completed' | 'Cancelled';

export interface MeetingRecord {
  id: string;
  title: string;
  customerName: string;
  /** ISO date string: YYYY-MM-DD */
  date: string;
  /** 24-hour HH:mm string */
  time: string;
  durationMinutes: number;
  platform: 'Google Meet' | 'Zoom' | 'Phone Call' | 'In Person';
  status: MeetingStatus;
  notes?: string;
}

/* ---------------- Activity History ---------------- */

export type ActivityAgentName =
  | 'Manager Agent'
  | 'Email Agent'
  | 'Invoice Agent'
  | 'Scheduler Agent';

export type ActivityStatus = 'Completed' | 'Pending' | 'Failed';

export interface ActivityRecord {
  id: string;
  title: string;
  description: string;
  agent: ActivityAgentName;
  agentKey: AgentType;
  timestamp: string;
  dateGroup: string;
  status: ActivityStatus;
}

/* ---------------- Settings ---------------- */

export interface WorkspaceSettings {
  businessName: string;
  businessEmail: string;
  businessCategory: string;
  phone: string;
  website: string;
  address: string;
}

export interface UserProfileSettings {
  fullName: string;
  email: string;
  role: string;
}

export interface NotificationPreferences {
  emailNotifications: boolean;
  paymentReminders: boolean;
  meetingNotifications: boolean;
  agentActivityNotifications: boolean;
}

/* Legacy Phase 1 type aliases preserved for compatibility */
export type AgentActivityItem = ActivityRecord;
export type MeetingItem = MeetingRecord;
export type PendingInvoiceItem = InvoiceRecord;
export type ImportantEmailItem = EmailRecord;
