import { useMemo, useState, type FormEvent } from 'react';
import {
  Ban,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Pencil,
  Plus,
  Video,
} from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardHeader } from '@/components/common/Card';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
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
import type { MeetingRecord, MeetingStatus } from '@/types/dashboard';
import { cn } from '@/utils/cn';
import { formatShortDate, formatTime12h, toIsoDate } from '@/utils/format';

type CalendarView = 'month' | 'week';

const STATUS_BADGE: Record<MeetingStatus, 'blue' | 'emerald' | 'rose'> = {
  Upcoming: 'blue',
  Completed: 'emerald',
  Cancelled: 'rose',
};

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface MeetingFormState {
  title: string;
  customerName: string;
  date: string;
  time: string;
  durationMinutes: string;
  platform: MeetingRecord['platform'];
  status: MeetingStatus;
  notes: string;
}

type MeetingFormErrors = Partial<Record<keyof MeetingFormState, string>>;

function emptyMeetingForm(): MeetingFormState {
  return {
    title: '',
    customerName: '',
    date: '2026-12-23',
    time: '10:00',
    durationMinutes: '30',
    platform: 'Google Meet',
    status: 'Upcoming',
    notes: '',
  };
}

export function SchedulerPage() {
  const { meetings, addMeeting, updateMeeting, cancelMeeting } = useWorkspace();
  const { notify } = useNotification();

  const [view, setView] = useState<CalendarView>('month');
  const [cursorDate, setCursorDate] = useState<Date>(() => new Date(2026, 11, 21));
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Upcoming');

  const [formOpen, setFormOpen] = useState(false);
  const [editingMeeting, setEditingMeeting] = useState<MeetingRecord | null>(null);
  const [form, setForm] = useState<MeetingFormState>(emptyMeetingForm);
  const [errors, setErrors] = useState<MeetingFormErrors>({});
  const [cancellingMeeting, setCancellingMeeting] = useState<MeetingRecord | null>(null);

  const todayIso = toIsoDate(new Date());

  const filteredMeetings = useMemo(() => {
    const query = search.trim().toLowerCase();
    return meetings
      .filter((mtg) => {
        const matchesStatus = statusFilter === 'All' || mtg.status === statusFilter;
        const matchesQuery =
          !query ||
          mtg.title.toLowerCase().includes(query) ||
          mtg.customerName.toLowerCase().includes(query) ||
          mtg.platform.toLowerCase().includes(query);
        return matchesStatus && matchesQuery;
      })
      .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
  }, [meetings, search, statusFilter]);

  const meetingsByDate = useMemo(() => {
    const map = new Map<string, MeetingRecord[]>();
    for (const meeting of meetings) {
      const existing = map.get(meeting.date) ?? [];
      existing.push(meeting);
      map.set(meeting.date, existing);
    }
    return map;
  }, [meetings]);

  const monthCells = useMemo(() => {
    const year = cursorDate.getFullYear();
    const month = cursorDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const startOffset = firstDay.getDay();
    const startDate = new Date(year, month, 1 - startOffset);
    return Array.from({ length: 35 }, (_, idx) => {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + idx);
      return {
        date,
        iso: toIsoDate(date),
        inCurrentMonth: date.getMonth() === month,
      };
    });
  }, [cursorDate]);

  const weekDays = useMemo(() => {
    const start = new Date(cursorDate);
    start.setDate(cursorDate.getDate() - cursorDate.getDay());
    return Array.from({ length: 7 }, (_, idx) => {
      const date = new Date(start);
      date.setDate(start.getDate() + idx);
      return {
        date,
        iso: toIsoDate(date),
      };
    });
  }, [cursorDate]);

  const periodLabel = useMemo(() => {
    if (view === 'month') {
      return new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(
        cursorDate
      );
    }
    const first = weekDays[0]?.date;
    const last = weekDays[6]?.date;
    if (!first || !last) return '';
    const fmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });
    return `${fmt.format(first)} – ${fmt.format(last)}, ${last.getFullYear()}`;
  }, [view, cursorDate, weekDays]);

  const shiftPeriod = (direction: -1 | 1) => {
    const next = new Date(cursorDate);
    if (view === 'month') {
      next.setMonth(next.getMonth() + direction);
    } else {
      next.setDate(next.getDate() + direction * 7);
    }
    setCursorDate(next);
  };

  const openScheduleModal = (presetDate?: string) => {
    setEditingMeeting(null);
    setForm({ ...emptyMeetingForm(), date: presetDate ?? toIsoDate(cursorDate) });
    setErrors({});
    setFormOpen(true);
  };

  const openEditModal = (meeting: MeetingRecord) => {
    setEditingMeeting(meeting);
    setForm({
      title: meeting.title,
      customerName: meeting.customerName,
      date: meeting.date,
      time: meeting.time,
      durationMinutes: String(meeting.durationMinutes),
      platform: meeting.platform,
      status: meeting.status,
      notes: meeting.notes ?? '',
    });
    setErrors({});
    setFormOpen(true);
  };

  const validate = (): boolean => {
    const next: MeetingFormErrors = {};
    if (!form.title.trim()) next.title = 'Meeting title is required.';
    if (!form.customerName.trim()) next.customerName = 'Customer name is required.';
    if (!form.date) next.date = 'Date is required.';
    if (!form.time) next.time = 'Time is required.';
    const dur = Number(form.durationMinutes);
    if (!Number.isFinite(dur) || dur < 10 || dur > 480) {
      next.durationMinutes = 'Enter a duration between 10 and 480 minutes.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = (event: FormEvent) => {
    event.preventDefault();
    if (!validate()) return;

    const payload = {
      title: form.title.trim(),
      customerName: form.customerName.trim(),
      date: form.date,
      time: form.time,
      durationMinutes: Number(form.durationMinutes),
      platform: form.platform,
      status: form.status,
      notes: form.notes.trim() || undefined,
    };

    if (editingMeeting) {
      updateMeeting({ ...payload, id: editingMeeting.id });
      notify('Meeting updated', `${payload.title} updated locally.`, 'success');
    } else {
      addMeeting(payload);
      notify('Meeting scheduled', `${payload.title} added to sample calendar.`, 'success');
    }
    setFormOpen(false);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Scheduler"
        badge="Google Calendar not connected"
        badgeVariant="amber"
        description="Manage meetings using local sample calendar data. External calendar sync will be added in a later phase."
        actions={
          <Button size="sm" onClick={() => openScheduleModal()}>
            <Plus className="h-4 w-4" />
            Schedule Meeting
          </Button>
        }
      />

      {/* Calendar Card */}
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={() => shiftPeriod(-1)} aria-label="Previous period">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <h3 className="min-w-[160px] text-center text-sm font-semibold text-slate-900">
              {periodLabel}
            </h3>
            <Button variant="secondary" size="sm" onClick={() => shiftPeriod(1)} aria-label="Next period">
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              <button
                type="button"
                onClick={() => setView('month')}
                className={cn(
                  'rounded-md px-3 py-1 text-xs font-medium transition-colors',
                  view === 'month' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                )}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setView('week')}
                className={cn(
                  'rounded-md px-3 py-1 text-xs font-medium transition-colors',
                  view === 'week' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                )}
              >
                Weekly
              </button>
            </div>
          </div>
        </div>

        {view === 'month' ? (
          <div className="overflow-x-auto">
            <div className="min-w-[640px]">
              <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50/70">
                {WEEKDAYS.map((day) => (
                  <div
                    key={day}
                    className="px-3 py-2 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400"
                  >
                    {day}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 divide-x divide-y divide-slate-100">
                {monthCells.map((cell) => {
                  const dayMeetings = meetingsByDate.get(cell.iso) ?? [];
                  const isToday = cell.iso === todayIso;
                  return (
                    <div
                      key={cell.iso}
                      className={cn(
                        'min-h-[92px] p-2 transition-colors hover:bg-slate-50/60',
                        !cell.inCurrentMonth && 'bg-slate-50/50 text-slate-400'
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={cn(
                            'inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium',
                            isToday ? 'bg-blue-600 text-white' : 'text-slate-700'
                          )}
                        >
                          {cell.date.getDate()}
                        </span>
                        <button
                          type="button"
                          onClick={() => openScheduleModal(cell.iso)}
                          aria-label={`Schedule on ${cell.iso}`}
                          className="rounded p-0.5 text-slate-300 hover:bg-blue-50 hover:text-blue-600"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <div className="mt-1.5 space-y-1">
                        {dayMeetings.slice(0, 2).map((mtg) => (
                          <button
                            key={mtg.id}
                            type="button"
                            onClick={() => openEditModal(mtg)}
                            className={cn(
                              'block w-full truncate rounded px-1.5 py-0.5 text-left text-[10px] font-medium',
                              mtg.status === 'Cancelled'
                                ? 'bg-rose-50 text-rose-600 line-through'
                                : mtg.status === 'Completed'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                            )}
                          >
                            {formatTime12h(mtg.time)} {mtg.title}
                          </button>
                        ))}
                        {dayMeetings.length > 2 && (
                          <p className="px-1 text-[10px] text-slate-400">
                            +{dayMeetings.length - 2} more
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="grid divide-y divide-slate-100 md:grid-cols-7 md:divide-x md:divide-y-0">
            {weekDays.map((day) => {
              const dayMeetings = (meetingsByDate.get(day.iso) ?? []).sort((a, b) =>
                a.time.localeCompare(b.time)
              );
              const isToday = day.iso === todayIso;
              return (
                <div key={day.iso} className="min-h-[180px] p-3">
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <p className="text-[11px] font-medium uppercase text-slate-400">
                        {WEEKDAYS[day.date.getDay()]}
                      </p>
                      <p
                        className={cn(
                          'mt-0.5 inline-flex h-7 w-7 items-center justify-center rounded-full text-sm font-semibold',
                          isToday ? 'bg-blue-600 text-white' : 'text-slate-900'
                        )}
                      >
                        {day.date.getDate()}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openScheduleModal(day.iso)}
                      aria-label={`Schedule on ${day.iso}`}
                      className="rounded-lg p-1 text-slate-400 hover:bg-blue-50 hover:text-blue-600"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="space-y-2">
                    {dayMeetings.length === 0 ? (
                      <p className="text-[11px] text-slate-300">No meetings</p>
                    ) : (
                      dayMeetings.map((mtg) => (
                        <button
                          key={mtg.id}
                          type="button"
                          onClick={() => openEditModal(mtg)}
                          className="w-full rounded-lg border border-slate-200/80 bg-slate-50/70 p-2 text-left transition-colors hover:border-blue-200 hover:bg-blue-50/50"
                        >
                          <p className="text-[11px] font-semibold text-blue-700">
                            {formatTime12h(mtg.time)}
                          </p>
                          <p className="mt-0.5 truncate text-xs font-medium text-slate-900">
                            {mtg.title}
                          </p>
                          <p className="truncate text-[11px] text-slate-500">{mtg.customerName}</p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Filters + Meetings List */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search meeting title, customer, or platform..."
          ariaLabel="Search meetings"
          className="sm:flex-1"
        />
        <FilterSelect
          value={statusFilter}
          onChange={setStatusFilter}
          ariaLabel="Filter by meeting status"
          options={[
            { value: 'Upcoming', label: 'Upcoming' },
            { value: 'Completed', label: 'Completed' },
            { value: 'Cancelled', label: 'Cancelled' },
            { value: 'All', label: 'All statuses' },
          ]}
        />
      </div>

      <Card>
        <CardHeader
          title="Meetings List"
          subtitle={`Showing ${filteredMeetings.length} sample meeting(s)`}
        />
        <div className="divide-y divide-slate-100">
          {filteredMeetings.length === 0 ? (
            <div className="p-5">
              <EmptyState
                icon={<CalendarIcon className="h-5 w-5" />}
                title="No meetings found"
                description="Try changing your filter or schedule a new meeting."
              />
            </div>
          ) : (
            filteredMeetings.map((mtg) => (
              <div
                key={mtg.id}
                className="flex flex-col justify-between gap-4 px-5 py-4 transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-slate-900">{mtg.title}</p>
                    <Badge variant={STATUS_BADGE[mtg.status]}>{mtg.status}</Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">{mtg.customerName}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-400">
                    <span>
                      {formatShortDate(mtg.date)} · {formatTime12h(mtg.time)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {mtg.durationMinutes} min
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Video className="h-3.5 w-3.5" />
                      {mtg.platform}
                    </span>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Button variant="secondary" size="sm" onClick={() => openEditModal(mtg)}>
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                  {mtg.status === 'Upcoming' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setCancellingMeeting(mtg)}
                      className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                    >
                      <Ban className="h-3.5 w-3.5" />
                      Cancel
                    </Button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </Card>

      {/* Schedule / Edit Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingMeeting ? 'Edit Meeting' : 'Schedule Meeting'}
        description="Local preview calendar only. No Google Calendar event is created."
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setFormOpen(false)}>
              Close
            </Button>
            <Button size="sm" type="submit" form="meeting-form">
              {editingMeeting ? 'Save Changes' : 'Schedule Meeting'}
            </Button>
          </>
        }
      >
        <form id="meeting-form" onSubmit={handleSave} className="space-y-4">
          <FormField label="Meeting Title" htmlFor="mtg-title" required error={errors.title}>
            <TextInput
              id="mtg-title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Q1 Proposal Review"
              hasError={Boolean(errors.title)}
            />
          </FormField>

          <FormField
            label="Customer Name"
            htmlFor="mtg-customer"
            required
            error={errors.customerName}
          >
            <TextInput
              id="mtg-customer"
              value={form.customerName}
              onChange={(e) => setForm({ ...form, customerName: e.target.value })}
              placeholder="e.g. Northwind Co."
              hasError={Boolean(errors.customerName)}
            />
          </FormField>

          <div className="grid gap-4 sm:grid-cols-3">
            <FormField label="Date" htmlFor="mtg-date" required error={errors.date}>
              <TextInput
                id="mtg-date"
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                hasError={Boolean(errors.date)}
              />
            </FormField>
            <FormField label="Time" htmlFor="mtg-time" required error={errors.time}>
              <TextInput
                id="mtg-time"
                type="time"
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
                hasError={Boolean(errors.time)}
              />
            </FormField>
            <FormField
              label="Duration (min)"
              htmlFor="mtg-duration"
              required
              error={errors.durationMinutes}
            >
              <TextInput
                id="mtg-duration"
                type="number"
                min="10"
                max="480"
                value={form.durationMinutes}
                onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })}
                hasError={Boolean(errors.durationMinutes)}
              />
            </FormField>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Platform" htmlFor="mtg-platform">
              <SelectInput
                id="mtg-platform"
                value={form.platform}
                onChange={(e) =>
                  setForm({ ...form, platform: e.target.value as MeetingRecord['platform'] })
                }
              >
                <option value="Google Meet">Google Meet</option>
                <option value="Zoom">Zoom</option>
                <option value="Phone Call">Phone Call</option>
                <option value="In Person">In Person</option>
              </SelectInput>
            </FormField>
            <FormField label="Status" htmlFor="mtg-status">
              <SelectInput
                id="mtg-status"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as MeetingStatus })}
              >
                <option value="Upcoming">Upcoming</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </SelectInput>
            </FormField>
          </div>

          <FormField label="Notes" htmlFor="mtg-notes">
            <TextAreaInput
              id="mtg-notes"
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Optional agenda or preparation notes..."
            />
          </FormField>
        </form>
      </Modal>

      {/* Cancel Confirmation */}
      <ConfirmDialog
        open={Boolean(cancellingMeeting)}
        onClose={() => setCancellingMeeting(null)}
        onConfirm={() => {
          if (!cancellingMeeting) return;
          cancelMeeting(cancellingMeeting.id);
          notify(
            'Meeting cancelled',
            `${cancellingMeeting.title} marked as Cancelled in local preview.`,
            'info'
          );
        }}
        title="Cancel meeting?"
        message={
          cancellingMeeting
            ? `Are you sure you want to cancel "${cancellingMeeting.title}" with ${cancellingMeeting.customerName}?`
            : ''
        }
        confirmLabel="Cancel Meeting"
      />
    </div>
  );
}
