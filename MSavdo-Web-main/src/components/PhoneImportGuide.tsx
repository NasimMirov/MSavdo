import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Bookmark, Check, Copy, Globe2, Smartphone } from 'lucide-react';
import { buildImportBookmarklet } from '../utils/marketImport';

/** Вкладка «С телефона»: импорт с 1688 из Chrome на телефоне через закладку M.Savdo. */
export function PhoneImportGuide() {
  const bookmarklet = useMemo(() => buildImportBookmarklet(window.location.origin), []);
  const [copied, setCopied] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const codeRef = useRef<HTMLTextAreaElement>(null);
  const dragLinkRef = useRef<HTMLAnchorElement>(null);

  // React не разрешает javascript:-ссылки в href, поэтому ставим её сами — для перетаскивания на ПК.
  useEffect(() => {
    dragLinkRef.current?.setAttribute('href', bookmarklet);
  }, [bookmarklet]);

  useEffect(() => {
    if (!copied) return undefined;
    const timer = window.setTimeout(() => setCopied(false), 2500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const copyBookmarklet = async () => {
    try {
      await navigator.clipboard.writeText(bookmarklet);
      setCopied(true);
    } catch {
      // Буфер обмена недоступен — показываем код, чтобы скопировать вручную.
      setShowCode(true);
      window.setTimeout(() => codeRef.current?.select(), 0);
    }
  };

  return (
    <div className="space-y-4 text-slate-700">
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
        <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
          <Smartphone className="h-4 w-4 text-amber-600" />
          Импорт с 1688 прямо с телефона
        </h3>
        <p className="mt-2 leading-relaxed">
          Без ноутбука и без приложения: 1688 открывается в обычном Chrome (вход сохраняется, перевод на русский встроен), а товар
          отправляется в админку закладкой «M.Savdo импорт». Каждый товар сохраняется скрытым черновиком.
        </p>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-4">
        <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
          <Bookmark className="h-4 w-4 text-amber-600" />
          Один раз: добавить закладку
        </h3>
        <ol className="mt-3 list-decimal space-y-2 pl-5 leading-relaxed">
          <li>Откройте эту админку в <b>Chrome</b> на телефоне и войдите через Telegram — в том же Chrome, где будете открывать 1688.</li>
          <li>
            Нажмите кнопку ниже — код закладки скопируется.
            <button
              type="button"
              onClick={() => void copyBookmarklet()}
              className="mt-2 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-amber-400 px-4 py-3 text-sm font-extrabold text-black shadow-sm transition-colors hover:bg-amber-500"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Код скопирован' : 'Скопировать код закладки'}
            </button>
          </li>
          <li>В Chrome нажмите <b>⋮</b> → <b>☆</b> (добавить в закладки), затем внизу «<b>Изменить</b>».</li>
          <li>Название: <b>M.Savdo импорт</b>. В поле адреса (URL) сотрите всё и вставьте скопированный код. Сохраните.</li>
        </ol>
        <button
          type="button"
          onClick={() => setShowCode((value) => !value)}
          className="mt-3 text-xs font-bold text-amber-700 underline underline-offset-2"
        >
          {showCode ? 'Скрыть код' : 'Показать код закладки'}
        </button>
        {showCode && (
          <textarea
            ref={codeRef}
            readOnly
            value={bookmarklet}
            onFocus={(event) => event.currentTarget.select()}
            className="mt-2 h-24 w-full rounded-xl border border-slate-200 bg-slate-50 p-2 font-mono text-[10px] text-slate-600"
            aria-label="Код закладки M.Savdo импорт"
          />
        )}
        <p className="mt-3 hidden text-xs text-slate-500 sm:block">
          На компьютере можно просто перетащить эту кнопку на панель закладок:{' '}
          <a
            ref={dragLinkRef}
            onClick={(event) => event.preventDefault()}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2 py-1 font-bold text-white"
          >
            📥 M.Savdo импорт
          </a>
        </p>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4">
        <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
          <Globe2 className="h-4 w-4 text-amber-600" />
          Каждый день: импорт товаров
        </h3>
        <ol className="mt-3 list-decimal space-y-2 pl-5 leading-relaxed">
          <li>Откройте <b>1688.com</b> в Chrome и войдите в аккаунт один раз — Chrome запомнит вход.</li>
          <li>Русский язык: <b>⋮</b> → «<b>Перевести…</b>» и включите «Всегда переводить китайский».</li>
          <li>Для полных данных (варианты, цены) включите <b>⋮</b> → «<b>Версия для ПК</b>».</li>
          <li>На странице товара нажмите на адресную строку, начните вводить <b>M.Savdo</b> и выберите закладку со звёздочкой.</li>
          <li>Откроется вкладка M.Savdo, сохранит черновик и сама закроется. Внизу страницы 1688 появится ✅ — открывайте следующий товар.</li>
          <li>Если Chrome не открыл вкладку, нажмите жёлтую кнопку внизу страницы 1688.</li>
          <li>Проверьте черновики в разделе «Товары» и опубликуйте их.</li>
        </ol>
      </section>
    </div>
  );
}

export default PhoneImportGuide;
