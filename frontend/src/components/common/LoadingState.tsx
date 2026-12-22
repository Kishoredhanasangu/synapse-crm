import { Loader2 } from 'lucide-react';

interface LoadingStateProps {
  label?: string;
}

export function LoadingState({ label = 'Loading...' }: LoadingStateProps) {
  return (
    <div className="flex items-center justify-center gap-2.5 px-4 py-10 text-sm text-slate-500">
      <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
      <span>{label}</span>
    </div>
  );
}
