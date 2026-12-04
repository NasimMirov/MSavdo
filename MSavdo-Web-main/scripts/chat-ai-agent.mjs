#!/usr/bin/env node
// M.Savdo chat agent: answers customers in the site chat with the local AI (Ollama) on this computer.
// It polls the shop server for chats waiting for an answer, so the computer needs no open port.
// While it runs, customers see "ИИ-помощник онлайн"; when it stops, the chat waits for the admin.
//
//   node scripts/chat-ai-agent.mjs --token <ключ из админки: Чаты → Настройки ИИ>
//
// Options (or environment variables):
//   --server  MSAVDO_SERVER   default https://api.msavdo.shop
//   --token   CHAT_AGENT_TOKEN (required)
//   --model   OLLAMA_MODEL    default gemma4:e4b
//   --ollama  OLLAMA_URL      default http://127.0.0.1:11434
// Requires Node.js 18+ and a running Ollama with the model pulled (ollama pull gemma4:e4b).

const args = new Map();
for (let index = 2; index < process.argv.length; index += 1) {
  const key = process.argv[index];
  if (key.startsWith('--')) { args.set(key.slice(2), process.argv[index + 1] ?? ''); index += 1; }
}
const server = String(args.get('server') || process.env.MSAVDO_SERVER || 'https://api.msavdo.shop').replace(/\/+$/, '');
const token = String(args.get('token') || process.env.CHAT_AGENT_TOKEN || '').trim();
const model = String(args.get('model') || process.env.OLLAMA_MODEL || 'gemma4:e4b');
const ollama = String(args.get('ollama') || process.env.OLLAMA_URL || 'http://127.0.0.1:11434').replace(/\/+$/, '');

if (!token) {
  console.error('Укажите ключ агента: node scripts/chat-ai-agent.mjs --token <ключ>. Ключ — в админке: Чаты → Настройки ИИ.');
  process.exit(1);
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const log = (...parts) => console.log(new Date().toLocaleTimeString('ru-RU'), ...parts);
let ollamaReady = false;
let ollamaCheckedAt = 0;
let stopping = false;

async function checkOllama() {
  try {
    const response = await fetch(`${ollama}/api/tags`, { signal: AbortSignal.timeout(4000) });
    const data = await response.json();
    const names = Array.isArray(data?.models) ? data.models.map((item) => String(item?.name || '')) : [];
    const ready = names.includes(model);
    if (ready !== ollamaReady) log(ready ? `Ollama готов, модель ${model}.` : `В Ollama нет модели ${model}. Выполните: ollama pull ${model}`);
    ollamaReady = ready;
  } catch {
    if (ollamaReady || !ollamaCheckedAt) log('Ollama не отвечает. Запустите Ollama — агент подождёт.');
    ollamaReady = false;
  }
  ollamaCheckedAt = Date.now();
}

async function callServer(path, body) {
  const response = await fetch(`${server}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(20_000),
  });
  if (response.status === 401) throw Object.assign(new Error('Сервер не принял ключ агента. Возьмите новый ключ в админке.'), { fatal: true });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data?.error || `HTTP ${response.status}`);
  return data;
}

async function answer(task) {
  const response = await fetch(`${ollama}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      stream: false,
      think: false,
      keep_alive: '30m',
      options: task.options || { temperature: 0.3, num_predict: 450 },
      messages: task.messages,
    }),
    signal: AbortSignal.timeout(120_000),
  });
  if (!response.ok) throw new Error(`Ollama HTTP ${response.status}`);
  const data = await response.json();
  const text = String(data?.message?.content || '').trim();
  if (!text) throw new Error('Ollama вернул пустой ответ');
  return text;
}

async function main() {
  log(`Агент чата M.Savdo: сервер ${server}, Ollama ${ollama}.`);
  let idleDelay = 2500;
  while (!stopping) {
    if (!ollamaReady || Date.now() - ollamaCheckedAt > 60_000) await checkOllama();
    if (!ollamaReady) { await sleep(15_000); continue; }
    try {
      const task = await callServer('/api/chat-agent/claim', { model });
      if (task.idle) { await sleep(idleDelay); continue; }
      log(`Чат #${task.conversation_id}: отвечаю…`);
      try {
        const text = await answer(task);
        const result = await callServer('/api/chat-agent/reply', { claim_id: task.claim_id, conversation_id: task.conversation_id, text });
        log(result.dropped ? `Чат #${task.conversation_id}: менеджер ответил раньше, ответ ИИ не отправлен.` : `Чат #${task.conversation_id}: ответ отправлен.`);
      } catch (error) {
        log(`Чат #${task.conversation_id}: ошибка ИИ — ${error.message}`);
        ollamaCheckedAt = 0;
        await callServer('/api/chat-agent/reply', { claim_id: task.claim_id, conversation_id: task.conversation_id, error: String(error.message).slice(0, 200) }).catch(() => undefined);
      }
    } catch (error) {
      if (error.fatal) { console.error(error.message); process.exit(1); }
      log(`Нет связи с сервером: ${error.message}`);
      await sleep(10_000);
    }
  }
}

process.on('SIGINT', () => { stopping = true; log('Агент остановлен.'); process.exit(0); });
main();
