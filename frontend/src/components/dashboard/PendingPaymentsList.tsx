import { Link } from 'react-router-dom';
import { Badge } from '@/components/common/Badge';
import { Card, CardHeader } from '@/components/common/Card';
import { EmptyState } from '@/components/common/EmptyState';
import type { InvoiceRecord } from '@/types/dashboard';
import { formatCurrency, formatShortDate } from '@/utils/format';

const STATUS_STYLE = {
  Overdue: { label: 'Overdue', variant: 'rose' as const },
  Pending: { label: 'Pending', variant: 'amber' as const },
  Paid: { label: 'Paid', variant: 'emerald' as const },
};

interface PendingPaymentsListProps {
  items: InvoiceRecord[];
}

export function PendingPaymentsList({ items }: PendingPaymentsListProps) {
  return (
    <Card>
      <CardHeader
        title="Pending Payments"
        subtitle="Open invoices awaiting settlement"
        action={
          <Link to="/invoices" className="text-xs font-medium text-blue-600 hover:text-blue-700">
            Manage
          </Link>
        }
      />
      <div className="divide-y divide-slate-100">
        {items.length === 0 ? (
          <div className="p-5">
            <EmptyState
              title="All invoices settled"
              description="Open and overdue invoices will be tracked here."
            />
          </div>
        ) : (
          items.map((invoice) => {
            const status = STATUS_STYLE[invoice.status];
            return (
              <div
                key={invoice.id}
                className="flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-slate-50/70"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-slate-900">{invoice.customerName}</p>
                    <span className="font-mono text-[11px] text-slate-400">
                      {invoice.invoiceNumber}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Due {formatShortDate(invoice.dueDate)}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <p className="text-sm font-semibold text-slate-900">
                    {formatCurrency(invoice.amount)}
                  </p>
                  <Badge variant={status.variant}>{status.label}</Badge>
                </div>
              </div>
            );
          })
        )}
      </div>
    </Card>
  );
}
