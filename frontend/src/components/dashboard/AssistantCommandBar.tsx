import { useState, type FormEvent } from 'react';
import { ArrowRight, Info, Sparkles } from 'lucide-react';
import { Button } from '@/components/common/Button';

const SUGGESTIONS = [
  'Summarize urgent customer emails',
  'List overdue invoices this week',
  'Check tomorrow afternoon availability',
];

export function AssistantCommandBar() {
  const [command, setCommand] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = command.trim();
    if (!trimmed) return;

    setNotice(
      `Command received: "${trimmed}". The Manager Agent (Gemini + LangGraph) is not connected in Phase 1, so no AI action was executed.`
    );
    setCommand('');
  };

  return (
    <section className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-soft">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">AI Assistant Command</h2>
            <p className="text-xs text-slate-500">
              Manager Agent entry point (connects in a future phase)
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-2.5 sm:flex-row">
        <input
          type="text"
          value={command}
          onChange={(e) => {
            setCommand(e.target.value);
            if (notice) setNotice(null);
          }}
          placeholder="Ask Synapse to review emails, track an invoice, or schedule a meeting..."
          aria-label="AI Assistant command input"
          className="flex-1 rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
        />
        <Button type="submit" disabled={!command.trim()} className="shrink-0">
          <span>Queue Command</span>
          <ArrowRight className="h-4 w-4" />
        </Button>
      </form>

      <div className="mt-3 flex flex-wrap gap-2">
        {SUGGESTIONS.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            onClick={() => {
              setCommand(suggestion);
              if (notice) setNotice(null);
            }}
            className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs text-slate-600 transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
          >
            {suggestion}
          </button>
        ))}
      </div>

      {notice && (
        <div
          role="status"
          className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50/80 px-3 py-2 text-xs text-amber-900"
        >
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
          <span>{notice}</span>
        </div>
      )}
    </section>
  );
}
