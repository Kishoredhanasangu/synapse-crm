import { SampleDataBanner } from '@/components/common/SampleDataBanner';
import { ActivityList } from '@/components/dashboard/ActivityList';
import { AssistantCommandBar } from '@/components/dashboard/AssistantCommandBar';
import { EmailList } from '@/components/dashboard/EmailList';
import { MeetingsList } from '@/components/dashboard/MeetingsList';
import { PendingPaymentsList } from '@/components/dashboard/PendingPaymentsList';
import { SummaryCard } from '@/components/dashboard/SummaryCard';
import { WeeklyActivityChart } from '@/components/dashboard/WeeklyActivityChart';
import { useWorkspace } from '@/context/WorkspaceContext';
import { SAMPLE_WEEKLY_ACTIVITY } from '@/data/sampleDashboard';
import type { SummaryMetric } from '@/types/dashboard';
import { formatCurrency } from '@/utils/format';

export function OverviewPage() {
  const { emails, invoices, meetings, activities } = useWorkspace();

  const unreadEmails = emails.filter((e) => e.unread).length;
  const openInvoices = invoices.filter((i) => i.status !== 'Paid');
  const overdueCount = invoices.filter((i) => i.status === 'Overdue').length;
  const openInvoiceTotal = openInvoices.reduce((sum, i) => sum + i.amount, 0);
  const upcomingMeetings = meetings.filter((m) => m.status === 'Upcoming');
  const importantEmails = emails
    .filter((e) => e.category === 'Urgent' || e.unread)
    .slice(0, 4);

  const summaryMetrics: SummaryMetric[] = [
    {
      id: 'emails',
      label: 'Total Emails',
      value: String(emails.length),
      change: `${unreadEmails} unread (sample)`,
      trend: 'neutral',
      icon: 'mail',
      accent: 'blue',
      href: '/emails',
    },
    {
      id: 'invoices',
      label: 'Pending Invoices',
      value: formatCurrency(openInvoiceTotal),
      change: `${openInvoices.length} open · ${overdueCount} overdue`,
      trend: 'down',
      icon: 'receipt',
      accent: 'amber',
      href: '/invoices',
    },
    {
      id: 'meetings',
      label: 'Upcoming Meetings',
      value: String(upcomingMeetings.length),
      change: 'Sample calendar schedule',
      trend: 'up',
      icon: 'calendar',
      accent: 'emerald',
      href: '/scheduler',
    },
    {
      id: 'agents',
      label: 'Active AI Agents',
      value: '0 / 4',
      change: 'Connects in Phase 3',
      trend: 'neutral',
      icon: 'bot',
      accent: 'indigo',
      href: '/assistant',
    },
  ];

  return (
    <div className="space-y-6">
      <SampleDataBanner />

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryMetrics.map((metric) => (
          <SummaryCard key={metric.id} metric={metric} />
        ))}
      </div>

      {/* AI Assistant Command Input */}
      <AssistantCommandBar />

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <WeeklyActivityChart data={SAMPLE_WEEKLY_ACTIVITY} />
          <EmailList items={importantEmails} />
        </div>
        <div className="space-y-6 lg:col-span-5">
          <ActivityList items={activities.slice(0, 4)} />
          <MeetingsList items={upcomingMeetings.slice(0, 3)} />
          <PendingPaymentsList items={openInvoices.slice(0, 4)} />
        </div>
      </div>
    </div>
  );
}
