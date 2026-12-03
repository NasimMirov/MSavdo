// M.Savdo video worker: keeps copies of product videos in R2 and serves them
// from the Cloudflare node nearest to the buyer (Dushanbe for Tajikistan).
//
//   GET  /v/<key>.mp4          public playback, supports Range requests
//   POST /ingest {url, key}    copy a video from the marketplace CDN (server only)
//   PUT  /object?key=...       store a light copy made by the server (server only)
//   DELETE /object?key=...     remove a copy of a deleted product video (server only)

const ALLOWED_SOURCE_HOSTS = ['alicdn.com', 'taobao.com', 'tbcdn.cn', '1688.com', 'tmall.com', 'alibaba.com', 'aliyuncs.com'];
const KEY_RE = /^v\/[a-f0-9]{32}(-lite|-360)?\.mp4$/;
const MAX_VIDEO_BYTES = 100 * 1024 * 1024;
const SOURCE_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124 Safari/537.36',
  Referer: 'https://detail.1688.com/',
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if ((request.method === 'GET' || request.method === 'HEAD') && url.pathname.startsWith('/v/')) {
      return serveVideo(request, env, url.pathname.slice(1));
    }
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders() });
    if (!isAuthorized(request, env)) return json({ error: 'unauthorized' }, 401);
    if (request.method === 'POST' && url.pathname === '/ingest') return ingestVideo(request, env);
    if (request.method === 'PUT' && url.pathname === '/object') return storeVideo(request, url, env);
    if (request.method === 'DELETE' && url.pathname === '/object') return deleteVideo(url, env);
    return json({ error: 'not found' }, 404);
  },
};

function corsHeaders() {
  return { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Range', 'Access-Control-Expose-Headers': 'Content-Length, Content-Range, Accept-Ranges' };
}

function json(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

function isAuthorized(request, env) {
  const secret = env.MIRROR_SECRET || '';
  const given = request.headers.get('Authorization') || '';
  if (secret.length < 24 || given.length !== secret.length + 7) return false;
  // Constant-time comparison of "Bearer <secret>".
  const expected = `Bearer ${secret}`;
  let diff = 0;
  for (let index = 0; index < expected.length; index++) diff |= expected.charCodeAt(index) ^ given.charCodeAt(index);
  return diff === 0;
}

function isAllowedSource(url) {
  return (url.protocol === 'https:' || url.protocol === 'http:')
    && ALLOWED_SOURCE_HOSTS.some((host) => url.hostname === host || url.hostname.endsWith(`.${host}`));
}

async function serveVideo(request, env, key) {
  if (!KEY_RE.test(key)) return new Response('Not found', { status: 404 });
  const object = await env.BUCKET.get(key, { range: request.headers, onlyIf: request.headers });
  if (!object) return new Response('Not found', { status: 404 });

  const headers = new Headers(corsHeaders());
  object.writeHttpMetadata(headers);
  headers.set('ETag', object.httpEtag);
  headers.set('Accept-Ranges', 'bytes');
  headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  if (!('body' in object)) return new Response(null, { status: 304, headers });

  let status = 200;
  let length = object.size;
  if (object.range && request.headers.has('Range')) {
    // R2 may report every field of the range, some of them undefined, so check the numbers themselves.
    // A broken Content-Range (e.g. "NaN-NaN") makes Safari on iPhone refuse the video.
    const range = object.range;
    const offset = typeof range.suffix === 'number'
      ? Math.max(0, object.size - range.suffix)
      : (typeof range.offset === 'number' ? range.offset : 0);
    length = typeof range.length === 'number' ? range.length : object.size - offset;
    headers.set('Content-Range', `bytes ${offset}-${offset + length - 1}/${object.size}`);
    status = 206;
  }
  headers.set('Content-Length', String(length));
  return new Response(request.method === 'HEAD' ? null : object.body, { status, headers });
}

async function ingestVideo(request, env) {
  const body = await request.json().catch(() => ({}));
  const key = typeof body.key === 'string' ? body.key : '';
  if (!KEY_RE.test(key)) return json({ error: 'bad key' }, 400);
  let source;
  try {
    source = new URL(body.url);
  } catch {
    return json({ error: 'bad url' }, 400);
  }
  if (!isAllowedSource(source)) return json({ error: 'source host is not allowed' }, 400);

  const existing = await env.BUCKET.head(key);
  if (existing) return json({ key, size: existing.size, existed: true });

  const upstream = await fetch(source, { headers: SOURCE_HEADERS, redirect: 'follow' });
  if (!isAllowedSource(new URL(upstream.url || source.toString()))) return json({ error: 'redirected to a host that is not allowed' }, 502);
  if (!upstream.ok || !upstream.body) return json({ error: `source answered ${upstream.status}` }, 502);
  const contentType = (upstream.headers.get('Content-Type') || '').toLowerCase();
  if (contentType && !contentType.startsWith('video/') && !contentType.startsWith('application/octet-stream')) {
    return json({ error: `source is not a video (${contentType})` }, 502);
  }
  const size = Number(upstream.headers.get('Content-Length'));
  if (!Number.isFinite(size) || size <= 0) return json({ error: 'source did not report the file size' }, 502);
  if (size > MAX_VIDEO_BYTES) return json({ error: 'video is larger than 100 MB' }, 413);

  // R2 needs the length up front when it receives a stream.
  const { readable, writable } = new FixedLengthStream(size);
  const piping = upstream.body.pipeTo(writable);
  const object = await env.BUCKET.put(key, readable, {
    httpMetadata: { contentType: 'video/mp4', cacheControl: 'public, max-age=31536000, immutable' },
    customMetadata: { sourceHost: source.hostname },
  });
  await piping;
  return json({ key, size: object.size });
}

async function storeVideo(request, url, env) {
  const key = url.searchParams.get('key') || '';
  if (!KEY_RE.test(key)) return json({ error: 'bad key' }, 400);
  const size = Number(request.headers.get('Content-Length'));
  if (!Number.isFinite(size) || size <= 0 || !request.body) return json({ error: 'empty body' }, 400);
  if (size > MAX_VIDEO_BYTES) return json({ error: 'video is larger than 100 MB' }, 413);
  const object = await env.BUCKET.put(key, request.body, {
    httpMetadata: { contentType: 'video/mp4', cacheControl: 'public, max-age=31536000, immutable' },
  });
  return json({ key, size: object.size });
}

async function deleteVideo(url, env) {
  const key = url.searchParams.get('key') || '';
  if (!KEY_RE.test(key)) return json({ error: 'bad key' }, 400);
  await env.BUCKET.delete(key);
  return json({ key, deleted: true });
}
