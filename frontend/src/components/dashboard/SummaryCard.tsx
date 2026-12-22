import { ArrowUpRight, Bot, Calendar, Mail, Receipt } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { SummaryMetric } from '@/types/dashboard';
import { cn } from '@/utils/cn';

const ICON_MAP = {
  mail: Mail,
  receipt: Receipt,
  calendar: Calendar,
  bot: Bot,
} as const;

const ACCENT_MAP = {
  blue: 'bg-blue-50 text-blue-600 ring-blue-100',
  amber: 'bg-amber-50 text-amber-600 ring-amber-100',
  emerald: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
  indigo: 'bg-indigo-50 text-indigo-600 ring-indigo-100',
} as const;

interface SummaryCardProps {
  metric: SummaryMetric;
}

export function SummaryCard({ metric }: SummaryCardProps) {
  const Icon = ICON_MAP[metric.icon];

  const cardBody = (
    <div
      className={cn(
        'group rounded-xl border border-slate-200/80 bg-white p-5 shadow-soft transition-all',
        metric.href && 'cursor-pointer hover:border-blue-200 hover:shadow-card'
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-slate-500">{metric.label}</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
            {metric.value}
          </p>
        </div>
        <div
          className={cn(
            'flex h-10 w-10 items-center justify-center rounded-lg ring-1 ring-inset',
            ACCENT_MAP[metric.accent]
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2">
        <p className="text-xs text-slate-500">{metric.change}</p>
        {metric.href && (
          <ArrowUpRight className="h-3.5 w-3.5 text-slate-300 transition-colors group-hover:text-blue-600" />
        )}
      </div>
    </div>
  );

  if (metric.href) {
    return (
      <Link to={metric.href} className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:rounded-xl">
        {cardBody}
      </Link>
    );
  }

  return cardBody;
}
