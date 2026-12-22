import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';

export function NotFoundPage() {
  return (
    <Card className="mx-auto max-w-md p-8 text-center">
      <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">404</p>
      <h2 className="mt-2 text-lg font-semibold text-slate-900">Page not found</h2>
      <p className="mt-1 text-sm text-slate-500">
        The route you requested does not exist in this Synapse workspace.
      </p>
      <div className="mt-5">
        <Link to="/">
          <Button variant="primary" size="sm">
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Overview
          </Button>
        </Link>
      </div>
    </Card>
  );
}
