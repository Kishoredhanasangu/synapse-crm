import { Info } from 'lucide-react';

export function SampleDataBanner() {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-blue-200/80 bg-blue-50/70 px-4 py-3 text-xs text-blue-900">
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
      <p className="leading-relaxed">
        <span className="font-semibold">Phase 1 UI Preview:</span> Dashboard metrics, emails,
        invoices, meetings, and agent activity below use static sample data from{' '}
        <code className="rounded bg-blue-100/80 px-1.5 py-0.5 font-mono text-[11px] text-blue-800">
          src/data/sampleData.ts
        </code>
        . Live Firebase data and AI agents are not connected yet.
      </p>
    </div>
  );
}
