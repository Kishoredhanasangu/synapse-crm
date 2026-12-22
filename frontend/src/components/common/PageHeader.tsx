import type { ReactNode } from 'react';
import { Badge } from './Badge';

interface PageHeaderProps {
  title: string;
  description: string;
  badge?: string;
  badgeVariant?: 'neutral' | 'blue' | 'emerald' | 'amber' | 'rose' | 'indigo';
  actions?: ReactNode;
}

export function PageHeader({
  title,
  description,
  badge,
  badgeVariant = 'neutral',
  actions,
}: PageHeaderProps) {
  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-lg font-semibold tracking-tight text-slate-900">{title}</h2>
          {badge && <Badge variant={badgeVariant}>{badge}</Badge>}
        </div>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}
