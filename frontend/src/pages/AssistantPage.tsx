import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Bot,
  Info,
  Send,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { LoadingState } from '@/components/common/LoadingState';
import { PageHeader } from '@/components/common/PageHeader';
import { ASSISTANT_SUGGESTED_PROMPTS } from '@/data/sampleDashboard';
import { useNotification } from '@/context/NotificationContext';
import type { ChatMessage } from '@/types/dashboard';
import { getCurrentTimestampLabel } from '@/utils/format';

const INITIAL_NOTICE_MESSAGE: ChatMessage = {
  id: 'sys-welcome',
  role: 'system_notice',
  content:
    'Welcome to the Synapse AI Assistant interface. AI execution (Google Gemini API, LangChain, and LangGraph) will be connected in Phase 3. You can test submitting prompts and reviewing the chat workflow here, though no live tasks or AI responses are executed yet.',
  timestamp: 'Phase 2 Preview',
};

export function AssistantPage() {
  const { notify } = useNotification();
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_NOTICE_MESSAGE]);
  const [input, setInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [inputError, setInputError] = useState<string | null>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSubmitting]);

  const submitPrompt = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) {
      setInputError('Please enter a command or select a suggested prompt.');
      return;
    }

    setInputError(null);
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: getCurrentTimestampLabel(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsSubmitting(true);

    window.setTimeout(() => {
      const systemReply: ChatMessage = {
        id: `sys-${Date.now()}`,
        role: 'system_notice',
        content:
          'Phase 2 UI notice: Your instruction was logged in this local preview chat only. AI agent execution is not connected yet and will be enabled in Phase 3.',
        timestamp: getCurrentTimestampLabel(),
      };
      setMessages((prev) => [...prev, systemReply]);
      setIsSubmitting(false);
    }, 450);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (isSubmitting) return;
    submitPrompt(input);
  };

  const handleClearChat = () => {
    setMessages([INITIAL_NOTICE_MESSAGE]);
    setInputError(null);
    notify('Chat cleared', 'Message history has been reset.', 'info');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="AI Assistant"
        badge="Phase 3 pending"
        badgeVariant="blue"
        description="Manager Agent chat interface for instructing Synapse across emails, invoices, and meetings."
        actions={
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setConfirmClearOpen(true)}
            disabled={messages.length <= 1}
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear Chat
          </Button>
        }
      />

      <div className="flex items-start gap-3 rounded-xl border border-blue-200/80 bg-blue-50/70 px-4 py-3 text-xs text-blue-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
        <p className="leading-relaxed">
          <span className="font-semibold">UI Preview Only:</span> No Gemini API, LangChain, or
          LangGraph agents are connected in Phase 2. Submitted commands do not trigger fake AI
          answers or execute external actions.
        </p>
      </div>

      <Card className="flex h-[calc(100vh-19rem)] min-h-[480px] flex-col overflow-hidden">
        {/* Chat Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">Synapse Manager Agent</p>
              <p className="text-[11px] text-slate-500">Not connected · UI workflow ready</p>
            </div>
          </div>
          <Badge variant="amber">Offline</Badge>
        </div>

        {/* Message History */}
        <div className="flex-1 space-y-4 overflow-y-auto bg-slate-50/40 px-5 py-5">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex items-start gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600 ring-1 ring-inset ring-blue-100">
                    {msg.isError ? (
                      <AlertCircle className="h-4 w-4 text-rose-600" />
                    ) : (
                      <Bot className="h-4 w-4" />
                    )}
                  </div>
                )}

                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed sm:max-w-[70%] ${
                    isUser
                      ? 'bg-blue-600 text-white shadow-sm'
                      : msg.isError
                        ? 'border border-rose-200 bg-rose-50 text-rose-800'
                        : 'border border-slate-200/80 bg-white text-slate-700 shadow-soft'
                  }`}
                >
                  {!isUser && (
                    <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      System Notice
                    </p>
                  )}
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                  <p
                    className={`mt-1.5 text-[11px] ${
                      isUser ? 'text-blue-100' : 'text-slate-400'
                    }`}
                  >
                    {msg.timestamp}
                  </p>
                </div>

                {isUser && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-600">
                    <User className="h-4 w-4" />
                  </div>
                )}
              </div>
            );
          })}

          {isSubmitting && (
            <div className="flex justify-start">
              <div className="rounded-2xl border border-slate-200/80 bg-white px-2 shadow-soft">
                <LoadingState label="Recording preview prompt..." />
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Suggested Prompts + Input */}
        <div className="border-t border-slate-100 bg-white px-5 py-4">
          <div className="mb-3 flex flex-wrap gap-2">
            {ASSISTANT_SUGGESTED_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={isSubmitting}
                onClick={() => submitPrompt(prompt)}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs text-slate-600 transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex items-start gap-2.5">
            <div className="flex-1">
              <input
                type="text"
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  if (inputError) setInputError(null);
                }}
                placeholder="Type an instruction for Synapse..."
                aria-label="Assistant chat message"
                className="w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
              {inputError && (
                <p className="mt-1 text-xs text-rose-600" role="alert">
                  {inputError}
                </p>
              )}
            </div>
            <Button type="submit" disabled={isSubmitting} className="shrink-0 py-2.5">
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">Send</span>
            </Button>
          </form>
        </div>
      </Card>

      <ConfirmDialog
        open={confirmClearOpen}
        onClose={() => setConfirmClearOpen(false)}
        onConfirm={handleClearChat}
        title="Clear chat history?"
        message="This will remove all local preview messages in this conversation and reset the welcome notice."
        confirmLabel="Clear chat"
      />
    </div>
  );
}
