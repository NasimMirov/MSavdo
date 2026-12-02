import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, CircleHelp, ChevronRight, LifeBuoy, Menu, MessageSquare, Moon, PackagePlus, Send, Sun, Video, X } from 'lucide-react';
import { apiFetch } from '../api';
import { useI18n } from '../i18n';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate?: (destination: 'rules' | 'faq' | 'video') => void;
}

type FeedbackMode = 'suggestion' | 'product' | 'error';

export function SettingsModal({ isOpen, onClose, onNavigate }: SettingsModalProps) {
  const { language, setLanguage, theme, setTheme, t } = useI18n();
  const [productWish, setProductWish] = useState('');
  const [suggestion, setSuggestion] = useState('');
  const [errorReport, setErrorReport] = useState('');
  const [feedbackMode, setFeedbackMode] = useState<FeedbackMode>('suggestion');
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<'success' | 'error' | 'required' | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), select:not([disabled]), textarea:not([disabled])',
        ));
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && (document.activeElement === first || !dialogRef.current.contains(document.activeElement))) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && (document.activeElement === last || !dialogRef.current.contains(document.activeElement))) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      previousFocus?.focus();
    };
  }, [isOpen, onClose]);

  const setMode = (mode: FeedbackMode) => {
    setFeedbackMode(mode);
    setStatus(null);
  };

  const valueForMode = feedbackMode === 'suggestion' ? suggestion : feedbackMode === 'product' ? productWish : errorReport;
  const setValueForMode = (value: string) => {
    if (feedbackMode === 'suggestion') setSuggestion(value);
    else if (feedbackMode === 'product') setProductWish(value);
    else setErrorReport(value);
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!valueForMode.trim()) {
      setStatus('required');
      return;
    }
    setSending(true);
    setStatus(null);
    try {
      const response = await apiFetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product_wish: productWish.trim(),
          suggestion: suggestion.trim(),
          error_report: errorReport.trim(),
        }),
      });
      if (!response.ok) throw new Error(`Feedback request failed: ${response.status}`);
      setProductWish('');
      setSuggestion('');
      setErrorReport('');
      setStatus('success');
    } catch (error) {
      console.error('[Feedback]', error);
      setStatus('error');
    } finally {
      setSending(false);
    }
  };

  const feedbackActions: Array<{ mode: FeedbackMode; icon: React.ReactNode; title: string; description: string }> = [
    { mode: 'suggestion', icon: <MessageSquare className="h-4 w-4" />, title: t('menuFeedback'), description: t('projectSuggestion') },
    { mode: 'product', icon: <PackagePlus className="h-4 w-4" />, title: t('menuProductWish'), description: t('productWish') },
    { mode: 'error', icon: <AlertTriangle className="h-4 w-4" />, title: t('errorReport'), description: t('errorReportPlaceholder') },
  ];

  if (!isOpen) return null;

  const navItems = [
    { destination: 'video' as const, icon: <Video className="h-4 w-4" />, label: t('menuVideoFeed') },
    { destination: 'faq' as const, icon: <CircleHelp className="h-4 w-4" />, label: t('menuFaq') },
    { destination: 'rules' as const, icon: <Menu className="h-4 w-4" />, label: t('menuRules') },
  ];

  return (
    <div className="anim-fade fixed inset-0 z-[100] flex justify-end overscroll-contain bg-black/55" onClick={onClose}>
      <section ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="settings-title" onClick={(event) => event.stopPropagation()}
        className="menu-photo anim-sheet-right flex h-[100dvh] w-[min(100%,26rem)] flex-col overflow-hidden text-white shadow-[-20px_0_60px_-20px_rgba(0,0,0,0.8)] sm:border-l sm:border-[#f4c542]/30">
        <div className="flex shrink-0 items-center justify-between gap-4 px-5 pb-4 pt-[max(1.25rem,env(safe-area-inset-top))]">
          <div className="flex items-center gap-3">
            <img src="/msavdo-logo.webp" alt="" width="40" height="40" className="h-10 w-10 rounded-xl border border-[#f4c542]/60 object-cover" />
            <div>
              <h2 id="settings-title" className="text-lg font-extrabold leading-tight tracking-tight text-white">{t('settingsTitle')}</h2>
              <p className="text-xs text-[#f4c542]">M.Savdo</p>
            </div>
          </div>
          <button ref={closeRef} type="button" onClick={onClose} aria-label={t('close')}
            className="rounded-full border border-white/20 p-2 text-white/80 transition hover:border-[#f4c542] hover:text-[#f4c542]"><X className="h-5 w-5" /></button>
        </div>

        <div className="min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
          <nav aria-label={t('settingsTitle')} className="space-y-1.5">
            {navItems.map((item, index) => (
              <button key={item.destination} type="button" onClick={() => onNavigate?.(item.destination)}
                style={{ animationDelay: `${80 + index * 60}ms` }}
                className="anim-rise group flex min-h-12 w-full items-center gap-3 rounded-xl border border-white/10 bg-black/35 px-3.5 text-left text-sm font-semibold text-white transition hover:border-[#f4c542]/70 hover:bg-black/55 active:scale-[0.99]">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f4c542] text-black">{item.icon}</span>
                <span className="flex-1">{item.label}</span>
                <ChevronRight className="h-4 w-4 text-white/50 transition group-hover:translate-x-0.5 group-hover:text-[#f4c542]" />
              </button>
            ))}
          </nav>

          <section aria-labelledby="settings-appearance" className="space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              <h3 id="settings-appearance" className="text-sm font-bold text-white">{t('appearance')}</h3>
              <label className="text-xs font-medium">
                <span className="sr-only">{t('language')}</span>
                <select value={language} onChange={(event) => setLanguage(event.target.value as typeof language)}
                  className="menu-field rounded-lg border border-white/20 px-2 py-1.5 text-xs">
                  <option value="ru">Русский</option><option value="tg">Тоҷикӣ</option><option value="en">English</option>
                </select>
              </label>
            </div>
            <div className="grid grid-cols-3 gap-1 rounded-xl border border-white/15 bg-black/40 p-1">
              {(['system', 'light', 'dark'] as const).map((option) => (
                <button key={option} type="button" onClick={() => setTheme(option)} aria-pressed={theme === option}
                  className={`flex min-w-0 items-center justify-center gap-1 rounded-lg px-1.5 py-2 text-[11px] font-semibold transition ${theme === option ? 'bg-[#f4c542] text-black shadow' : 'text-white/75 hover:text-white'}`}>
                  {option === 'system' ? <Menu className="h-3.5 w-3.5" /> : option === 'light' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                  <span className="truncate">{option === 'system' ? t('systemTheme') : option === 'light' ? t('lightTheme') : t('darkTheme')}</span>
                </button>
              ))}
            </div>
          </section>

          <section aria-labelledby="settings-feedback-title" className="space-y-2.5">
            <div className="flex items-center gap-2">
              <LifeBuoy className="h-4 w-4 text-[#f4c542]" />
              <h3 id="settings-feedback-title" className="text-sm font-bold text-white">{t('feedbackHint')}</h3>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {feedbackActions.map((action) => (
                <button key={action.mode} type="button" onClick={() => setMode(action.mode)} aria-pressed={feedbackMode === action.mode}
                  className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition ${feedbackMode === action.mode ? 'border-[#f4c542] bg-[#f4c542] text-black' : 'border-white/20 bg-black/30 text-white/80 hover:border-white/40'}`}>
                  {action.icon}{action.title}
                </button>
              ))}
            </div>

            <form onSubmit={submit} className="space-y-2">
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="settings-feedback" className="text-xs font-semibold text-white/80">{feedbackActions.find((action) => action.mode === feedbackMode)?.description}</label>
                <span className="text-[10px] font-semibold text-white/50">{valueForMode.length}/2000</span>
              </div>
              <textarea id="settings-feedback" disabled={sending} value={valueForMode} onChange={(event) => setValueForMode(event.target.value)} maxLength={2000}
                rows={4} placeholder={feedbackMode === 'error' ? t('errorReportPlaceholder') : undefined}
                className="menu-field w-full resize-y rounded-xl border border-white/20 p-3 text-sm outline-none transition focus:border-[#f4c542]" />
              {status && <p role="status" className={`flex items-center gap-1.5 text-xs font-semibold ${status === 'success' ? 'text-[#86efac]' : 'text-[#fca5a5]'}`}>
                {status === 'success' && <CheckCircle2 className="h-3.5 w-3.5" />}
                {t(status === 'success' ? 'feedbackSuccess' : status === 'required' ? 'feedbackRequired' : 'feedbackError')}
              </p>}
              <button type="submit" disabled={sending} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#f4c542] px-3 text-sm font-bold text-black transition hover:brightness-105 active:scale-[0.99] disabled:opacity-50">
                <Send className="h-4 w-4" />{sending ? t('feedbackSending') : t('feedbackSend')}
              </button>
            </form>
          </section>
        </div>
      </section>
    </div>
  );
}
