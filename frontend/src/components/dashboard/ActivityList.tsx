import { Bot, Calendar, Mail, Receipt } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/common/Badge';
import { Card, CardHeader } from '@/components/common/Card';
import { EmptyState } from '@/components/common/EmptyState';
import type { ActivityRecord, AgentType } from '@/types/dashboard';

const AGENT_META: Record<AgentType, { icon: typeof Bot; color: string }> = {
  manager: { icon: Bot, color: 'bg-indigo-50 text-indigo-600' },
  email: { icon: Mail, color: 'bg-blue-50 text-blue-600' },
  invoice: { icon: Receipt, color: 'bg-amber-50 text-amber-600' },
  scheduler: { icon: Calendar, color: 'bg-emerald-50 text-emerald-600' },
};

const STATUS_BADGE = {
  Completed: { label: 'Completed', variant: 'emerald' as const },
  Pending: { label: 'Pending', variant: 'amber' as const },
  Failed: { label: 'Failed', variant: 'rose' as const },
};

interface ActivityListProps {
  items: ActivityRecord[];
}

export function ActivityList({ items }: ActivityListProps) {
  return (
    <Card>
      <CardHeader
        title="Recent Agent Activities"
        subtitle="Sample preview log across all agents"
        action={
          <Link to="/activity" className="text-xs font-medium text-blue-600 hover:text-blue-700">
            View all
          </Link>
        }
      />
      <div className="divide-y divide-slate-100">
        {items.length === 0 ? (
          <div className="p-5">
            <EmptyState
              title="No agent activity yet"
              description="Activity logs will appear here once AI agents are connected."
            />
          </div>
        ) : (
          items.map((item) => {
            const meta = AGENT_META[item.agentKey];
            const Icon = meta.icon;
            const status = STATUS_BADGE[item.status];

            return (
              <div
                key={item.id}
                className="flex items-start gap-3.5 px-5 py-3.5 transition-colors hover:bg-slate-50/70"
              >
                <div
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${meta.color}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-900">{item.agent}</p>
                    <Badge variant={status.variant}>{status.label}</Badge>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.title}</p>
                  <p className="mt-1 text-[11px] text-slate-400">{item.timestamp}</p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </Card>
  );
}
