import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Bot, Send, UserRound, X } from 'lucide-react';
import { apiFetch } from '../api';
import { useI18n } from '../i18n';

type ChatMessage = { id: number; role: 'customer' | 'ai' | 'admin'; text: string; created_at: number; pending?: boolean; failed?: boolean };
type ChatStatus = { agent_online: boolean; ai_pending: boolean; whatsapp: string };

const TOKEN_KEY = 'msavdo_chat_token';
const SEEN_KEY = 'msavdo_chat_seen';

function chatToken(): string {
  try {
    const saved = localStorage.getItem(TOKEN_KEY);
    if (saved && /^[A-Za-z0-9_-]{24,80}$/.test(saved)) return saved;
    const token = `${crypto.randomUUID()}${crypto.randomUUID()}`.replace(/-/g, '');
    localStorage.setItem(TOKEN_KEY, token);
    return token;
  } catch {
    return `${crypto.randomUUID()}${crypto.randomUUID()}`.replace(/-/g, '');
  }
}

function hasChatHistory(): boolean {
  try { return Boolean(localStorage.getItem(SEEN_KEY)); } catch { return false; }
}

function WhatsAppIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35zM12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.57.94.95-3.48-.22-.36a9.4 9.4 0 0 1-1.44-5.02c0-5.2 4.23-9.43 9.44-9.43 2.52 0 4.89.98 6.67 2.77a9.37 9.37 0 0 1 2.76 6.67c0 5.2-4.24 9.43-9.44 9.43zm8.03-17.46A11.27 11.27 0 0 0 12.05.72C5.8.72.7 5.8.7 12.07c0 2 .52 3.95 1.52 5.67L.6 23.62l6.02-1.58a11.3 11.3 0 0 0 5.42 1.38h.01c6.25 0 11.34-5.09 11.35-11.35 0-3.03-1.18-5.88-3.32-8.03z" /></svg>;
}

/** Message text with links; links to a product of this shop open the product without leaving the page. */
function ChatText({ text, onOpenProductId }: { text: string; onOpenProductId: (id: number) => void }) {
  const parts = text.split(/(https?:\/\/[^\s<>()]+[^\s<>().,!?;:])/g);
  return <>{parts.map((part, index) => {
    if (!/^https?:\/\//.test(part)) return <React.Fragment key={index}>{part}</React.Fragment>;
    let productId = 0;
    try {
      const url = new URL(part);
      if (/(^|\.)msavdo\.shop$/.test(url.hostname) || url.origin === window.location.origin) productId = Number(url.searchParams.get('product')) || 0;
    } catch { /* not a URL */ }
    if (productId > 0) {
      return <button key={index} type="button" onClick={() => onOpenProductId(productId)} className="font-bold text-amber-700 underline underline-offset-2">открыть товар</button>;
    }
    return <a key={index} href={part} target="_blank" rel="noreferrer noopener" className="break-all font-semibold text-sky-700 underline underline-offset-2">{part}</a>;
  })}</>;
}

export function ChatWidget({ open, onClose, whatsappPhone, productId, onOpenProductId, onUnreadChange }: {
  open: boolean;
  onClose: () => void;
  whatsappPhone: string;
  productId?: number;
  onOpenProductId: (id: number) => void;
  onUnreadChange?: (count: number) => void;
}) {
  const { t } = useI18n();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState<ChatStatus>({ agent_online: false, ai_pending: false, whatsapp: whatsappPhone });
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const tokenRef = useRef('');
  const lastIdRef = useRef(0);
  const listRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const [active, setActive] = useState(() => hasChatHistory());

  const token = () => (tokenRef.current ||= chatToken());

  const poll = useCallback(async () => {
    try {
      const response = await apiFetch(`/api/chat/messages?after=${lastIdRef.current}`, { headers: { 'X-Chat-Token': token() }, credentials: 'omit' });
      if (!response.ok) return;
      const data = await response.json() as ChatStatus & { messages?: ChatMessage[] };
      const incoming = Array.isArray(data.messages) ? data.messages : [];
      if (incoming.length) {
        lastIdRef.current = Math.max(lastIdRef.current, ...incoming.map((message) => message.id));
        setMessages((current) => {
          const known = new Set(current.filter((message) => !message.pending).map((message) => message.id));
          const fresh = incoming.filter((message) => !known.has(message.id));
          // A message sent from this tab arrives again from the server: the optimistic copy is replaced.
          const withoutEchoed = current.filter((message) => !message.pending || !fresh.some((item) => item.role === 'customer' && item.text === message.text));
          return [...withoutEchoed, ...fresh];
        });
      }
      setStatus({ agent_online: Boolean(data.agent_online), ai_pending: Boolean(data.ai_pending), whatsapp: data.whatsapp || whatsappPhone });
    } catch { /* offline: the next poll tries again */ }
  }, [whatsappPhone]);

  // Open: every 2.5 s. Closed but a conversation exists: every 25 s, for the unread badge.
  useEffect(() => {
    if (!open && !active) return;
    void poll();
    const timer = window.setInterval(() => { if (document.visibilityState === 'visible') void poll(); }, open ? 2500 : 25_000);
    return () => window.clearInterval(timer);
  }, [open, active, poll]);

  useEffect(() => {
    const replies = messages.filter((message) => message.role !== 'customer' && !message.pending);
    const lastReplyId = replies.length ? replies[replies.length - 1].id : 0;
    if (open) {
      try { if (lastReplyId || messages.length) localStorage.setItem(SEEN_KEY, String(lastReplyId)); } catch { /* storage off */ }
      onUnreadChange?.(0);
      return;
    }
    let seen = 0;
    try { seen = Number(localStorage.getItem(SEEN_KEY)) || 0; } catch { /* storage off */ }
    onUnreadChange?.(replies.filter((message) => message.id > seen).length);
  }, [messages, open, onUnreadChange]);

  useEffect(() => {
    if (!open) return;
    const list = listRef.current;
    if (list) list.scrollTo({ top: list.scrollHeight, behavior: 'smooth' });
  }, [messages.length, status.ai_pending, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    const focusTimer = window.setTimeout(() => { if (window.matchMedia('(min-width: 768px)').matches) inputRef.current?.focus(); }, 120);
    return () => { window.removeEventListener('keydown', onKey); window.clearTimeout(focusTimer); };
  }, [open, onClose]);

  const send = async (raw: string) => {
    const text = raw.trim().slice(0, 1000);
    if (!text || sending) return;
    setSending(true);
    setError('');
    const tempId = -Date.now();
    setMessages((current) => [...current, { id: tempId, role: 'customer', text, created_at: Date.now(), pending: true }]);
    setDraft('');
    try {
      const response = await apiFetch('/api/chat/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Chat-Token': token() },
        credentials: 'omit',
        body: JSON.stringify({ text, product_id: productId || undefined }),
      });
      const data = await response.json().catch(() => ({})) as ChatStatus & { message?: ChatMessage; error?: string };
      if (!response.ok || !data.message) throw new Error(data.error || t('chatSendError'));
      const saved = data.message;
      lastIdRef.current = Math.max(lastIdRef.current, saved.id);
      setMessages((current) => current.map((message) => message.id === tempId ? saved : message));
      setStatus((current) => ({ ...current, agent_online: Boolean(data.agent_online), ai_pending: Boolean(data.ai_pending) }));
      if (!active) { setActive(true); try { localStorage.setItem(SEEN_KEY, '0'); } catch { /* storage off */ } }
    } catch (sendError) {
      setMessages((current) => current.filter((message) => message.id !== tempId));
      setDraft(text);
      setError(sendError instanceof Error ? sendError.message : t('chatSendError'));
    } finally {
      setSending(false);
    }
  };

  if (!open) return null;
  const phone = (status.whatsapp || whatsappPhone).replace(/[^0-9]/g, '');
  const lastCustomer = [...messages].reverse().find((message) => message.role === 'customer');
  const whatsappUrl = `https://wa.me/${phone}?text=${encodeURIComponent(lastCustomer ? `Ассаламу алайкум! ${lastCustomer.text.slice(0, 300)}` : 'Ассаламу алайкум!')}`;

  return <div className="fixed inset-0 z-[70] md:inset-auto md:bottom-24 md:left-6" role="dialog" aria-modal="true" aria-label={t('chatTitle')}>
    <button type="button" aria-label={t('close')} onClick={onClose} className="absolute inset-0 bg-black/40 md:hidden" />
    <div className="anim-sheet-up absolute inset-x-0 bottom-0 flex h-[86dvh] flex-col overflow-hidden rounded-t-3xl bg-slate-50 shadow-2xl md:relative md:h-[600px] md:max-h-[calc(100dvh-8rem)] md:w-[390px] md:rounded-3xl md:ring-1 md:ring-black/10">
      <header className="flex items-center gap-3 bg-zinc-950 px-4 pb-3 pt-4 text-white">
        <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f4c542] text-black">
          <Bot className="h-5 w-5" aria-hidden="true" />
          <span className={`absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full ring-2 ring-zinc-950 ${status.agent_online ? 'bg-emerald-400' : 'bg-zinc-500'}`} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-extrabold">{t('chatTitle')}</p>
          <p className="truncate text-[11px] text-zinc-300">{status.agent_online ? t('chatOnline') : t('chatOffline')}</p>
        </div>
        <a href={whatsappUrl} target="_blank" rel="noreferrer" aria-label={t('chatOpenWhatsApp')} title={t('chatOpenWhatsApp')} className="flex h-10 w-10 items-center justify-center rounded-full bg-[#25D366] text-white transition hover:brightness-110 active:scale-95">
          <WhatsAppIcon />
        </a>
        <button type="button" onClick={onClose} aria-label={t('close')} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20">
          <X className="h-5 w-5" />
        </button>
      </header>

      <div ref={listRef} className="flex-1 space-y-2.5 overflow-y-auto overscroll-contain px-3 py-4" aria-live="polite">
        <div className="flex gap-2">
          <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#f4c542] text-black"><Bot className="h-4 w-4" aria-hidden="true" /></div>
          <div className="max-w-[82%] rounded-2xl rounded-tl-md bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-800 shadow-sm ring-1 ring-black/5">{t('chatGreeting')}</div>
        </div>
        {messages.length === 0 && <div className="flex flex-wrap gap-2 pl-9">
          {[t('chatQuick1'), t('chatQuick2'), t('chatQuick3')].map((quick) => <button key={quick} type="button" onClick={() => void send(quick)} className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900 transition hover:bg-amber-100">{quick}</button>)}
        </div>}
        {messages.map((message) => message.role === 'customer'
          ? <div key={message.id} className="flex justify-end">
            <div className={`max-w-[82%] whitespace-pre-wrap break-words rounded-2xl rounded-tr-md bg-[#f4c542] px-3.5 py-2.5 text-sm leading-relaxed text-black shadow-sm ${message.pending ? 'opacity-60' : ''}`}>{message.text}</div>
          </div>
          : <div key={message.id} className="flex gap-2">
            <div className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${message.role === 'admin' ? 'bg-emerald-600 text-white' : 'bg-[#f4c542] text-black'}`}>{message.role === 'admin' ? <UserRound className="h-4 w-4" aria-hidden="true" /> : <Bot className="h-4 w-4" aria-hidden="true" />}</div>
            <div className="max-w-[82%]">
              <p className="mb-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-400">{message.role === 'admin' ? t('chatAdminLabel') : t('chatAiLabel')}</p>
              <div className="whitespace-pre-wrap break-words rounded-2xl rounded-tl-md bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-800 shadow-sm ring-1 ring-black/5"><ChatText text={message.text} onOpenProductId={(id) => { onOpenProductId(id); onClose(); }} /></div>
            </div>
          </div>)}
        {status.ai_pending && <div className="flex items-center gap-2 pl-9 text-xs font-semibold text-slate-500">
          <span className="flex gap-1"><span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400" /><span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:120ms]" /><span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:240ms]" /></span>
          {t('chatTyping')}
        </div>}
        {!status.agent_online && messages.length > 0 && messages[messages.length - 1].role === 'customer' && <div className="mx-auto max-w-[90%] rounded-2xl bg-emerald-50 px-3.5 py-2.5 text-center text-xs leading-relaxed text-emerald-900 ring-1 ring-emerald-200">
          {t('chatOffline')}. <a href={whatsappUrl} target="_blank" rel="noreferrer" className="font-bold underline">{t('chatOpenWhatsApp')}</a>
        </div>}
      </div>

      {error && <p className="px-4 pb-1 text-xs font-semibold text-rose-600">{error}</p>}
      <form className="flex items-end gap-2 border-t border-slate-200 bg-white px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2.5" onSubmit={(event) => { event.preventDefault(); void send(draft); }}>
        <textarea
          ref={inputRef}
          value={draft}
          onChange={(event) => setDraft(event.target.value.slice(0, 1000))}
          onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); void send(draft); } }}
          rows={1}
          placeholder={t('chatPlaceholder')}
          aria-label={t('chatPlaceholder')}
          className="max-h-32 min-h-11 flex-1 resize-none rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base leading-snug text-slate-900 outline-none focus:border-amber-400 focus:bg-white focus:ring-2 focus:ring-amber-200 md:text-sm"
        />
        <button type="submit" disabled={!draft.trim() || sending} aria-label={t('chatSend')} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-zinc-950 text-[#f4c542] transition enabled:hover:bg-zinc-800 enabled:active:scale-95 disabled:opacity-40">
          <Send className="h-5 w-5" />
        </button>
      </form>
    </div>
  </div>;
}
