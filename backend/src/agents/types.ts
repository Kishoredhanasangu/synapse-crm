export type AgentId = 'manager' | 'email' | 'invoice' | 'scheduler';

export type AgentStatus = 'idle' | 'planned' | 'running' | 'error';

export interface AgentDescriptor {
  id: AgentId;
  name: string;
  description: string;
  status: AgentStatus;
}
