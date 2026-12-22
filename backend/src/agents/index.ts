import type { AgentDescriptor } from './types';

/**
 * Phase 1 agent registry placeholder.
 * Specialized agents (Manager, Email, Invoice, Scheduler) will be implemented in later phases
 * using Google Gemini API, LangChain, and LangGraph.
 */
export const REGISTERED_AGENTS: readonly AgentDescriptor[] = [
  {
    id: 'manager',
    name: 'Manager Agent',
    description: 'Central AI coordinator that interprets instructions and delegates tasks.',
    status: 'planned',
  },
  {
    id: 'email',
    name: 'Email Agent',
    description: 'Handles customer email categorization and reply drafting.',
    status: 'planned',
  },
  {
    id: 'invoice',
    name: 'Invoice Agent',
    description: 'Tracks invoices, pending payments, and overdue reminders.',
    status: 'planned',
  },
  {
    id: 'scheduler',
    name: 'Scheduler Agent',
    description: 'Manages meetings and calendar availability.',
    status: 'planned',
  },
] as const;
