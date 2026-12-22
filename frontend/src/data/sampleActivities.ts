import type { ActivityRecord } from '@/types/dashboard';

/**
 * SAMPLE DATA ONLY — Phase 2 Frontend Preview
 * Static activity records separated from UI components.
 * Real agent execution logs will be persisted in Firestore in later phases.
 */
export const SAMPLE_ACTIVITIES: ActivityRecord[] = [
  {
    id: 'act-1',
    title: 'Categorized incoming customer emails',
    description:
      'Grouped 8 sample inbox messages into Urgent, Normal, and Promotional buckets for morning triage.',
    agent: 'Email Agent',
    agentKey: 'email',
    timestamp: 'Today, 9:45 AM',
    dateGroup: 'Today',
    status: 'Completed',
  },
  {
    id: 'act-2',
    title: 'Flagged overdue invoice INV-2041',
    description:
      'Identified Harbor Studio invoice INV-2041 ($1,850) as overdue by 5 days and prepared a follow-up review item.',
    agent: 'Invoice Agent',
    agentKey: 'invoice',
    timestamp: 'Today, 9:10 AM',
    dateGroup: 'Today',
    status: 'Pending',
  },
  {
    id: 'act-3',
    title: 'Prepared meeting slot suggestions',
    description:
      'Drafted 3 open afternoon slots for the Northwind Co. proposal walkthrough based on sample calendar availability.',
    agent: 'Scheduler Agent',
    agentKey: 'scheduler',
    timestamp: 'Today, 8:30 AM',
    dateGroup: 'Today',
    status: 'Completed',
  },
  {
    id: 'act-4',
    title: 'Compiled morning operations briefing',
    description:
      'Coordinated email, invoice, and calendar summaries into a unified daily overview for the workspace owner.',
    agent: 'Manager Agent',
    agentKey: 'manager',
    timestamp: 'Today, 8:00 AM',
    dateGroup: 'Today',
    status: 'Completed',
  },
  {
    id: 'act-5',
    title: 'Attempted calendar sync check',
    description:
      'External Google Calendar OAuth token is not connected in Phase 2, so automated availability polling could not run.',
    agent: 'Scheduler Agent',
    agentKey: 'scheduler',
    timestamp: 'Yesterday, 6:15 PM',
    dateGroup: 'Yesterday',
    status: 'Failed',
  },
  {
    id: 'act-6',
    title: 'Drafted payment reminder preview',
    description:
      'Generated reminder template for Oakridge Retail (INV-2044) pending manual user review before sending.',
    agent: 'Invoice Agent',
    agentKey: 'invoice',
    timestamp: 'Yesterday, 3:40 PM',
    dateGroup: 'Yesterday',
    status: 'Pending',
  },
  {
    id: 'act-7',
    title: 'Prioritized contract renewal inquiry',
    description:
      'Highlighted Lumen Labs quarterly billing request for follow-up alongside upcoming Q1 scheduling.',
    agent: 'Email Agent',
    agentKey: 'email',
    timestamp: '2 days ago',
    dateGroup: 'Earlier this week',
    status: 'Completed',
  },
];
