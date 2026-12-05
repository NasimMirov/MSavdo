import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Bot, BookOpen, Check, Copy, Cpu, MessageSquare, RefreshCw, Send, Settings, ThumbsUp, Trash2, UserRound, X } from 'lucide-react';
import { apiFetch } from '../api';
import { checkLocalAi, LOCAL_AI_BASE_URL, LOCAL_AI_MODEL } from '../utils/localAi';

type ChatSummary = {
  id: number; name: string | null; phone: string | null; status: 'open' | 'closed'; ai_enabled: number; admin_unread: number;
  product_id: number | null; product_title: string | null; last_text: string | null; last_role: string | null; last_message_at: number; message_count: number;
};
type ChatMessage = { id: number; role: 'customer' | 'ai' | 'admin'; text: string; created_at: number };
type AgentStatus = { online: boolean; last_seen: number | null; model: string };
type LearningStatus = {
  last_at: number | null; done_today: number; of: number; added_today: number; total_auto: number;
  lessons_today?: Record<string, number>; learned_by_source?: Record<string, number>;
};
type ChatSettings = { ai_enabled: boolean; instructions: string; agent_token: string; agent_token_from_env: boolean; agent: AgentStatus; server_url: string; learning?: LearningStatus };
type KnowledgeItem = { id: number; question: string; answer: string; source: string; uses: number; updated_at: number };

const WORKER_KEY = 'msavdo_chat_browser_worker';

async function readJson<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error((data as { error?: string }).error || `HTTP ${response.status}`);
  return data as T;
}

function timeLabel(ms: number): string {
  if (!ms) return '';
  const date = new Date(ms);
  const today = new Date();
  return date.toDateString() === today.toDateString()
    ? date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
    : date.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' }) + ' ' + date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
}

function chatName(chat: Pick<ChatSummary, 'id' | 'name' | 'phone'>): string {
  return chat.name || chat.phone || `Покупатель #${chat.id}`;
}

const SOURCE_LABELS: Record<string, string> = {
  admin_reply: 'ответ менеджера', approved_ai: 'одобренный ответ ИИ', manual: 'добавлено вручную',
  auto_chats: 'ИИ выучил из чатов', auto_skill: 'ИИ выучил сам (обучение)',
  auto_product: 'ИИ изучил товар', auto_web: 'ИИ узнал из интернета',
};

/**
 * Answers waiting chats from this browser tab with Ollama on this computer — the same job as scripts/chat-ai-agent.mjs,
 * for when the admin panel is open on the laptop. The admin session authorizes it; Ollama must allow this site's origin.
 */
function useBrowserChatWorker(enabled: boolean, onStatus: (text: string) => void) {
  useEffect(() => {
    if (!enabled) return;
    let stopped = false;
    const sleep = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));
    const run = async () => {
      onStatus('Проверяю Ollama…');
      while (!stopped) {
        const status = await checkLocalAi(fetch, true);
        if (!status.available) { onStatus(status.error); await sleep(15_000); continue; }
        onStatus(`Отвечаю из этой вкладки (${LOCAL_AI_MODEL}).`);
        try {
          const task = await readJson<{ idle?: boolean; claim_id?: string; conversation_id?: number; messages?: unknown[]; options?: Record<string, unknown> }>(
            await apiFetch('/api/chat-agent/claim', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model: `${LOCAL_AI_MODEL} (админка)` }) }),
          );
          if (task.idle || !task.claim_id) { await sleep(3000); continue; }
          let reply: { text?: string; error?: string };
          try {
            const response = await fetch(`${LOCAL_AI_BASE_URL}/api/chat`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ model: LOCAL_AI_MODEL, stream: false, think: false, keep_alive: '30m', options: task.options || { temperature: 0.3, num_predict: 450 }, messages: task.messages }),
              signal: AbortSignal.timeout(120_000),
            });
            if (!response.ok) throw new Error(`Ollama HTTP ${response.status}`);
            const data = await response.json();
            const text = String(data?.message?.content || '').trim();
            reply = text ? { text } : { error: 'Ollama вернул пустой ответ' };
          } catch (error) {
            reply = { error: error instanceof Error ? error.message.slice(0, 200) : 'Ошибка Ollama' };
          }
          await apiFetch('/api/chat-agent/reply', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ claim_id: task.claim_id, conversation_id: task.conversation_id, ...reply }) });
        } catch (error) {
          onStatus(`Нет связи с сервером: ${error instanceof Error ? error.message : 'ошибка'}`);
          await sleep(10_000);
        }
      }
    };
    void run();
    return () => { stopped = true; onStatus(''); };
  }, [enabled, onStatus]);
}

function SettingsPanel({ onClose, onChanged }: { onClose: () => void; onChanged: () => void }) {
  const [settings, setSettings] = useState<ChatSettings | null>(null);
  const [instructions, setInstructions] = useState('');
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const data = await readJson<ChatSettings>(await apiFetch('/api/admin/chat-settings'));
      setSettings(data);
      setInstructions(data.instructions);
    } catch (loadError) { setError(loadError instanceof Error ? loadError.message : 'Ошибка загрузки'); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  const save = async (patch: Record<string, unknown>) => {
    setSaving(true); setError('');
    try {
      await readJson(await apiFetch('/api/admin/chat-settings', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(patch) }));
      await load();
      onChanged();
    } catch (saveError) { setError(saveError instanceof Error ? saveError.message : 'Ошибка сохранения'); }
    finally { setSaving(false); }
  };

  const copy = async (key: string, text: string) => {
    try { await navigator.clipboard.writeText(text); setCopied(key); window.setTimeout(() => setCopied(''), 1500); } catch { /* clipboard blocked */ }
  };

  if (!settings) return <div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-500">{error || 'Загрузка…'}</div>;
  const tokenText = settings.agent_token_from_env ? '<ключ из переменной CHAT_AGENT_TOKEN на сервере>' : settings.agent_token;
  const command = `node scripts/chat-ai-agent.mjs --server ${settings.server_url} --token ${tokenText}`;

  return <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
    <div className="flex items-center justify-between gap-3">
      <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900"><Settings className="h-4 w-4" /> Настройки ИИ-помощника</h3>
      <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100" aria-label="Закрыть настройки"><X className="h-4 w-4" /></button>
    </div>
    {error && <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}

    <label className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3">
      <span>
        <span className="block text-sm font-bold text-slate-900">ИИ отвечает покупателям</span>
        <span className="block text-xs text-slate-500">Выключите — и на все чаты будете отвечать только вы.</span>
      </span>
      <input type="checkbox" className="h-5 w-5 accent-emerald-600" checked={settings.ai_enabled} disabled={saving} onChange={(event) => void save({ ai_enabled: event.target.checked })} />
    </label>

    <div className="rounded-xl bg-slate-50 px-4 py-3 text-sm">
      <p className="flex items-center gap-2 font-bold text-slate-900">
        <span className={`h-2.5 w-2.5 rounded-full ${settings.agent.online ? 'bg-emerald-500' : 'bg-slate-400'}`} />
        {settings.agent.online ? `Агент онлайн${settings.agent.model ? ` · ${settings.agent.model}` : ''}` : 'Агент не подключён'}
      </p>
      <p className="mt-1 text-xs text-slate-500">{settings.agent.last_seen ? `Последний раз на связи: ${timeLabel(settings.agent.last_seen)}` : 'Агент ещё ни разу не подключался.'}</p>
      {settings.learning && <p className="mt-1 text-xs text-slate-500">
        Обучение сегодня: {settings.learning.done_today} уроков, +{settings.learning.added_today} ответов · всего выучено сам: {settings.learning.total_auto}
        {settings.learning.learned_by_source ? ` (чаты ${settings.learning.learned_by_source.auto_chats || 0}, товары ${settings.learning.learned_by_source.auto_product || 0}, интернет ${settings.learning.learned_by_source.auto_web || 0}, навыки ${settings.learning.learned_by_source.auto_skill || 0})` : ''}
        {settings.learning.last_at ? ` · последний урок ${timeLabel(settings.learning.last_at)}` : ''}
      </p>}
    </div>

    <div>
      <p className="mb-1.5 text-sm font-bold text-slate-900">Инструкции для ИИ</p>
      <p className="mb-2 text-xs text-slate-500">Правила магазина, которые ИИ должен знать: доставка, оплата, гарантия, график работы. Товары и цены ИИ берёт с сайта сам.</p>
      <textarea value={instructions} onChange={(event) => setInstructions(event.target.value.slice(0, 4000))} rows={6} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100" placeholder="Например: Доставка по Душанбе 1–2 дня, бесплатно от 300 сомони. Оплата при получении. Работаем без выходных с 9:00 до 21:00." />
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="text-xs text-slate-400">{instructions.length}/4000</span>
        <button type="button" disabled={saving || instructions === settings.instructions} onClick={() => void save({ instructions })} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-40"><Check className="h-4 w-4" /> Сохранить</button>
      </div>
    </div>

    <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
      <p className="font-bold">Как подключить ИИ на ноутбуке</p>
      <ol className="list-decimal space-y-1 pl-5 text-xs leading-relaxed">
        <li>Один раз установите Ollama и модель: ollama pull {LOCAL_AI_MODEL}.</li>
        <li>Нажмите «Скопировать ключ» ниже и запустите scripts\install-chat-agent.cmd в папке проекта.</li>
        <li>Готово: при каждом включении ноутбука агент сам запускается (вместе с Ollama), отвечает покупателям и без перерыва обучается, пока нет покупателей (чаты, товары, статьи из интернета). Журнал — scripts\chat-agent.log.</li>
      </ol>
      <div className="flex items-start gap-2">
        <code className="min-w-0 flex-1 break-all rounded-lg bg-white px-2.5 py-2 font-mono text-[11px] text-slate-800 ring-1 ring-amber-200">{command}</code>
        <button type="button" onClick={() => void copy('command', command)} className="shrink-0 rounded-lg bg-white p-2 ring-1 ring-amber-200 hover:bg-amber-100" aria-label="Скопировать команду">{copied === 'command' ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}</button>
      </div>
      {settings.agent_token_from_env
        ? <p className="text-xs">Ключ агента задан переменной CHAT_AGENT_TOKEN на сервере.</p>
        : <div className="flex flex-wrap items-center gap-2 text-xs">
          <button type="button" onClick={() => void copy('token', settings.agent_token)} className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 font-bold ring-1 ring-amber-200 hover:bg-amber-100">{copied === 'token' ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />} Скопировать ключ</button>
          <button type="button" disabled={saving} onClick={() => { if (window.confirm('Создать новый ключ? Запущенный агент перестанет работать, пока вы не вставите новый ключ.')) void save({ regenerate_token: true }); }} className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 font-bold ring-1 ring-amber-200 hover:bg-amber-100"><RefreshCw className="h-3.5 w-3.5" /> Новый ключ</button>
        </div>}
    </div>
  </div>;
}

function KnowledgePanel({ onClose }: { onClose: () => void }) {
  const [items, setItems] = useState<KnowledgeItem[]>([]);
  const [filter, setFilter] = useState('');
  const [editing, setEditing] = useState<{ id: number | null; question: string; answer: string } | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try { setItems((await readJson<{ knowledge: KnowledgeItem[] }>(await apiFetch('/api/admin/chat-knowledge'))).knowledge); setError(''); }
    catch (loadError) { setError(loadError instanceof Error ? loadError.message : 'Ошибка загрузки'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  const save = async () => {
    if (!editing || !editing.question.trim() || !editing.answer.trim()) return;
    try {
      const url = editing.id ? `/api/admin/chat-knowledge/${editing.id}` : '/api/admin/chat-knowledge';
      await readJson(await apiFetch(url, { method: editing.id ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: editing.question, answer: editing.answer }) }));
      setEditing(null);
      await load();
    } catch (saveError) { setError(saveError instanceof Error ? saveError.message : 'Ошибка сохранения'); }
  };

  const remove = async (item: KnowledgeItem) => {
    if (!window.confirm(`Удалить ответ на вопрос «${item.question.slice(0, 80)}»? ИИ перестанет его использовать.`)) return;
    try { await readJson(await apiFetch(`/api/admin/chat-knowledge/${item.id}`, { method: 'DELETE' })); setItems((current) => current.filter((row) => row.id !== item.id)); }
    catch (removeError) { setError(removeError instanceof Error ? removeError.message : 'Ошибка удаления'); }
  };

  const query = filter.trim().toLowerCase();
  const visible = query ? items.filter((item) => `${item.question} ${item.answer}`.toLowerCase().includes(query)) : items;

  return <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
    <div className="flex items-center justify-between gap-3">
      <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900"><BookOpen className="h-4 w-4" /> Чему научился ИИ ({items.length})</h3>
      <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100" aria-label="Закрыть базу знаний"><X className="h-4 w-4" /></button>
    </div>
    <p className="text-xs leading-relaxed text-slate-500">Сюда попадают ваши ответы покупателям и ответы ИИ, которые вы отметили 👍. На похожие вопросы ИИ отвечает так же. Чем больше вы отвечаете и одобряете — тем точнее он становится.</p>
    {error && <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
    <div className="flex gap-2">
      <input value={filter} onChange={(event) => setFilter(event.target.value)} placeholder="Поиск по вопросам и ответам" className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-400" />
      <button type="button" onClick={() => setEditing({ id: null, question: '', answer: '' })} className="shrink-0 rounded-xl bg-emerald-600 px-3 py-2 text-sm font-bold text-white">+ Добавить</button>
    </div>
    {editing && <div className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
      <input value={editing.question} onChange={(event) => setEditing({ ...editing, question: event.target.value.slice(0, 1000) })} placeholder="Вопрос покупателя" className="w-full rounded-lg border border-emerald-200 px-3 py-2 text-sm outline-none" />
      <textarea value={editing.answer} onChange={(event) => setEditing({ ...editing, answer: event.target.value.slice(0, 2000) })} rows={4} placeholder="Правильный ответ" className="w-full rounded-lg border border-emerald-200 px-3 py-2 text-sm outline-none" />
      <div className="flex justify-end gap-2">
        <button type="button" onClick={() => setEditing(null)} className="rounded-lg px-3 py-1.5 text-sm font-semibold text-slate-600 hover:bg-white">Отмена</button>
        <button type="button" disabled={!editing.question.trim() || !editing.answer.trim()} onClick={() => void save()} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-bold text-white disabled:opacity-40">Сохранить</button>
      </div>
    </div>}
    <div className="max-h-[55vh] space-y-2 overflow-y-auto">
      {loading && <p className="text-sm text-slate-400">Загрузка…</p>}
      {!loading && visible.length === 0 && <p className="py-6 text-center text-sm text-slate-400">{query ? 'Ничего не найдено.' : 'Пока пусто. Ответьте покупателю в чате — ИИ запомнит ответ.'}</p>}
      {visible.map((item) => <div key={item.id} className="rounded-xl border border-slate-200 p-3 text-sm">
        <p className="font-bold text-slate-900">❓ {item.question}</p>
        <p className="mt-1 whitespace-pre-wrap text-slate-700">{item.answer}</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400">
          <span>{SOURCE_LABELS[item.source] || item.source}</span>
          <span>использован {item.uses} раз</span>
          <span>{timeLabel(item.updated_at)}</span>
          <span className="ml-auto flex gap-1">
            <button type="button" onClick={() => setEditing({ id: item.id, question: item.question, answer: item.answer })} className="rounded-md px-2 py-1 font-bold text-slate-600 hover:bg-slate-100">Изменить</button>
            <button type="button" onClick={() => void remove(item)} className="rounded-md px-2 py-1 font-bold text-rose-600 hover:bg-rose-50">Удалить</button>
          </span>
        </div>
      </div>)}
    </div>
  </div>;
}

export function ChatDispatcher({ onUnreadChange }: { onUnreadChange?: (count: number) => void }) {
  const [filter, setFilter] = useState<'open' | 'closed' | 'all'>('open');
  const [chats, setChats] = useState<ChatSummary[]>([]);
  const [agent, setAgent] = useState<AgentStatus>({ online: false, last_seen: null, model: '' });
  const [aiEnabled, setAiEnabled] = useState(true);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [conversation, setConversation] = useState<ChatSummary | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [aiThinking, setAiThinking] = useState(false);
  const [draft, setDraft] = useState('');
  const [learn, setLearn] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [panel, setPanel] = useState<'none' | 'settings' | 'knowledge'>('none');
  const [approved, setApproved] = useState<Set<number>>(() => new Set());
  const [workerOn, setWorkerOn] = useState(() => { try { return localStorage.getItem(WORKER_KEY) === '1'; } catch { return false; } });
  const [workerStatus, setWorkerStatus] = useState('');
  const lastIdRef = useRef(0);
  const threadRef = useRef<HTMLDivElement | null>(null);

  useBrowserChatWorker(workerOn, setWorkerStatus);

  const loadChats = useCallback(async () => {
    try {
      const data = await readJson<{ chats: ChatSummary[]; unread_total: number; agent: AgentStatus; ai_enabled: boolean }>(await apiFetch(`/api/admin/chats?status=${filter}`));
      setChats(data.chats);
      setAgent(data.agent);
      setAiEnabled(data.ai_enabled);
      onUnreadChange?.(data.unread_total);
    } catch (loadError) { setError(loadError instanceof Error ? loadError.message : 'Не удалось загрузить чаты'); }
  }, [filter, onUnreadChange]);

  const loadThread = useCallback(async (id: number, reset: boolean) => {
    try {
      const after = reset ? 0 : lastIdRef.current;
      const data = await readJson<{ conversation: ChatSummary; messages: ChatMessage[]; ai_thinking: boolean }>(await apiFetch(`/api/admin/chats/${id}${after ? `?after=${after}` : ''}`));
      setConversation(data.conversation);
      setAiThinking(data.ai_thinking);
      if (reset) setMessages(data.messages);
      else if (data.messages.length) setMessages((current) => [...current, ...data.messages.filter((message) => !current.some((known) => known.id === message.id))]);
      if (data.messages.length) lastIdRef.current = Math.max(reset ? 0 : lastIdRef.current, ...data.messages.map((message) => message.id));
    } catch (loadError) { setError(loadError instanceof Error ? loadError.message : 'Не удалось загрузить чат'); }
  }, []);

  useEffect(() => {
    void loadChats();
    const timer = window.setInterval(() => { if (document.visibilityState === 'visible') void loadChats(); }, 5000);
    return () => window.clearInterval(timer);
  }, [loadChats]);

  useEffect(() => {
    if (selectedId === null) return;
    lastIdRef.current = 0;
    setMessages([]);
    setDraft('');
    void loadThread(selectedId, true);
    const timer = window.setInterval(() => { if (document.visibilityState === 'visible') void loadThread(selectedId, false); }, 3000);
    return () => window.clearInterval(timer);
  }, [selectedId, loadThread]);

  useEffect(() => {
    const thread = threadRef.current;
    if (thread) thread.scrollTop = thread.scrollHeight;
  }, [messages.length, aiThinking]);

  const toggleWorker = (on: boolean) => {
    setWorkerOn(on);
    try { localStorage.setItem(WORKER_KEY, on ? '1' : '0'); } catch { /* storage off */ }
  };

  const send = async () => {
    const text = draft.trim();
    if (!text || selectedId === null || sending) return;
    setSending(true); setError('');
    try {
      await readJson(await apiFetch(`/api/admin/chats/${selectedId}/messages`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text, learn }) }));
      setDraft('');
      await loadThread(selectedId, false);
      void loadChats();
    } catch (sendError) { setError(sendError instanceof Error ? sendError.message : 'Не удалось отправить'); }
    finally { setSending(false); }
  };

  const patchChat = async (patch: Record<string, unknown>) => {
    if (selectedId === null) return;
    try {
      await readJson(await apiFetch(`/api/admin/chats/${selectedId}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(patch) }));
      await loadThread(selectedId, false);
      void loadChats();
    } catch (patchError) { setError(patchError instanceof Error ? patchError.message : 'Не удалось сохранить'); }
  };

  const removeChat = async () => {
    if (selectedId === null || !conversation) return;
    if (!window.confirm(`Удалить чат с «${chatName(conversation)}» навсегда? Переписку нельзя будет восстановить.`)) return;
    try {
      await readJson(await apiFetch(`/api/admin/chats/${selectedId}`, { method: 'DELETE' }));
      setSelectedId(null); setConversation(null); setMessages([]);
      void loadChats();
    } catch (removeError) { setError(removeError instanceof Error ? removeError.message : 'Не удалось удалить'); }
  };

  const approve = async (message: ChatMessage) => {
    if (selectedId === null) return;
    try {
      await readJson(await apiFetch(`/api/admin/chats/${selectedId}/approve/${message.id}`, { method: 'POST' }));
      setApproved((current) => new Set(current).add(message.id));
    } catch (approveError) { setError(approveError instanceof Error ? approveError.message : 'Не удалось сохранить'); }
  };

  const editName = () => {
    if (!conversation) return;
    const name = window.prompt('Имя покупателя', conversation.name || '');
    if (name === null) return;
    const phone = window.prompt('Телефон покупателя', conversation.phone || '');
    void patchChat({ name, ...(phone === null ? {} : { phone }) });
  };

  const unreadTotal = useMemo(() => chats.reduce((sum, chat) => sum + (chat.status === 'open' ? chat.admin_unread : 0), 0), [chats]);
  const aiLive = aiEnabled && (agent.online || workerOn);

  return <div className="space-y-4">
    <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-3">
      <span className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold ${aiLive ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
        <span className={`h-2.5 w-2.5 rounded-full ${aiLive ? 'bg-emerald-500' : 'bg-slate-400'}`} />
        {!aiEnabled ? 'ИИ выключен — отвечаете вы' : agent.online ? `ИИ онлайн${agent.model ? ` · ${agent.model}` : ''}` : workerOn ? 'ИИ отвечает из этой вкладки' : 'ИИ офлайн — покупатели ждут вашего ответа'}
      </span>
      <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700" title={`Нужен Ollama на этом компьютере (${LOCAL_AI_BASE_URL}) и разрешение сайта в OLLAMA_ORIGINS`}>
        <input type="checkbox" className="h-4 w-4 accent-emerald-600" checked={workerOn} onChange={(event) => toggleWorker(event.target.checked)} />
        <Cpu className="h-3.5 w-3.5" /> Отвечать ИИ из этой вкладки
      </label>
      <span className="ml-auto flex gap-2">
        <button type="button" onClick={() => setPanel(panel === 'knowledge' ? 'none' : 'knowledge')} className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold ${panel === 'knowledge' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}><BookOpen className="h-3.5 w-3.5" /> База знаний</button>
        <button type="button" onClick={() => setPanel(panel === 'settings' ? 'none' : 'settings')} className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold ${panel === 'settings' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}><Settings className="h-3.5 w-3.5" /> Настройки ИИ</button>
      </span>
      {workerOn && workerStatus && <p className="w-full text-[11px] text-slate-500">{workerStatus}</p>}
    </div>

    {panel === 'settings' && <SettingsPanel onClose={() => setPanel('none')} onChanged={() => void loadChats()} />}
    {panel === 'knowledge' && <KnowledgePanel onClose={() => setPanel('none')} />}
    {error && <div className="flex items-center justify-between gap-2 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700"><span>{error}</span><button type="button" onClick={() => setError('')} aria-label="Скрыть"><X className="h-4 w-4" /></button></div>}

    <div className="grid gap-4 lg:grid-cols-[340px_1fr]">
      <div className={`overflow-hidden rounded-2xl border border-slate-200 bg-white ${selectedId !== null ? 'hidden lg:block' : ''}`}>
        <div className="flex gap-1 border-b border-slate-100 p-2">
          {(['open', 'closed', 'all'] as const).map((value) => <button key={value} type="button" onClick={() => setFilter(value)} className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-bold ${filter === value ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>
            {value === 'open' ? `Открытые${unreadTotal ? ` · ${unreadTotal}` : ''}` : value === 'closed' ? 'Закрытые' : 'Все'}
          </button>)}
        </div>
        <div className="max-h-[70vh] divide-y divide-slate-100 overflow-y-auto">
          {chats.length === 0 && <p className="px-4 py-10 text-center text-sm text-slate-400">Чатов пока нет. Они появятся, когда покупатель напишет в «Чат» на сайте.</p>}
          {chats.map((chat) => <button key={chat.id} type="button" onClick={() => setSelectedId(chat.id)} className={`flex w-full gap-3 px-3 py-3 text-left transition hover:bg-slate-50 ${selectedId === chat.id ? 'bg-amber-50' : ''}`}>
            <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${chat.admin_unread ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-500'}`}><UserRound className="h-4 w-4" /></span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2">
                <span className="truncate text-sm font-bold text-slate-900">{chatName(chat)}</span>
                <span className="ml-auto shrink-0 text-[10px] text-slate-400">{timeLabel(chat.last_message_at)}</span>
              </span>
              <span className="mt-0.5 block truncate text-xs text-slate-500">{chat.last_role === 'ai' ? '🤖 ' : chat.last_role === 'admin' ? 'Вы: ' : ''}{chat.last_text || '—'}</span>
              <span className="mt-1 flex flex-wrap items-center gap-1.5">
                {chat.admin_unread > 0 && <span className="rounded-full bg-rose-600 px-1.5 text-[10px] font-bold text-white">{chat.admin_unread}</span>}
                {chat.last_role === 'customer' && <span className="rounded-full bg-amber-100 px-1.5 text-[10px] font-bold text-amber-800">ждёт ответа</span>}
                {!chat.ai_enabled && <span className="rounded-full bg-slate-100 px-1.5 text-[10px] font-bold text-slate-600">ИИ выкл.</span>}
                {chat.product_title && <span className="truncate rounded-full bg-sky-50 px-1.5 text-[10px] font-semibold text-sky-700">{chat.product_title}</span>}
              </span>
            </span>
          </button>)}
        </div>
      </div>

      <div className={`flex min-h-[60vh] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white ${selectedId === null ? 'hidden lg:flex' : 'flex'}`}>
        {selectedId === null || !conversation ? <div className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center text-sm text-slate-400">
          <MessageSquare className="h-8 w-8" /> {selectedId === null ? 'Выберите чат слева' : 'Загрузка…'}
        </div> : <>
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 px-3 py-2.5">
            <button type="button" onClick={() => setSelectedId(null)} className="rounded-lg px-2 py-1 text-sm font-bold text-slate-600 hover:bg-slate-100 lg:hidden">←</button>
            <button type="button" onClick={editName} className="min-w-0 text-left" title="Изменить имя и телефон">
              <p className="truncate text-sm font-extrabold text-slate-900">{chatName(conversation)}</p>
              <p className="truncate text-[11px] text-slate-500">{conversation.phone || 'телефон не указан'}{conversation.product_title ? ` · ${conversation.product_title}` : ''}</p>
            </button>
            <span className="ml-auto flex flex-wrap items-center gap-1.5">
              {conversation.phone && <a href={`https://wa.me/${conversation.phone.replace(/[^0-9]/g, '')}`} target="_blank" rel="noreferrer" className="rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100">WhatsApp</a>}
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-slate-700">
                <input type="checkbox" className="h-3.5 w-3.5 accent-emerald-600" checked={Boolean(conversation.ai_enabled)} onChange={(event) => void patchChat({ ai_enabled: event.target.checked })} /> ИИ в этом чате
              </label>
              <button type="button" onClick={() => void patchChat({ status: conversation.status === 'open' ? 'closed' : 'open' })} className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200">{conversation.status === 'open' ? 'Закрыть' : 'Открыть снова'}</button>
              <button type="button" onClick={() => void removeChat()} className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50" aria-label="Удалить чат"><Trash2 className="h-4 w-4" /></button>
            </span>
          </div>

          <div ref={threadRef} className="flex-1 space-y-2 overflow-y-auto bg-slate-50 px-3 py-4" style={{ maxHeight: '60vh' }}>
            {messages.map((message) => <div key={message.id} className={`flex ${message.role === 'customer' ? 'justify-start' : 'justify-end'}`}>
              <div className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-sm shadow-sm ${message.role === 'customer' ? 'rounded-tl-md bg-white text-slate-800 ring-1 ring-black/5' : message.role === 'ai' ? 'rounded-tr-md bg-amber-100 text-amber-950' : 'rounded-tr-md bg-emerald-600 text-white'}`}>
                <p className={`mb-0.5 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide ${message.role === 'admin' ? 'text-emerald-100' : 'text-slate-400'}`}>
                  {message.role === 'customer' ? <><UserRound className="h-3 w-3" /> Покупатель</> : message.role === 'ai' ? <><Bot className="h-3 w-3" /> ИИ</> : <>Вы</>}
                  <span className="font-normal normal-case">· {timeLabel(message.created_at)}</span>
                </p>
                <p className="whitespace-pre-wrap break-words">{message.text}</p>
                {message.role === 'ai' && <button type="button" disabled={approved.has(message.id)} onClick={() => void approve(message)} className="mt-1.5 inline-flex items-center gap-1 rounded-md bg-white/70 px-2 py-0.5 text-[11px] font-bold text-amber-900 hover:bg-white disabled:opacity-60" title="ИИ будет отвечать так же на похожие вопросы">
                  {approved.has(message.id) ? <><Check className="h-3 w-3" /> Запомнил</> : <><ThumbsUp className="h-3 w-3" /> Хороший ответ</>}
                </button>}
              </div>
            </div>)}
            {aiThinking && <p className="text-right text-xs font-semibold text-amber-700">🤖 ИИ пишет ответ…</p>}
          </div>

          <form className="space-y-2 border-t border-slate-100 p-3" onSubmit={(event) => { event.preventDefault(); void send(); }}>
            <textarea value={draft} onChange={(event) => setDraft(event.target.value.slice(0, 2000))} onKeyDown={(event) => { if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); void send(); } }} rows={3} placeholder="Ответ покупателю… (Ctrl+Enter — отправить)" className="w-full resize-none rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100" />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="inline-flex items-center gap-2 text-xs text-slate-600"><input type="checkbox" className="h-4 w-4 accent-emerald-600" checked={learn} onChange={(event) => setLearn(event.target.checked)} /> ИИ запомнит этот ответ</label>
              <button type="submit" disabled={!draft.trim() || sending} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-40"><Send className="h-4 w-4" /> Отправить</button>
            </div>
          </form>
        </>}
      </div>
    </div>
  </div>;
}
