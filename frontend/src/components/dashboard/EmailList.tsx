import { Link } from 'react-router-dom';
import { Badge } from '@/components/common/Badge';
import { Card, CardHeader } from '@/components/common/Card';
import { EmptyState } from '@/components/common/EmptyState';
import type { EmailRecord } from '@/types/dashboard';

const CATEGORY_VARIANT = {
  Urgent: 'rose' as const,
  Normal: 'blue' as const,
  Promotional: 'neutral' as const,
};

interface EmailListProps {
  items: EmailRecord[];
}

export function EmailList({ items }: EmailListProps) {
  return (
    <Card>
      <CardHeader
        title="Important Emails"
        subtitle="Prioritized messages requiring attention"
        action={
          <Link to="/emails" className="text-xs font-medium text-blue-600 hover:text-blue-700">
            Open inbox
          </Link>
        }
      />
      <div className="divide-y divide-slate-100">
        {items.length === 0 ? (
          <div className="p-5">
            <EmptyState
              title="Inbox is clear"
              description="Important customer emails will appear here once connected."
            />
          </div>
        ) : (
          items.map((email) => (
            <Link
              key={email.id}
              to="/emails"
              className="block px-5 py-3.5 transition-colors hover:bg-slate-50/70"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2">
                  {email.unread && (
                    <span
                      className="h-2 w-2 shrink-0 rounded-full bg-blue-600"
                      aria-label="Unread email"
                    />
                  )}
                  <p className="truncate text-sm font-medium text-slate-900">{email.subject}</p>
                </div>
                <span className="shrink-0 text-[11px] text-slate-400">{email.receivedAt}</span>
              </div>
              <p className="mt-1 line-clamp-1 text-xs text-slate-500">{email.preview}</p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <span className="truncate text-[11px] text-slate-400">
                  {email.senderName} · {email.senderEmail}
                </span>
                <Badge variant={CATEGORY_VARIANT[email.category]}>{email.category}</Badge>
              </div>
            </Link>
          ))
        )}
      </div>
    </Card>
  );
}
