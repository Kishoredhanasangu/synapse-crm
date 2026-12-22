import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Mail,
  MailOpen,
  Save,
  Send,
  Star,
} from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { EmptyState } from '@/components/common/EmptyState';
import { FilterSelect } from '@/components/common/FilterSelect';
import { FormField, TextAreaInput, TextInput } from '@/components/common/FormField';
import { PageHeader } from '@/components/common/PageHeader';
import { SearchInput } from '@/components/common/SearchInput';
import { useNotification } from '@/context/NotificationContext';
import { useWorkspace } from '@/context/WorkspaceContext';
import type { EmailCategory, EmailPriority } from '@/types/dashboard';
import { cn } from '@/utils/cn';

const CATEGORY_BADGE: Record<EmailCategory, 'rose' | 'blue' | 'neutral'> = {
  Urgent: 'rose',
  Normal: 'blue',
  Promotional: 'neutral',
};

const PRIORITY_BADGE: Record<EmailPriority, 'rose' | 'amber' | 'neutral'> = {
  High: 'rose',
  Medium: 'amber',
  Low: 'neutral',
};

export function EmailsPage() {
  const { emails, drafts, markEmailRead, toggleEmailRead, toggleEmailStar, saveEmailDraft } =
    useWorkspace();
  const { notify } = useNotification();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [selectedId, setSelectedId] = useState<string>(emails[0]?.id ?? '');

  const [replyTo, setReplyTo] = useState('');
  const [replySubject, setReplySubject] = useState('');
  const [replyBody, setReplyBody] = useState('');
  const [replyError, setReplyError] = useState<string | null>(null);

  const filteredEmails = useMemo(() => {
    const query = search.trim().toLowerCase();
    return emails.filter((email) => {
      const matchesCategory = categoryFilter === 'All' || email.category === categoryFilter;
      const matchesPriority = priorityFilter === 'All' || email.priority === priorityFilter;
      const matchesQuery =
        !query ||
        email.subject.toLowerCase().includes(query) ||
        email.senderName.toLowerCase().includes(query) ||
        email.senderEmail.toLowerCase().includes(query) ||
        email.preview.toLowerCase().includes(query);
      return matchesCategory && matchesPriority && matchesQuery;
    });
  }, [emails, search, categoryFilter, priorityFilter]);

  const selectedEmail = useMemo(
    () => emails.find((item) => item.id === selectedId) ?? filteredEmails[0] ?? null,
    [emails, selectedId, filteredEmails]
  );

  const activeDraft = selectedEmail
    ? drafts.find((draft) => draft.emailId === selectedEmail.id)
    : undefined;

  useEffect(() => {
    if (!selectedEmail) {
      setReplyTo('');
      setReplySubject('');
      setReplyBody('');
      return;
    }
    const existingDraft = drafts.find((draft) => draft.emailId === selectedEmail.id);
    setReplyTo(existingDraft?.to ?? selectedEmail.senderEmail);
    setReplySubject(
      existingDraft?.subject ??
        (selectedEmail.subject.startsWith('Re:')
          ? selectedEmail.subject
          : `Re: ${selectedEmail.subject}`)
    );
    setReplyBody(existingDraft?.body ?? '');
    setReplyError(null);
  }, [selectedEmail?.id]);

  const handleSelectEmail = (id: string) => {
    setSelectedId(id);
    markEmailRead(id);
  };

  const handleSaveDraft = (event: FormEvent) => {
    event.preventDefault();
    if (!selectedEmail) return;
    if (!replyTo.trim() || !replySubject.trim() || !replyBody.trim()) {
      setReplyError('Recipient, subject, and message body are required to save a draft.');
      return;
    }
    setReplyError(null);
    saveEmailDraft({
      emailId: selectedEmail.id,
      to: replyTo.trim(),
      subject: replySubject.trim(),
      body: replyBody.trim(),
    });
    notify('Draft saved locally', `Reply draft saved for ${selectedEmail.senderName}.`, 'success');
  };

  const unreadCount = emails.filter((item) => item.unread).length;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Email Management"
        badge="Sample data"
        description={`${emails.length} messages · ${unreadCount} unread in local preview inbox. Gmail is not connected yet.`}
      />

      {/* Search & Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search sender, subject, or message..."
          ariaLabel="Search emails"
          className="sm:flex-1"
        />
        <div className="flex flex-wrap gap-2.5">
          <FilterSelect
            value={categoryFilter}
            onChange={setCategoryFilter}
            ariaLabel="Filter by category"
            options={[
              { value: 'All', label: 'All categories' },
              { value: 'Urgent', label: 'Urgent' },
              { value: 'Normal', label: 'Normal' },
              { value: 'Promotional', label: 'Promotional' },
            ]}
          />
          <FilterSelect
            value={priorityFilter}
            onChange={setPriorityFilter}
            ariaLabel="Filter by priority"
            options={[
              { value: 'All', label: 'All priorities' },
              { value: 'High', label: 'High priority' },
              { value: 'Medium', label: 'Medium priority' },
              { value: 'Low', label: 'Low priority' },
            ]}
          />
        </div>
      </div>

      {/* Split Inbox */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Email List */}
        <Card className="overflow-hidden lg:col-span-5">
          <div className="border-b border-slate-100 bg-slate-50/70 px-4 py-3 text-xs font-semibold text-slate-500">
            Inbox ({filteredEmails.length})
          </div>
          <div className="max-h-[680px] divide-y divide-slate-100 overflow-y-auto">
            {filteredEmails.length === 0 ? (
              <div className="p-5">
                <EmptyState
                  icon={<Mail className="h-5 w-5" />}
                  title="No matching emails"
                  description="Try adjusting your search query or category/priority filters."
                />
              </div>
            ) : (
              filteredEmails.map((email) => {
                const isSelected = selectedEmail?.id === email.id;
                return (
                  <button
                    key={email.id}
                    type="button"
                    onClick={() => handleSelectEmail(email.id)}
                    className={cn(
                      'w-full px-4 py-3.5 text-left transition-colors',
                      isSelected ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        {email.unread && (
                          <span
                            className="h-2 w-2 shrink-0 rounded-full bg-blue-600"
                            aria-label="Unread"
                          />
                        )}
                        <p
                          className={cn(
                            'truncate text-sm',
                            email.unread
                              ? 'font-semibold text-slate-900'
                              : 'font-medium text-slate-700'
                          )}
                        >
                          {email.senderName}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        {email.starred && (
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        )}
                        <span className="text-[11px] text-slate-400">{email.receivedAt}</span>
                      </div>
                    </div>
                    <p
                      className={cn(
                        'mt-1 truncate text-xs',
                        email.unread ? 'font-medium text-slate-800' : 'text-slate-600'
                      )}
                    >
                      {email.subject}
                    </p>
                    <p className="mt-1 line-clamp-1 text-xs text-slate-400">{email.preview}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <Badge variant={CATEGORY_BADGE[email.category]}>{email.category}</Badge>
                      <Badge variant={PRIORITY_BADGE[email.priority]}>{email.priority}</Badge>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </Card>

        {/* Detail & Composer */}
        <Card className="overflow-hidden lg:col-span-7">
          {!selectedEmail ? (
            <div className="p-10">
              <EmptyState
                icon={<MailOpen className="h-5 w-5" />}
                title="Select an email"
                description="Choose a message from the inbox list to read its contents and compose a draft reply."
              />
            </div>
          ) : (
            <div className="flex h-full flex-col">
              {/* Email Header */}
              <div className="border-b border-slate-100 px-6 py-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold text-slate-900">
                      {selectedEmail.subject}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      <span className="font-medium text-slate-700">{selectedEmail.senderName}</span>{' '}
                      &lt;{selectedEmail.senderEmail}&gt; · {selectedEmail.receivedAt}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => toggleEmailRead(selectedEmail.id)}
                    >
                      {selectedEmail.unread ? (
                        <>
                          <MailOpen className="h-3.5 w-3.5" />
                          Mark Read
                        </>
                      ) : (
                        <>
                          <Mail className="h-3.5 w-3.5" />
                          Mark Unread
                        </>
                      )}
                    </Button>
                    <button
                      type="button"
                      onClick={() => toggleEmailStar(selectedEmail.id)}
                      aria-label={selectedEmail.starred ? 'Remove star' : 'Star email'}
                      className="rounded-lg border border-slate-200 bg-white p-2 text-slate-400 transition-colors hover:bg-slate-50 hover:text-amber-500"
                    >
                      <Star
                        className={cn(
                          'h-4 w-4',
                          selectedEmail.starred && 'fill-amber-400 text-amber-400'
                        )}
                      />
                    </button>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Badge variant={CATEGORY_BADGE[selectedEmail.category]}>
                    {selectedEmail.category}
                  </Badge>
                  <Badge variant={PRIORITY_BADGE[selectedEmail.priority]}>
                    {selectedEmail.priority} priority
                  </Badge>
                  {activeDraft && <Badge variant="emerald">Draft saved at {activeDraft.savedAt}</Badge>}
                </div>
              </div>

              {/* Email Body */}
              <div className="border-b border-slate-100 bg-slate-50/40 px-6 py-5">
                <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
                  {selectedEmail.body}
                </p>
              </div>

              {/* Reply Composer */}
              <form onSubmit={handleSaveDraft} className="space-y-4 px-6 py-5">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Reply Composer
                  </h4>
                  <span className="text-[11px] text-slate-400">
                    Sending disabled until Gmail OAuth is connected
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <FormField label="Recipient" htmlFor="reply-to" required>
                    <TextInput
                      id="reply-to"
                      type="email"
                      value={replyTo}
                      onChange={(e) => setReplyTo(e.target.value)}
                    />
                  </FormField>
                  <FormField label="Subject" htmlFor="reply-subject" required>
                    <TextInput
                      id="reply-subject"
                      type="text"
                      value={replySubject}
                      onChange={(e) => setReplySubject(e.target.value)}
                    />
                  </FormField>
                </div>

                <FormField label="Message" htmlFor="reply-body" required error={replyError ?? undefined}>
                  <TextAreaInput
                    id="reply-body"
                    rows={4}
                    value={replyBody}
                    onChange={(e) => {
                      setReplyBody(e.target.value);
                      if (replyError) setReplyError(null);
                    }}
                    placeholder="Write your reply draft..."
                    hasError={Boolean(replyError)}
                  />
                </FormField>

                <div className="flex flex-wrap items-center justify-end gap-2.5">
                  <Button type="submit" variant="secondary" size="sm">
                    <Save className="h-3.5 w-3.5" />
                    Save Draft
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    disabled
                    title="Gmail integration is not connected in Phase 2"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Send (Demo Disabled)
                  </Button>
                </div>
              </form>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
