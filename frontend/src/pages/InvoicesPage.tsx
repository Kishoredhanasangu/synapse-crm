import { useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Eye,
  Pencil,
  Plus,
  Receipt,
  Trash2,
} from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { DataTable, type TableColumn } from '@/components/common/DataTable';
import { EmptyState } from '@/components/common/EmptyState';
import { FilterSelect } from '@/components/common/FilterSelect';
import {
  FormField,
  SelectInput,
  TextAreaInput,
  TextInput,
} from '@/components/common/FormField';
import { Modal } from '@/components/common/Modal';
import { PageHeader } from '@/components/common/PageHeader';
import { SearchInput } from '@/components/common/SearchInput';
import { useNotification } from '@/context/NotificationContext';
import { useWorkspace } from '@/context/WorkspaceContext';
import type { InvoiceRecord, InvoiceStatus } from '@/types/dashboard';
import { formatCurrency, formatShortDate, toIsoDate } from '@/utils/format';

const STATUS_BADGE: Record<InvoiceStatus, 'emerald' | 'amber' | 'rose'> = {
  Paid: 'emerald',
  Pending: 'amber',
  Overdue: 'rose',
};

interface InvoiceFormState {
  invoiceNumber: string;
  customerName: string;
  customerEmail: string;
  issueDate: string;
  dueDate: string;
  amount: string;
  status: InvoiceStatus;
  description: string;
}

type InvoiceFormErrors = Partial<Record<keyof InvoiceFormState, string>>;

function makeEmptyForm(nextNum: number): InvoiceFormState {
  const today = new Date();
  const due = new Date(today.getTime() + 14 * 86400000);
  return {
    invoiceNumber: `INV-${nextNum}`,
    customerName: '',
    customerEmail: '',
    issueDate: toIsoDate(today),
    dueDate: toIsoDate(due),
    amount: '',
    status: 'Pending',
    description: '',
  };
}

export function InvoicesPage() {
  const { invoices, addInvoice, updateInvoice, deleteInvoice } = useWorkspace();
  const { notify } = useNotification();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [formOpen, setFormOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<InvoiceRecord | null>(null);
  const [form, setForm] = useState<InvoiceFormState>(() => makeEmptyForm(2047));
  const [errors, setErrors] = useState<InvoiceFormErrors>({});

  const [viewingInvoice, setViewingInvoice] = useState<InvoiceRecord | null>(null);
  const [deletingInvoice, setDeletingInvoice] = useState<InvoiceRecord | null>(null);

  const totals = useMemo(() => {
    const total = invoices.reduce((sum, inv) => sum + inv.amount, 0);
    const paid = invoices
      .filter((inv) => inv.status === 'Paid')
      .reduce((sum, inv) => sum + inv.amount, 0);
    const pending = invoices
      .filter((inv) => inv.status === 'Pending')
      .reduce((sum, inv) => sum + inv.amount, 0);
    const overdue = invoices
      .filter((inv) => inv.status === 'Overdue')
      .reduce((sum, inv) => sum + inv.amount, 0);
    return { total, paid, pending, overdue };
  }, [invoices]);

  const filteredInvoices = useMemo(() => {
    const query = search.trim().toLowerCase();
    return invoices.filter((inv) => {
      const matchesStatus = statusFilter === 'All' || inv.status === statusFilter;
      const matchesQuery =
        !query ||
        inv.invoiceNumber.toLowerCase().includes(query) ||
        inv.customerName.toLowerCase().includes(query) ||
        inv.customerEmail.toLowerCase().includes(query) ||
        inv.description.toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  }, [invoices, search, statusFilter]);

  const openCreateModal = () => {
    const maxNum = invoices.reduce((max, inv) => {
      const match = inv.invoiceNumber.match(/(\d+)$/);
      const num = match ? Number.parseInt(match[1], 10) : 0;
      return Number.isFinite(num) && num > max ? num : max;
    }, 2040);
    setEditingInvoice(null);
    setForm(makeEmptyForm(maxNum + 1));
    setErrors({});
    setFormOpen(true);
  };

  const openEditModal = (inv: InvoiceRecord) => {
    setEditingInvoice(inv);
    setForm({
      invoiceNumber: inv.invoiceNumber,
      customerName: inv.customerName,
      customerEmail: inv.customerEmail,
      issueDate: inv.issueDate,
      dueDate: inv.dueDate,
      amount: String(inv.amount),
      status: inv.status,
      description: inv.description,
    });
    setErrors({});
    setFormOpen(true);
  };

  const validate = (): boolean => {
    const next: InvoiceFormErrors = {};
    if (!form.invoiceNumber.trim()) next.invoiceNumber = 'Invoice ID is required.';
    if (!form.customerName.trim()) next.customerName = 'Customer name is required.';
    if (!form.customerEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.customerEmail)) {
      next.customerEmail = 'Enter a valid customer email.';
    }
    const numericAmount = Number(form.amount);
    if (!form.amount || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      next.amount = 'Enter an amount greater than 0.';
    }
    if (!form.issueDate) next.issueDate = 'Invoice date is required.';
    if (!form.dueDate) next.dueDate = 'Due date is required.';
    if (form.issueDate && form.dueDate && form.dueDate < form.issueDate) {
      next.dueDate = 'Due date cannot be earlier than the invoice date.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = (event: FormEvent) => {
    event.preventDefault();
    if (!validate()) return;

    const payload = {
      invoiceNumber: form.invoiceNumber.trim(),
      customerName: form.customerName.trim(),
      customerEmail: form.customerEmail.trim(),
      issueDate: form.issueDate,
      dueDate: form.dueDate,
      amount: Number(form.amount),
      status: form.status,
      description: form.description.trim() || 'Services rendered',
    };

    if (editingInvoice) {
      updateInvoice({ ...payload, id: editingInvoice.id });
      notify('Invoice updated', `${payload.invoiceNumber} saved locally.`, 'success');
    } else {
      addInvoice(payload);
      notify('Invoice created', `${payload.invoiceNumber} added to sample ledger.`, 'success');
    }
    setFormOpen(false);
  };

  const columns: TableColumn<InvoiceRecord>[] = [
    {
      key: 'invoiceNumber',
      header: 'Invoice ID',
      render: (inv) => (
        <span className="font-mono text-xs font-semibold text-slate-900">{inv.invoiceNumber}</span>
      ),
    },
    {
      key: 'customer',
      header: 'Customer',
      render: (inv) => (
        <div>
          <p className="text-sm font-medium text-slate-900">{inv.customerName}</p>
          <p className="text-xs text-slate-400">{inv.customerEmail}</p>
        </div>
      ),
    },
    {
      key: 'issueDate',
      header: 'Invoice Date',
      render: (inv) => <span className="text-xs">{formatShortDate(inv.issueDate)}</span>,
    },
    {
      key: 'dueDate',
      header: 'Due Date',
      render: (inv) => <span className="text-xs">{formatShortDate(inv.dueDate)}</span>,
    },
    {
      key: 'amount',
      header: 'Amount',
      render: (inv) => (
        <span className="text-sm font-semibold text-slate-900">{formatCurrency(inv.amount)}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (inv) => <Badge variant={STATUS_BADGE[inv.status]}>{inv.status}</Badge>,
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      render: (inv) => (
        <div className="flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={() => setViewingInvoice(inv)}
            aria-label={`View ${inv.invoiceNumber}`}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => openEditModal(inv)}
            aria-label={`Edit ${inv.invoiceNumber}`}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-blue-50 hover:text-blue-600"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeletingInvoice(inv)}
            aria-label={`Delete ${inv.invoiceNumber}`}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  const overviewCards = [
    {
      label: 'Total Invoice Value',
      value: formatCurrency(totals.total),
      icon: Receipt,
      accent: 'bg-blue-50 text-blue-600 ring-blue-100',
    },
    {
      label: 'Paid Amount',
      value: formatCurrency(totals.paid),
      icon: CheckCircle2,
      accent: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
    },
    {
      label: 'Pending Amount',
      value: formatCurrency(totals.pending),
      icon: Clock,
      accent: 'bg-amber-50 text-amber-600 ring-amber-100',
    },
    {
      label: 'Overdue Amount',
      value: formatCurrency(totals.overdue),
      icon: AlertCircle,
      accent: 'bg-rose-50 text-rose-600 ring-rose-100',
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Invoice Management"
        badge="Sample data"
        description="Track client invoices, create sample records, and review payment statuses locally."
        actions={
          <Button size="sm" onClick={openCreateModal}>
            <Plus className="h-4 w-4" />
            Create Invoice
          </Button>
        }
      />

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {overviewCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-soft"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-slate-500">{card.label}</p>
                  <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
                    {card.value}
                  </p>
                </div>
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-lg ring-1 ring-inset ${card.accent}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search invoice ID, customer, or description..."
          ariaLabel="Search invoices"
          className="sm:flex-1"
        />
        <FilterSelect
          value={statusFilter}
          onChange={setStatusFilter}
          ariaLabel="Filter by payment status"
          options={[
            { value: 'All', label: 'All statuses' },
            { value: 'Paid', label: 'Paid' },
            { value: 'Pending', label: 'Pending' },
            { value: 'Overdue', label: 'Overdue' },
          ]}
        />
      </div>

      {/* Invoice Table */}
      <Card className="overflow-hidden">
        <DataTable
          columns={columns}
          data={filteredInvoices}
          emptyState={
            <EmptyState
              icon={<Receipt className="h-5 w-5" />}
              title="No matching invoices"
              description="Adjust your search or filter, or create a new sample invoice."
              action={
                <Button size="sm" onClick={openCreateModal}>
                  <Plus className="h-4 w-4" />
                  Create Invoice
                </Button>
              }
            />
          }
        />
      </Card>

      {/* Create / Edit Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingInvoice ? `Edit ${editingInvoice.invoiceNumber}` : 'Create Invoice'}
        description="Local Phase 2 sample record. Data is not persisted to Firestore yet."
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" type="submit" form="invoice-form">
              {editingInvoice ? 'Save Changes' : 'Create Invoice'}
            </Button>
          </>
        }
      >
        <form id="invoice-form" onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Invoice ID"
              htmlFor="inv-number"
              required
              error={errors.invoiceNumber}
            >
              <TextInput
                id="inv-number"
                value={form.invoiceNumber}
                onChange={(e) => setForm({ ...form, invoiceNumber: e.target.value })}
                hasError={Boolean(errors.invoiceNumber)}
              />
            </FormField>
            <FormField label="Status" htmlFor="inv-status" required>
              <SelectInput
                id="inv-status"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as InvoiceStatus })}
              >
                <option value="Pending">Pending</option>
                <option value="Paid">Paid</option>
                <option value="Overdue">Overdue</option>
              </SelectInput>
            </FormField>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Customer Name"
              htmlFor="inv-customer"
              required
              error={errors.customerName}
            >
              <TextInput
                id="inv-customer"
                value={form.customerName}
                onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                placeholder="e.g. Harbor Studio"
                hasError={Boolean(errors.customerName)}
              />
            </FormField>
            <FormField
              label="Customer Email"
              htmlFor="inv-email"
              required
              error={errors.customerEmail}
            >
              <TextInput
                id="inv-email"
                type="email"
                value={form.customerEmail}
                onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
                placeholder="billing@company.com"
                hasError={Boolean(errors.customerEmail)}
              />
            </FormField>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <FormField label="Amount (USD)" htmlFor="inv-amount" required error={errors.amount}>
              <TextInput
                id="inv-amount"
                type="number"
                min="1"
                step="0.01"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                placeholder="1500"
                hasError={Boolean(errors.amount)}
              />
            </FormField>
            <FormField
              label="Invoice Date"
              htmlFor="inv-issue-date"
              required
              error={errors.issueDate}
            >
              <TextInput
                id="inv-issue-date"
                type="date"
                value={form.issueDate}
                onChange={(e) => setForm({ ...form, issueDate: e.target.value })}
                hasError={Boolean(errors.issueDate)}
              />
            </FormField>
            <FormField label="Due Date" htmlFor="inv-due-date" required error={errors.dueDate}>
              <TextInput
                id="inv-due-date"
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                hasError={Boolean(errors.dueDate)}
              />
            </FormField>
          </div>

          <FormField label="Description" htmlFor="inv-desc">
            <TextAreaInput
              id="inv-desc"
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Line item summary or retainer description..."
            />
          </FormField>
        </form>
      </Modal>

      {/* Details Modal */}
      <Modal
        open={Boolean(viewingInvoice)}
        onClose={() => setViewingInvoice(null)}
        title={viewingInvoice ? `Invoice ${viewingInvoice.invoiceNumber}` : 'Invoice Details'}
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setViewingInvoice(null)}>
              Close
            </Button>
            {viewingInvoice && (
              <Button
                size="sm"
                onClick={() => {
                  const current = viewingInvoice;
                  setViewingInvoice(null);
                  openEditModal(current);
                }}
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit Invoice
              </Button>
            )}
          </>
        }
      >
        {viewingInvoice && (
          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium text-slate-400">Customer</dt>
              <dd className="mt-1 font-medium text-slate-900">{viewingInvoice.customerName}</dd>
              <dd className="text-xs text-slate-500">{viewingInvoice.customerEmail}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-400">Payment Status</dt>
              <dd className="mt-1">
                <Badge variant={STATUS_BADGE[viewingInvoice.status]}>
                  {viewingInvoice.status}
                </Badge>
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-400">Invoice Date</dt>
              <dd className="mt-1 text-slate-800">{formatShortDate(viewingInvoice.issueDate)}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-400">Due Date</dt>
              <dd className="mt-1 text-slate-800">{formatShortDate(viewingInvoice.dueDate)}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs font-medium text-slate-400">Amount</dt>
              <dd className="mt-1 text-xl font-semibold text-slate-900">
                {formatCurrency(viewingInvoice.amount)}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs font-medium text-slate-400">Description</dt>
              <dd className="mt-1 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-700">
                {viewingInvoice.description}
              </dd>
            </div>
          </dl>
        )}
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deletingInvoice)}
        onClose={() => setDeletingInvoice(null)}
        onConfirm={() => {
          if (!deletingInvoice) return;
          deleteInvoice(deletingInvoice.id);
          notify(
            'Invoice deleted',
            `${deletingInvoice.invoiceNumber} was removed from local sample data.`,
            'info'
          );
        }}
        title="Delete invoice?"
        message={
          deletingInvoice
            ? `Are you sure you want to delete ${deletingInvoice.invoiceNumber} for ${deletingInvoice.customerName}? This only modifies local Phase 2 sample data.`
            : ''
        }
        confirmLabel="Delete Invoice"
      />
    </div>
  );
}
