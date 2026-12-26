'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2, Coins, ExternalLink, Loader2, MapPin, Send, X } from 'lucide-react';
import { SignedPreviewButton } from '@/components/ui/SignedPreviewButton';
import { createClient } from '@/lib/supabase/client';

interface MsgItem {
  id: string;
  sender_id: string;
  body: string;
  created_at: string;
  profiles?: { full_name: string; role: string } | null;
}

interface RepairCenter {
  name: string;
  city: string;
  country: string;
  pin_code: string;
  address: string;
  phone: string;
  maps_url: string;
}

interface RequestDetailProps {
  requestId: string;
  requestOwnerId: string;
  ownerName: string;
  isViewerAdmin: boolean;
  title: string;
  productTopic: string;
  description: string;
  status: string;
  city: string;
  pinCode: string;
  country: string;
  quotedTokens: number | null;
  heldTokens: number;
  resolutionNote: string;
  attachmentPath: string | null;
  repairCenter: RepairCenter | null;
  userBalance: number;
  currentUserId: string;
  initialMessages: MsgItem[];
}

function mergeMessages(existing: MsgItem[], incoming: MsgItem[]): MsgItem[] {
  const byId = new Map<string, MsgItem>();
  for (const m of existing) byId.set(m.id, m);
  for (const m of incoming) {
    const prev = byId.get(m.id);
    byId.set(m.id, prev ? { ...prev, ...m, profiles: m.profiles || prev.profiles } : m);
  }
  return Array.from(byId.values()).sort(
    (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
  );
}

export function RequestThreadClient(props: RequestDetailProps) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const prevCountRef = useRef<number>(props.initialMessages.length);

  const [messages, setMessages] = useState<MsgItem[]>(props.initialMessages);
  const [status, setStatus] = useState<string>(props.status);
  const [msgText, setMsgText] = useState('');
  const [sending, setSending] = useState(false);
  const [quoteBusy, setQuoteBusy] = useState(false);
  const [actionBusy, setActionBusy] = useState<'finish' | 'close' | null>(null);
  const [realtimeLive, setRealtimeLive] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string; lowBalance?: boolean } | null>(null);

  useEffect(() => {
    setStatus(props.status);
  }, [props.status]);

  const isClosed =
    status === 'completed' ||
    status === 'cancelled' ||
    status === 'rejected' ||
    status === 'hardware_referred';

  const scrollToBottom = useCallback((smooth = true) => {
    const el = scrollContainerRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: smooth ? 'smooth' : 'auto' });
  }, []);

  // Scroll to newest message on initial load and whenever a message arrives
  useEffect(() => {
    if (messages.length > 0) {
      const isInitial = messages.length === prevCountRef.current;
      scrollToBottom(!isInitial);
    }
    prevCountRef.current = messages.length;
  }, [messages.length, scrollToBottom]);

  const fetchLatestMessages = useCallback(async () => {
    if (typeof document !== 'undefined' && document.hidden) return;
    try {
      const res = await fetch(`/api/requests/${props.requestId}/messages`, {
        cache: 'no-store',
      });
      if (!res.ok) return;
      const data = (await res.json()) as { messages?: MsgItem[]; status?: string | null };
      if (Array.isArray(data.messages)) {
        setMessages((prev) => mergeMessages(prev, data.messages!));
      }
      if (data.status) {
        setStatus((prev) => (prev === data.status ? prev : data.status!));
      }
    } catch {
      // Ignore transient poll errors; next tick will retry
    }
  }, [props.requestId]);

  // Primary: Supabase Realtime (instant WebSocket push)
  useEffect(() => {
    const channel = supabase
      .channel(`request-thread-${props.requestId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'request_messages',
          filter: `request_id=eq.${props.requestId}`,
        },
        (payload) => {
          const row = payload.new as {
            id: string;
            sender_id: string;
            body: string;
            created_at: string;
          };
          if (!row?.id) return;
          const isOwnerSender = row.sender_id === props.requestOwnerId;
          const profileHint =
            row.sender_id === props.currentUserId
              ? { full_name: 'You', role: props.isViewerAdmin ? 'admin' : 'user' }
              : isOwnerSender
              ? { full_name: props.ownerName || 'User', role: 'user' }
              : { full_name: 'Support Team', role: 'admin' };

          setMessages((prev) =>
            mergeMessages(prev, [
              {
                id: row.id,
                sender_id: row.sender_id,
                body: row.body,
                created_at: row.created_at,
                profiles: profileHint,
              },
            ])
          );
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'service_requests',
          filter: `id=eq.${props.requestId}`,
        },
        (payload) => {
          const updated = payload.new as { status?: string };
          if (updated?.status) setStatus(updated.status);
          router.refresh();
        }
      )
      .subscribe((status) => {
        setRealtimeLive(status === 'SUBSCRIBED');
      });

    return () => {
      setRealtimeLive(false);
      void supabase.removeChannel(channel);
    };
  }, [
    supabase,
    props.requestId,
    props.requestOwnerId,
    props.ownerName,
    props.currentUserId,
    props.isViewerAdmin,
    router,
  ]);

  // Fallback: Lightweight 3s auto-sync when Realtime isn't active yet + tab-focus refresh
  useEffect(() => {
    const onFocus = () => {
      void fetchLatestMessages();
    };
    const onVisibility = () => {
      if (!document.hidden) void fetchLatestMessages();
    };

    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);

    // Poll every 3s when WebSocket isn't subscribed, or every 8s safety net (keeps mobile status in sync)
    const intervalMs = realtimeLive ? 8_000 : 3_000;
    const timer = window.setInterval(() => {
      void fetchLatestMessages();
    }, intervalMs);

    return () => {
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
      window.clearInterval(timer);
    };
  }, [realtimeLive, fetchLatestMessages]);

  const handleQuote = async (action: 'accept' | 'reject') => {
    setFeedback(null);
    setQuoteBusy(true);
    try {
      const res = await fetch(`/api/requests/${props.requestId}/quote-action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: 'err',
          msg: data.error || 'Could not update quote.',
          lowBalance: Boolean(data.lowBalance),
        });
      } else {
        setFeedback({
          type: 'ok',
          msg:
            action === 'accept'
              ? 'Quote accepted! Tokens are now held safely until completion.'
              : 'Quote rejected.',
        });
        router.refresh();
      }
    } catch {
      setFeedback({ type: 'err', msg: 'Network error.' });
    } finally {
      setQuoteBusy(false);
    }
  };

  const handleRequestClose = async (kind: 'finish' | 'close') => {
    setFeedback(null);

    const confirmText =
      kind === 'finish'
        ? 'Finish this request and deduct 10 coins from the user?'
        : props.isViewerAdmin
        ? 'Close this request without charging any coins?'
        : 'Are you sure you want to close this request?';

    if (!window.confirm(confirmText)) return;

    setActionBusy(kind);
    try {
      let res: Response;
      if (props.isViewerAdmin) {
        res = await fetch('/api/admin/requests/action', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: kind === 'finish' ? 'deduct_10' : 'cancel',
            requestId: props.requestId,
          }),
        });
      } else {
        res = await fetch(`/api/requests/${props.requestId}/close`, {
          method: 'POST',
        });
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.currentStatus) setStatus(data.currentStatus);
        setFeedback({ type: 'err', msg: data.error || 'Could not update request.' });
      } else {
        const nextStatus = data.status || (kind === 'finish' ? 'completed' : 'cancelled');
        setStatus(nextStatus);
        setFeedback({
          type: 'ok',
          msg: data.alreadyClosed
            ? `This request is already ${String(nextStatus).replace('_', ' ')}.`
            : kind === 'finish'
            ? 'Request finished and 10 coins deducted.'
            : 'Request closed.',
        });
        router.refresh();
      }
    } catch {
      setFeedback({ type: 'err', msg: 'Network error.' });
    } finally {
      setActionBusy(null);
    }
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgText.trim() || sending) return;
    setSending(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/requests/${props.requestId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body: msgText.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', msg: data.error || 'Could not send message.' });
      } else {
        setMessages((prev) =>
          mergeMessages(prev, [
            {
              ...data.message,
              profiles: { full_name: 'You', role: props.isViewerAdmin ? 'admin' : 'user' },
            },
          ])
        );
        setMsgText('');
      }
    } catch {
      setFeedback({ type: 'err', msg: 'Network error.' });
    } finally {
      setSending(false);
    }
  };

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `computer hardware repair center ${props.city} ${props.pinCode} ${props.country}`.trim()
  )}`;

  const getSenderLabel = (m: MsgItem, mine: boolean) => {
    if (mine) return 'You';
    if (m.profiles?.role === 'admin') return 'Support Team';
    if (m.sender_id === props.requestOwnerId) return m.profiles?.full_name || props.ownerName || 'User';
    return m.profiles?.full_name || 'Support Team';
  };

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          role="alert"
          className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium ${
            feedback.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          <span>{feedback.msg}</span>
          {feedback.lowBalance && (
            <Link href="/dashboard/buy-tokens" className="btn btn-primary btn-sm">
              <Coins size={14} /> Buy Tokens
            </Link>
          )}
        </div>
      )}

      {/* Request Summary */}
      <div className="rounded-2xl border border-[var(--border)] bg-white p-6 shadow-xs">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="badge badge-category uppercase">{status.replace('_', ' ')}</span>
            {props.productTopic && <span className="badge badge-info">{props.productTopic}</span>}
            {props.heldTokens > 0 && (
              <span className="badge border border-amber-200 bg-amber-50 font-mono text-amber-800">
                {props.heldTokens} tokens held
              </span>
            )}
          </div>

          {!isClosed && (
            <div className="flex flex-wrap items-center gap-2">
              {props.isViewerAdmin ? (
                <>
                  <button
                    type="button"
                    disabled={actionBusy !== null}
                    onClick={() => handleRequestClose('finish')}
                    className="btn btn-primary btn-sm"
                  >
                    {actionBusy === 'finish' ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <CheckCircle2 size={15} />
                    )}
                    Finish (Cut 10 Coins)
                  </button>
                  <button
                    type="button"
                    disabled={actionBusy !== null}
                    onClick={() => handleRequestClose('close')}
                    className="btn btn-outline btn-sm"
                  >
                    {actionBusy === 'close' ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <X size={15} />
                    )}
                    Close
                  </button>
                </>
              ) : (
                (status === 'submitted' || status === 'quoted') && (
                  <button
                    type="button"
                    disabled={actionBusy !== null}
                    onClick={() => handleRequestClose('close')}
                    className="btn btn-outline btn-sm"
                  >
                    {actionBusy === 'close' ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <X size={15} />
                    )}
                    Close Request
                  </button>
                )
              )}
            </div>
          )}
        </div>
        <h1 className="m-0 mb-2 text-2xl font-extrabold text-[var(--navy-950)]">{props.title}</h1>
        <p className="m-0 mb-4 whitespace-pre-line text-sm leading-relaxed text-[var(--body)]">
          {props.description}
        </p>
        <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--muted)]">
          {(props.city || props.pinCode) && (
            <span>Location: {props.city} {props.pinCode} {props.country}</span>
          )}
          {props.attachmentPath && (
            <SignedPreviewButton bucket="request-attachments" path={props.attachmentPath} label="View Attachment" />
          )}
        </div>
      </div>

      {/* Quote Decision Banner */}
      {status === 'quoted' && props.quotedTokens && (
        <div className="rounded-2xl border border-[#DCEBFA] bg-[var(--blue-50)] p-6">
          <div className="mb-1 text-xs font-bold tracking-wider text-[var(--blue-600)] uppercase">
            Token Quote Ready
          </div>
          <h2 className="m-0 mb-2 text-xl font-extrabold text-[var(--navy-950)]">
            {props.quotedTokens} Tokens to Resolve Online
          </h2>
          {props.resolutionNote && (
            <p className="m-0 mb-4 text-sm text-[var(--body)]">{props.resolutionNote}</p>
          )}
          <p className="m-0 mb-4 text-xs text-[var(--muted)]">
            Your available balance: <strong className="font-mono text-[var(--navy-950)]">{props.userBalance}</strong> tokens.
            Tokens are held on accept, deducted on completion, and refunded if cancelled or hardware-referred.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={quoteBusy}
              onClick={() => handleQuote('accept')}
              className="btn btn-primary btn-sm"
            >
              {quoteBusy ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={15} />}
              Accept Quote &amp; Hold Tokens
            </button>
            <button
              type="button"
              disabled={quoteBusy}
              onClick={() => handleQuote('reject')}
              className="btn btn-outline btn-sm"
            >
              <X size={15} /> Reject Quote
            </button>
            {props.userBalance < props.quotedTokens && (
              <Link href="/dashboard/buy-tokens" className="btn btn-navy btn-sm">
                <Coins size={15} /> Buy Tokens First
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Hardware Referral Banner */}
      {status === 'hardware_referred' && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
          <div className="mb-1 flex items-center gap-1.5 text-xs font-bold tracking-wider text-emerald-800 uppercase">
            <MapPin size={14} /> Physical Hardware Referral · 0 Tokens Charged
          </div>
          {props.resolutionNote && (
            <p className="m-0 mb-4 text-sm text-emerald-900">{props.resolutionNote}</p>
          )}
          {props.repairCenter ? (
            <div className="rounded-xl border border-emerald-200 bg-white p-4 text-sm">
              <strong className="block text-[var(--navy-950)]">{props.repairCenter.name}</strong>
              <span className="text-[var(--muted)]">
                {props.repairCenter.address}, {props.repairCenter.city} {props.repairCenter.pin_code}
              </span>
              {props.repairCenter.phone && (
                <div className="mt-1 font-mono text-xs text-[var(--body)]">{props.repairCenter.phone}</div>
              )}
              <a
                href={props.repairCenter.maps_url || mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary btn-sm mt-3"
              >
                Open in Google Maps <ExternalLink size={14} />
              </a>
            </div>
          ) : (
            <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
              Search Repair Centers on Google Maps <ExternalLink size={14} />
            </a>
          )}
        </div>
      )}

      {/* Message Thread */}
      <div className="rounded-2xl border border-[var(--border)] bg-white p-6 shadow-xs">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="m-0 text-lg font-extrabold text-[var(--navy-950)]">Message Thread</h2>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
              realtimeLive
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]'
            }`}
            title={
              realtimeLive
                ? 'Connected to live real-time chat'
                : 'Auto-syncing every 3 seconds without refresh'
            }
          >
            <span
              className={`h-2 w-2 rounded-full ${
                realtimeLive ? 'animate-pulse bg-emerald-500' : 'bg-sky-500'
              }`}
            />
            {realtimeLive ? 'Live' : 'Auto-sync'}
          </span>
        </div>

        <div
          ref={scrollContainerRef}
          className="mb-5 flex max-h-[420px] flex-col gap-3 overflow-y-auto pr-1"
        >
          {messages.length === 0 ? (
            <p className="m-0 rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-[var(--muted)]">
              No messages yet. Add any extra details or questions below.
            </p>
          ) : (
            messages.map((m) => {
              const mine = m.sender_id === props.currentUserId;
              return (
                <div
                  key={m.id}
                  className={`max-w-[85%] rounded-xl px-4 py-3 text-sm ${
                    mine
                      ? 'self-end bg-[var(--navy-900)] text-white'
                      : 'self-start border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)]'
                  }`}
                >
                  <div className={`mb-1 text-[11px] font-semibold ${mine ? 'text-sky-200' : 'text-[var(--blue-600)]'}`}>
                    {getSenderLabel(m, mine)} · {new Date(m.created_at).toLocaleString()}
                  </div>
                  <div className="whitespace-pre-line">{m.body}</div>
                </div>
              );
            })
          )}
        </div>

        {isClosed ? (
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-center text-sm font-medium text-[var(--muted)]">
            This request is <strong className="uppercase text-[var(--navy-950)]">{status.replace('_', ' ')}</strong>.
            {props.isViewerAdmin ? ' Chat is now closed.' : ' Submit a new request if you need more help.'}
          </div>
        ) : (
          <form onSubmit={sendMessage} className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={msgText}
              onChange={(e) => setMsgText(e.target.value)}
              placeholder="Write a reply..."
              className="min-h-[44px] flex-1 rounded-lg border border-slate-300 px-3.5 text-sm outline-none focus:border-[var(--blue-600)]"
            />
            <button type="submit" disabled={sending || !msgText.trim()} className="btn btn-primary btn-sm">
              {sending ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
              Send
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
