import { useMemo, useState } from 'react';
import { Bot, Calendar, History, Info, Mail, Receipt } from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Card } from '@/components/common/Card';
import { EmptyState } from '@/components/common/EmptyState';
import { FilterSelect } from '@/components/common/FilterSelect';
import { PageHeader } from '@/components/common/PageHeader';
import { SearchInput } from '@/components/common/SearchInput';
import { useWorkspace } from '@/context/WorkspaceContext';
import type { ActivityRecord, ActivityStatus, AgentType } from '@/types/dashboard';

const AGENT_META: Record<AgentType, { icon: typeof Bot; color: string }> = {
  manager: { icon: Bot, color: 'bg-indigo-50 text-indigo-600 ring-indigo-100' },
  email: { icon: Mail, color: 'bg-blue-50 text-blue-600 ring-blue-100' },
  invoice: { icon: Receipt, color: 'bg-amber-50 text-amber-600 ring-amber-100' },
  scheduler: { icon: Calendar, color: 'bg-emerald-50 text-emerald-600 ring-emerald-100' },
};

const STATUS_BADGE: Record<ActivityStatus, 'emerald' | 'amber' | 'rose'> = {
  Completed: 'emerald',
  Pending: 'amber',
  Failed: 'rose',
};

export function HistoryPage() {
  const { activities } = useWorkspace();

  const [search, setSearch] = useState('');
  const [agentFilter, setAgentFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return activities.filter((item) => {
      const matchesAgent = agentFilter === 'All' || item.agent === agentFilter;
      const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
      const matchesQuery =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.agent.toLowerCase().includes(query);
      return matchesAgent && matchesStatus && matchesQuery;
    });
  }, [activities, search, agentFilter, statusFilter]);

  const grouped = useMemo(() => {
    const groups: Array<{ label: string; items: ActivityRecord[] }> = [];
    for (const item of filtered) {
      const existing = groups.find((g) => g.label === item.dateGroup);
      if (existing) {
        existing.items.push(item);
      } else {
        groups.push({ label: item.dateGroup, items: [item] });
      }
    }
    return groups;
  }, [filtered]);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Activity History"
        badge="Sample records"
        description="Chronological timeline of actions across the Manager, Email, Invoice, and Scheduler agents."
      />

      <div className="flex items-start gap-3 rounded-xl border border-blue-200/80 bg-blue-50/70 px-4 py-3 text-xs text-blue-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
        <p className="leading-relaxed">
          <span className="font-semibold">Sample Activity Log:</span> All records below are static
          preview entries from{' '}
          <code className="rounded bg-blue-100/80 px-1.5 py-0.5 font-mono text-[11px] text-blue-800">
            src/data/sampleActivities.ts
          </code>
          . Real agent audit trails will appear once AI agents are connected.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search activity title, description, or agent..."
          ariaLabel="Search activity history"
          className="sm:flex-1"
        />
        <div className="flex flex-wrap gap-2.5">
          <FilterSelect
            value={agentFilter}
            onChange={setAgentFilter}
            ariaLabel="Filter by agent category"
            options={[
              { value: 'All', label: 'All agents' },
              { value: 'Manager Agent', label: 'Manager Agent' },
              { value: 'Email Agent', label: 'Email Agent' },
              { value: 'Invoice Agent', label: 'Invoice Agent' },
              { value: 'Scheduler Agent', label: 'Scheduler Agent' },
            ]}
          />
          <FilterSelect
            value={statusFilter}
            onChange={setStatusFilter}
            ariaLabel="Filter by activity status"
            options={[
              { value: 'All', label: 'All statuses' },
              { value: 'Completed', label: 'Completed' },
              { value: 'Pending', label: 'Pending' },
              { value: 'Failed', label: 'Failed' },
            ]}
          />
        </div>
      </div>

      {/* Timeline */}
      {grouped.length === 0 ? (
        <Card className="p-6">
          <EmptyState
            icon={<History className="h-5 w-5" />}
            title="No matching activity"
            description="Adjust your search query or filters to view sample agent events."
          />
        </Card>
      ) : (
        <div className="space-y-6">
          {grouped.map((group) => (
            <div key={group.label} className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                {group.label}
              </h3>
              <Card className="divide-y divide-slate-100 overflow-hidden">
                {group.items.map((item) => {
                  const meta = AGENT_META[item.agentKey];
                  const Icon = meta.icon;
                  return (
                    <div
                      key={item.id}
                      className="flex items-start gap-4 px-5 py-4 transition-colors hover:bg-slate-50/70"
                    >
                      <div
                        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset ${meta.color}`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                            <p className="mt-0.5 text-xs font-medium text-slate-500">
                              {item.agent} · <span className="font-normal text-slate-400">{item.timestamp}</span>
                            </p>
                          </div>
                          <Badge variant={STATUS_BADGE[item.status]}>{item.status}</Badge>
                        </div>
                        <p className="mt-2 text-xs leading-relaxed text-slate-600">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </Card>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
