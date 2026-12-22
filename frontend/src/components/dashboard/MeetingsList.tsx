import { Clock, Video } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card, CardHeader } from '@/components/common/Card';
import { EmptyState } from '@/components/common/EmptyState';
import type { MeetingRecord } from '@/types/dashboard';
import { formatShortDate, formatTime12h } from '@/utils/format';

interface MeetingsListProps {
  items: MeetingRecord[];
}

export function MeetingsList({ items }: MeetingsListProps) {
  return (
    <Card>
      <CardHeader
        title="Upcoming Meetings"
        subtitle="Scheduled calls (sample calendar data)"
        action={
          <Link to="/scheduler" className="text-xs font-medium text-blue-600 hover:text-blue-700">
            Open calendar
          </Link>
        }
      />
      <div className="divide-y divide-slate-100">
        {items.length === 0 ? (
          <div className="p-5">
            <EmptyState
              title="No upcoming meetings"
              description="Schedule a meeting from the Scheduler module."
            />
          </div>
        ) : (
          items.map((meeting) => (
            <div
              key={meeting.id}
              className="flex items-start justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-slate-50/70"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-900">{meeting.title}</p>
                <p className="mt-0.5 text-xs text-slate-500">{meeting.customerName}</p>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {meeting.durationMinutes} min
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Video className="h-3.5 w-3.5" />
                    {meeting.platform}
                  </span>
                </div>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-xs font-semibold text-slate-800">
                  {formatShortDate(meeting.date)}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">{formatTime12h(meeting.time)}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}
