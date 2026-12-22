import type { InvoiceRecord } from '@/types/dashboard';

/**
 * SAMPLE DATA ONLY — Phase 2 Frontend Preview
 * Static invoice records separated from UI components.
 * Replace with Firestore / backend API integration in a future phase.
 */
export const SAMPLE_INVOICES: InvoiceRecord[] = [
  {
    id: 'inv-1',
    invoiceNumber: 'INV-2041',
    customerName: 'Harbor Studio',
    customerEmail: 'billing@harborstudio.io',
    issueDate: '2026-11-26',
    dueDate: '2026-12-16',
    amount: 1850,
    status: 'Overdue',
    description: 'Brand retainer — December design & advisory hours',
  },
  {
    id: 'inv-2',
    invoiceNumber: 'INV-2042',
    customerName: 'Brightleaf Goods',
    customerEmail: 'finance@brightleaf.co',
    issueDate: '2026-11-20',
    dueDate: '2026-12-05',
    amount: 3200,
    status: 'Paid',
    description: 'E-commerce storefront conversion audit & copy refresh',
  },
  {
    id: 'inv-3',
    invoiceNumber: 'INV-2043',
    customerName: 'Northwind Co.',
    customerEmail: 'ap@northwind.co',
    issueDate: '2026-11-28',
    dueDate: '2026-12-12',
    amount: 2750,
    status: 'Paid',
    description: 'Discovery workshop & initial UX architecture',
  },
  {
    id: 'inv-4',
    invoiceNumber: 'INV-2044',
    customerName: 'Oakridge Retail',
    customerEmail: 'liam@oakridgeretail.com',
    issueDate: '2026-12-03',
    dueDate: '2026-12-23',
    amount: 2400,
    status: 'Pending',
    description: 'Seasonal packaging mockup revisions (Option B)',
  },
  {
    id: 'inv-5',
    invoiceNumber: 'INV-2045',
    customerName: 'Lumen Labs',
    customerEmail: 'priya@lumenlabs.co',
    issueDate: '2026-12-10',
    dueDate: '2026-12-30',
    amount: 1320,
    status: 'Pending',
    description: 'Quarterly analytics dashboard maintenance',
  },
  {
    id: 'inv-6',
    invoiceNumber: 'INV-2046',
    customerName: 'Cedar & Pine',
    customerEmail: 'david@cedarpine.com',
    issueDate: '2026-12-14',
    dueDate: '2027-01-04',
    amount: 850,
    status: 'Pending',
    description: 'Launch strategy session & content calendar setup',
  },
];
