import React, { useEffect, useRef, useState } from 'react';
import { apiFetch } from '../api';
import {
  IMPORT_CHANNEL,
  MAX_IMPORT_HTML_BYTES,
  compactProductHtml,
  isMarketplaceOrigin,
  isMarketplaceProductUrl,
  utf8Length,
} from '../utils/marketImport';

/**
 * Вкладка-приёмник для импорта с телефона: `/?import-receiver=1`.
 * Её открывает закладка M.Savdo со страницы товара 1688. Вкладка принимает страницу только
 * от открывшего её окна маркетплейса, сохраняет черновик в сессии админки и закрывается.
 */

type Phase = 'waiting' | 'importing' | 'done' | 'duplicate' | 'error' | 'login' | 'no-opener';

interface ImportedPage {
  url: string;
  title: string;
  html: string;
  images: string[];
  video_urls: string[];
}

const AUTO_CLOSE_MS = 1800;

function stringList(value: unknown, limit: number): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === 'string' && item.length <= 2048).slice(0, limit);
}

function readPage(value: unknown): ImportedPage | null {
  if (!value || typeof value !== 'object') return null;
  const page = value as Record<string, unknown>;
  if (typeof page.url !== 'string' || typeof page.html !== 'string') return null;
  return {
    url: page.url,
    title: typeof page.title === 'string' ? page.title.slice(0, 500) : '',
    html: page.html,
    images: stringList(page.images, 32),
    video_urls: stringList(page.video_urls, 12),
  };
}

export function ImportReceiver() {
  const [phase, setPhase] = useState<Phase>(() => (window.opener ? 'waiting' : 'no-opener'));
  const [message, setMessage] = useState('');
  const [productTitle, setProductTitle] = useState('');
  const handledRef = useRef(false);

  useEffect(() => {
    document.title = 'M.Savdo · импорт товара';
    const opener = window.opener as Window | null;
    if (!opener) return undefined;

    let closeTimer: number | undefined;
    const reply = (target: string, ok: boolean, text: string) => {
      try {
        opener.postMessage({ type: 'msavdo-import-result', ok, message: text }, target);
      } catch {
        // Окно 1688 могли закрыть — результат всё равно виден здесь.
      }
    };

    const importPage = async (page: ImportedPage, origin: string) => {
      setPhase('importing');
      setProductTitle(page.title);
      try {
        const html = compactProductHtml(page.html);
        if (utf8Length(html) > MAX_IMPORT_HTML_BYTES) {
          throw new Error('Страница слишком большая. Включите в Chrome «Версия для ПК» и попробуйте снова.');
        }
        const response = await apiFetch('/api/parse-product-html', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            html_code: html,
            original_link: page.url,
            manual_title: page.title,
            images: page.images,
            video_urls: page.video_urls,
            weight_kg: 0.5,
            delivery_type: 'order',
            save_to_catalog: true,
          }),
        });
        if (response.status === 401 || response.status === 403) {
          setPhase('login');
          reply(origin, false, 'Войдите в админку M.Savdo в этом браузере');
          return;
        }
        const data = await response.json().catch(() => ({}));
        if (!response.ok || !data?.success) {
          throw new Error(data?.error || data?.message || `Ошибка сервера (${response.status})`);
        }
        const title = String(data.product?.title || page.title || 'Товар');
        setProductTitle(title);
        const duplicate = Boolean(data.duplicate);
        setPhase(duplicate ? 'duplicate' : 'done');
        reply(origin, true, duplicate ? 'Уже есть в черновиках' : 'Черновик добавлен');
        if ('BroadcastChannel' in window) {
          const channel = new BroadcastChannel(IMPORT_CHANNEL);
          channel.postMessage({ type: 'product-imported', id: data.product?.id ?? null });
          channel.close();
        }
        closeTimer = window.setTimeout(() => window.close(), AUTO_CLOSE_MS);
      } catch (error) {
        const text = error instanceof Error ? error.message : 'Не удалось импортировать товар';
        setMessage(text);
        setPhase('error');
        reply(origin, false, text);
      }
    };

    const onMessage = (event: MessageEvent) => {
      if (handledRef.current || event.source !== opener || !isMarketplaceOrigin(event.origin)) return;
      const data = event.data as { type?: string; page?: unknown } | null;
      if (!data || data.type !== 'msavdo-import-page') return;
      const page = readPage(data.page);
      if (!page || !isMarketplaceProductUrl(page.url) || new URL(page.url).origin !== event.origin) {
        handledRef.current = true;
        const text = 'Откройте страницу конкретного товара на 1688 и запустите закладку там';
        setMessage(text);
        setPhase('error');
        reply(event.origin, false, text);
        return;
      }
      handledRef.current = true;
      void importPage(page, event.origin);
    };

    window.addEventListener('message', onMessage);
    // Сигнал «готов» без данных: окно маркетплейса отвечает страницей только на него.
    const ping = () => {
      if (handledRef.current) return;
      try {
        opener.postMessage({ type: 'msavdo-import-ready' }, '*');
      } catch {
        // Окно закрыто.
      }
    };
    ping();
    const pingTimer = window.setInterval(ping, 400);
    const giveUpTimer = window.setTimeout(() => {
      window.clearInterval(pingTimer);
      if (!handledRef.current) {
        setMessage('Страница 1688 не прислала данные. Вернитесь на неё и запустите закладку ещё раз.');
        setPhase('error');
      }
    }, 20000);

    return () => {
      window.removeEventListener('message', onMessage);
      window.clearInterval(pingTimer);
      window.clearTimeout(giveUpTimer);
      window.clearTimeout(closeTimer);
    };
  }, []);

  useEffect(() => {
    if (phase !== 'waiting' && phase !== 'importing') handledRef.current = true;
  }, [phase]);

  const icon = phase === 'done' ? '✅' : phase === 'duplicate' ? '📦' : phase === 'error' || phase === 'login' || phase === 'no-opener' ? '⚠️' : '⏳';
  const heading = {
    waiting: 'Получаю страницу товара…',
    importing: 'Сохраняю черновик…',
    done: 'Черновик добавлен',
    duplicate: 'Этот товар уже есть в черновиках',
    error: 'Не получилось',
    login: 'Нужно войти в админку',
    'no-opener': 'Эта вкладка открывается закладкой',
  }[phase];

  return (
    <main className="flex min-h-[100dvh] items-center justify-center bg-slate-950 p-5 text-white">
      <section className="w-full max-w-sm rounded-3xl border border-white/10 bg-slate-900 p-6 text-center shadow-2xl" aria-live="polite">
        <div className="text-5xl" aria-hidden="true">{icon}</div>
        <h1 className="mt-4 text-xl font-black">{heading}</h1>
        {productTitle && <p className="mt-2 line-clamp-3 text-sm text-slate-300">{productTitle}</p>}
        {phase === 'error' && message && <p className="mt-3 text-sm text-rose-300">{message}</p>}
        {(phase === 'done' || phase === 'duplicate') && (
          <p className="mt-3 text-sm text-slate-400">Вкладка закроется сама, и вы вернётесь на 1688.</p>
        )}
        {phase === 'login' && (
          <p className="mt-3 text-sm text-slate-300">
            Откройте админку в этом же браузере, войдите через Telegram, затем вернитесь на 1688 и запустите закладку снова.
          </p>
        )}
        {phase === 'no-opener' && (
          <p className="mt-3 text-sm text-slate-300">
            Откройте товар на 1688 в Chrome и запустите закладку «M.Savdo импорт». Как её добавить — в админке: «Импорт» → «С телефона».
          </p>
        )}
        <div className="mt-6 grid gap-2">
          {(phase === 'login' || phase === 'no-opener') && (
            <a href="/?admin=true" className="rounded-2xl bg-[#f4c542] px-4 py-3 font-bold text-slate-950">Открыть админку</a>
          )}
          {phase !== 'waiting' && phase !== 'importing' && phase !== 'no-opener' && (
            <button type="button" onClick={() => window.close()} className="rounded-2xl border border-white/15 px-4 py-3 font-bold text-white">
              Вернуться на 1688
            </button>
          )}
        </div>
      </section>
    </main>
  );
}

export default ImportReceiver;
