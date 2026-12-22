import type { ReactNode } from 'react';
import { Card } from './Card';
import { Badge } from './Badge';
import { EmptyState } from './EmptyState';

interface PagePlaceholderProps {
  title: string;
  phaseLabel: string;
  description: string;
  icon: ReactNode;
  plannedCapabilities: string[];
}

export function PagePlaceholder({
  title,
  phaseLabel,
  description,
  icon,
  plannedCapabilities,
}: PagePlaceholderProps) {
  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-base font-semibold text-slate-900">{title}</h2>
              <Badge variant="blue">{phaseLabel}</Badge>
            </div>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-500">{description}</p>
          </div>
        </div>

        <div className="mt-6">
          <EmptyState
            icon={icon}
            title="Module foundation ready"
            description="Routing, layout, and API architecture are in place. Backend endpoints and AI orchestration will be connected in upcoming phases."
          />
        </div>

        <div className="mt-6 border-t border-slate-100 pt-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Planned capabilities
          </h3>
          <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {plannedCapabilities.map((item) => (
              <li
                key={item}
                className="flex items-center gap-2.5 rounded-lg border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-xs text-slate-700"
              >
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </Card>
    </div>
  );
}
