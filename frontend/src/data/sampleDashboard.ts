import type { WeeklyActivityPoint } from '@/types/dashboard';

/**
 * SAMPLE DATA ONLY — Phase 2 Frontend Preview
 * Static weekly activity series for the Overview chart.
 */
export const SAMPLE_WEEKLY_ACTIVITY: WeeklyActivityPoint[] = [
  { day: 'Mon', emails: 22, invoices: 3, meetings: 2 },
  { day: 'Tue', emails: 28, invoices: 5, meetings: 3 },
  { day: 'Wed', emails: 19, invoices: 2, meetings: 1 },
  { day: 'Thu', emails: 34, invoices: 4, meetings: 4 },
  { day: 'Fri', emails: 25, invoices: 3, meetings: 2 },
  { day: 'Sat', emails: 11, invoices: 1, meetings: 0 },
  { day: 'Sun', emails: 9, invoices: 0, meetings: 0 },
];

export const ASSISTANT_SUGGESTED_PROMPTS: string[] = [
  'Summarize urgent customer emails',
  'List overdue invoices',
  "Check tomorrow's meeting availability",
  'Prepare my daily business report',
];
