#!/usr/bin/env node
// M.Savdo chat agent: answers customers in the site chat with the local AI (Ollama) on this computer,
// and, whenever no customer waits, keeps training the shop's knowledge base (chats, products, internet articles) (see src/utils/chatLearning.ts).
// It polls the shop server, so the computer needs no open port.
// While it runs, customers see "ИИ-помощник онлайн"; when it stops, the chat waits for the admin.
//
//   Autostart with Windows (once):  scripts\install-chat-agent.cmd
//   By hand:                        node scripts/chat-ai-agent.mjs [--token <ключ>]
//
// The key (admin: Чаты → Настройки ИИ → Скопировать ключ) comes from --token, CHAT_AGENT_TOKEN,
// or scripts/chat-agent-token.txt; the file is re-read while the key is missing or rejected.
// Options (or environment variables):
//   --server  MSAVDO_SERVER   default https://api.msavdo.shop
//   --model   OLLAMA_MODEL    default gemma4:e4b
//   --ollama  OLLAMA_URL      default http://127.0.0.1:11434
// Requires Node.js 18+ and Ollama with the model pulled (ollama pull gemma4:e4b). Ollama is started if it is not running.

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = new Map();
for (let index = 2; index < process.argv.length; index += 1) {
  const key = process.argv[index];
  if (key.startsWith('--')) { args.set(key.slice(2), process.argv[index + 1] ?? ''); index += 1; }
}
const server = String(args.get('server') || process.env.MSAVDO_SERVER || 'https://api.msavdo.shop').replace(/\/+$/, '');
const model = String(args.get('model') || process.env.OLLAMA_MODEL || 'gemma4:e4b');
const ollama = String(args.get('ollama') || process.env.OLLAMA_URL || 'http://127.0.0.1:11434').replace(/\/+$/, '');
const fixedToken = String(args.get('token') || process.env.CHAT_AGENT_TOKEN || '').trim();
const tokenFile = path.join(here, 'chat-agent-token.txt');
const logFile = path.join(here, 'chat-agent.log');
const LOCK_PORT = 47831;
const LEARN_CHECK_MS = 10 * 60_000;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
// Always to the log file (under autostart the window is hidden), and to the window when there is one.
function log(...parts) {
  const line = `${new Date().toLocaleString('ru-RU')} ${parts.join(' ')}`;
  if (process.stdout.isTTY) console.log(line);
  try {
    if (fs.existsSync(logFile) && fs.statSync(logFile).size > 2_000_000) fs.renameSync(logFile, `${logFile}.old`);
    fs.appendFileSync(logFile, `${line}\n`);
  } catch { /* the log is best effort */ }
}

function readToken() {
  if (fixedToken) return fixedToken;
  try { return fs.readFileSync(tokenFile, 'utf8').replace(/^\uFEFF/, '').trim(); } catch { return ''; }
}

/** One agent per computer: the autostart task and a hand-started copy must not answer twice. */
function takeLock() {
  return new Promise((resolve) => {
    const lock = net.createServer();
    lock.once('error', () => resolve(false));
    lock.listen(LOCK_PORT, '127.0.0.1', () => { lock.unref(); resolve(true); });
  });
}

let token = '';
let ollamaReady = false;
let ollamaCheckedAt = 0;
let ollamaStartedAt = 0;
let learnNextAt = 0;
let stopping = false;

function findOllama() {
  const candidates = [
    process.env.OLLAMA_EXE,
    path.join(process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local'), 'Programs', 'Ollama', 'ollama.exe'),
    'C:\\Program Files\\Ollama\\ollama.exe',
    '/usr/local/bin/ollama',
    '/usr/bin/ollama',
  ].filter(Boolean);
  return candidates.find((file) => { try { return fs.statSync(file).isFile(); } catch { return false; } }) || 'ollama';
}

/** Starts `ollama serve` in the background when Ollama does not answer (at most every 2 minutes). */
function startOllama() {
  if (!/^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/i.test(ollama) || Date.now() - ollamaStartedAt < 120_000) return;
  ollamaStartedAt = Date.now();
  try {
    const child = spawn(findOllama(), ['serve'], { detached: true, stdio: 'ignore', windowsHide: true });
    child.on('error', (error) => log(`Не удалось запустить Ollama: ${error.message}`));
    child.unref();
    log('Ollama не отвечал — запускаю ollama serve.');
  } catch (error) {
    log(`Не удалось запустить Ollama: ${error.message}`);
  }
}

async function checkOllama() {
  try {
    const response = await fetch(`${ollama}/api/tags`, { signal: AbortSignal.timeout(4000) });
    const data = await response.json();
    const names = Array.isArray(data?.models) ? data.models.map((item) => String(item?.name || '')) : [];
    const ready = names.includes(model);
    if (ready !== ollamaReady || !ollamaCheckedAt) log(ready ? `Ollama готов, модель ${model}.` : `В Ollama нет модели ${model}. Выполните: ollama pull ${model}`);
    ollamaReady = ready;
  } catch {
    if (ollamaReady || !ollamaCheckedAt) log('Ollama не отвечает — жду.');
    ollamaReady = false;
    startOllama();
  }
  ollamaCheckedAt = Date.now();
}

class AuthError extends Error {}

async function callServer(route, body) {
  const response = await fetch(`${server}${route}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(20_000),
  });
  if (response.status === 401) throw new AuthError('Сервер не принял ключ агента.');
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data?.error || `HTTP ${response.status}`);
  return data;
}

async function askOllama(task, timeoutMs) {
  const response = await fetch(`${ollama}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      stream: false,
      think: false,
      keep_alive: '30m',
      ...(task.format ? { format: task.format } : {}),
      options: task.options || { temperature: 0.3, num_predict: 450 },
      messages: task.messages,
    }),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) throw new Error(`Ollama HTTP ${response.status}`);
  const data = await response.json();
  const text = String(data?.message?.content || '').trim();
  if (!text) throw new Error('Ollama вернул пустой ответ');
  return text;
}

async function answerCustomer(task) {
  log(`Чат #${task.conversation_id}: отвечаю…`);
  try {
    const text = await askOllama(task, 120_000);
    const result = await callServer('/api/chat-agent/reply', { claim_id: task.claim_id, conversation_id: task.conversation_id, text });
    log(result.dropped ? `Чат #${task.conversation_id}: менеджер ответил раньше, ответ ИИ не отправлен.` : `Чат #${task.conversation_id}: ответ отправлен.`);
  } catch (error) {
    if (error instanceof AuthError) throw error;
    log(`Чат #${task.conversation_id}: ошибка ИИ — ${error.message}`);
    ollamaCheckedAt = 0;
    await callServer('/api/chat-agent/reply', { claim_id: task.claim_id, conversation_id: task.conversation_id, error: String(error.message).slice(0, 200) }).catch(() => undefined);
  }
}

/** One learning lesson, only when no customer waits. Returns true if there was one (check again soon). */
async function learnOnce() {
  if (Date.now() < learnNextAt) return false;
  const task = await callServer('/api/chat-agent/learn/claim', { model });
  // The server says when the next lesson is due (a short pause between lessons); older servers say nothing.
  if (task.idle) { learnNextAt = Date.now() + (Number(task.retry_in) > 0 ? Number(task.retry_in) : LEARN_CHECK_MS); return false; }
  log(`Обучение: ${task.label}…`);
  let items = [];
  let failure;
  try {
    const parsed = JSON.parse(await askOllama(task, 300_000));
    items = Array.isArray(parsed?.items) ? parsed.items : [];
  } catch (error) {
    failure = String(error.message || error).slice(0, 200);
  }
  const result = await callServer('/api/chat-agent/learn/submit', failure ? { task_id: task.task_id, error: failure } : { task_id: task.task_id, items });
  log(failure ? `Обучение: ошибка — ${failure}` : `Обучение: добавлено ${result.added} ответов (уроков сегодня: ${result.done}).`);
  return true;
}

async function main() {
  if (!(await takeLock())) { log('Агент уже запущен на этом компьютере — второй не нужен.'); return; }
  log(`Агент чата M.Savdo: сервер ${server}, Ollama ${ollama}, модель ${model}.`);
  let tokenWarned = false;
  while (!stopping) {
    token = readToken();
    if (!token) {
      if (!tokenWarned) log(`Нет ключа агента. Скопируйте его в админке (Чаты → Настройки ИИ) и запустите scripts\\install-chat-agent.cmd — или сохраните в ${tokenFile}.`);
      tokenWarned = true;
      await sleep(30_000);
      continue;
    }
    tokenWarned = false;
    if (!ollamaReady || Date.now() - ollamaCheckedAt > 60_000) await checkOllama();
    if (!ollamaReady) { await sleep(15_000); continue; }
    try {
      const task = await callServer('/api/chat-agent/claim', { model });
      if (!task.idle) { await answerCustomer(task); continue; }
      if (await learnOnce()) continue;
      await sleep(2500);
    } catch (error) {
      if (error instanceof AuthError) {
        log(`${error.message} Возьмите ключ в админке и запустите scripts\\install-chat-agent.cmd. Повтор через минуту.`);
        await sleep(60_000);
      } else {
        log(`Нет связи с сервером: ${error.message}`);
        await sleep(10_000);
      }
    }
  }
}

process.on('SIGINT', () => { stopping = true; log('Агент остановлен.'); process.exit(0); });
process.on('unhandledRejection', (error) => log(`Ошибка: ${error?.message || error}`));
process.on('uncaughtException', (error) => log(`Ошибка: ${error?.message || error}`));
main().catch((error) => { log(`Агент упал: ${error?.message || error}`); process.exit(1); });
