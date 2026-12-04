/**
 * Импорт товаров с маркетплейсов (1688, Taobao, Tmall…) с телефона без расширения.
 *
 * Схема: закладка-букмарклет в Chrome на телефоне собирает HTML открытой страницы товара
 * и передаёт его через postMessage во вкладку админки `/?import-receiver=1` (ImportReceiver).
 * Вкладка работает в той же сессии админки и отправляет данные в /api/parse-product-html.
 * На странице маркетплейса не бывает ни ключей, ни токенов — только адрес нашей вкладки.
 */

export const IMPORT_RECEIVER_PARAM = 'import-receiver';
export const IMPORT_CHANNEL = 'msavdo-import';

/** Наибольший размер HTML в байтах: общий лимит JSON на сервере 2 МБ. */
export const MAX_IMPORT_HTML_BYTES = 1_900_000;

const MARKET_DOMAINS = ['1688.com', 'taobao.com', 'tmall.com', 'tmall.hk', 'alibaba.com', 'yangkeduo.com', 'pinduoduo.com'];

export function isMarketplaceHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return MARKET_DOMAINS.some((domain) => host === domain || host.endsWith(`.${domain}`));
}

export function isMarketplaceOrigin(origin: string): boolean {
  try {
    const url = new URL(origin);
    return url.protocol === 'https:' && isMarketplaceHost(url.hostname);
  } catch {
    return false;
  }
}

/** Страница конкретного товара (а не поиск или главная). */
export function isMarketplaceProductUrl(value: string): boolean {
  try {
    const url = new URL(value);
    if ((url.protocol !== 'https:' && url.protocol !== 'http:') || !isMarketplaceHost(url.hostname)) return false;
    const path = url.pathname;
    return /\/offer\/\d+\.html$/i.test(path)
      || /\/product\/\d+\/?$/i.test(path)
      || (/\/(?:item|detail)\.htm$/i.test(path) && url.searchParams.has('id'))
      || url.searchParams.has('offerId')
      || (/\/goods\d*\.html$/i.test(path) && url.searchParams.has('goods_id'));
  } catch {
    return false;
  }
}

/** Убирает из HTML то, что не нужно парсеру (стили, svg, комментарии), чтобы уложиться в лимит. */
export function compactProductHtml(html: string): string {
  return html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, '')
    .replace(/<link\b[^>]*rel=["']?(?:stylesheet|preload|prefetch|dns-prefetch|preconnect)[^>]*>/gi, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n\s*\n+/g, '\n');
}

export function utf8Length(value: string): number {
  return new TextEncoder().encode(value).length;
}

/**
 * Скрипт, который собирает данные страницы товара (тот же отбор фото и видео,
 * что у расширения Chrome). Возвращает объект { url, title, html, images, video_urls }.
 */
const COLLECT_SOURCE = String.raw`function(){var html=document.documentElement.outerHTML;var images=new Map();function addImage(value,el,bonus){if(!value||typeof value!=='string'||value.indexOf('blob:')===0||value.indexOf('data:')===0)return;try{var u=new URL(value,document.baseURI);if((u.protocol!=='http:'&&u.protocol!=='https:')||/\.(?:svg|gif|ico)(?:[?#]|$)/i.test(u.href))return;var gallery=!!(el&&el.closest&&el.closest("[class*='gallery' i],[class*='photo' i],[class*='picture' i],[class*='sku' i],[class*='video' i],[class*='swiper' i],[class*='slider' i]"));if(el&&!gallery&&!bonus)return;var rect=el&&el.getBoundingClientRect?el.getBoundingClientRect():null,w=rect&&rect.width||Number(el&&el.getAttribute&&el.getAttribute('width'))||el&&el.naturalWidth||0,h=rect&&rect.height||Number(el&&el.getAttribute&&el.getAttribute('height'))||el&&el.naturalHeight||0;var score=Math.min(w*h,2500000)+(gallery?500000:0)+(bonus||0);images.set(u.href,Math.max(images.get(u.href)||0,score));}catch(e){}}document.querySelectorAll('img').forEach(function(el){['data-zoom-image','data-original','data-large','data-lazy-src','data-src','src'].forEach(function(k){addImage(el.getAttribute(k),el,0);});[el.getAttribute('srcset'),el.getAttribute('data-srcset')].forEach(function(s){if(s)s.split(',').forEach(function(part){addImage(part.trim().split(/\s+/)[0],el,0);});});});document.querySelectorAll('video[poster]').forEach(function(el){addImage(el.getAttribute('poster'),el,350000);});var og=document.querySelector('meta[property="og:image"]');if(og)addImage(og.content,og,-100000);var imageList=Array.from(images.entries()).sort(function(a,b){return b[1]-a[1];}).slice(0,32).map(function(e){return e[0];});var videos=new Set();function addVideo(value,key){if(!value||typeof value!=='string'||/poster|image|cover/i.test(key||'')||value.indexOf('blob:')===0||value.indexOf('data:')===0)return;value=value.replace(/\\u002F/gi,'/').replace(/\\\//g,'/').replace(/&amp;/gi,'&');try{var u=new URL(value,document.baseURI);if((u.protocol==='http:'||u.protocol==='https:')&&!/\.(?:jpe?g|png|webp|gif)(?:[?#]|$)/i.test(u.href)&&u.href.length<=2048)videos.add(u.href);}catch(e){}}document.querySelectorAll('video,video source,[data-video-url],[data-play-url],[data-video-src]').forEach(function(el){['src','data-src','data-video-url','data-play-url','data-video-src','data-url'].forEach(function(k){addVideo(el.currentSrc||el.getAttribute(k),k);});});document.querySelectorAll('meta[property*="video" i],meta[name*="video" i],link[href*=".mp4" i],link[href*=".m3u8" i]').forEach(function(el){addVideo(el.content||el.href,'url');});document.querySelectorAll('script:not([src])').forEach(function(script){var text=script.textContent||'';if(text.length>1000000||!/video|playurl|mediaurl/i.test(text))return;var re=/(?:videoUrl|playUrl|video_url|videoAddress|mediaUrl)\s*["']?\s*[:=]\s*["']([^"'\s<>]+)/gi,m;while((m=re.exec(text)))addVideo(m[1],'videoUrl');});performance.getEntriesByType('resource').forEach(function(r){if(/\.(?:mp4|m3u8|m4v|mov|flv|mpd)(?:[?#]|$)|(?:cloud\.video\.taobao\.com|video\.alicdn\.com|video\.taobaocdn\.com)/i.test(r.name))addVideo(r.name,'url');});return{url:location.href,title:document.title,html:html,images:imageList,video_urls:Array.from(videos).slice(0,12)};}`;

/**
 * Код закладки. При запуске на странице товара открывает вкладку админки и передаёт туда страницу.
 * Если Chrome заблокировал вкладку, внизу страницы появляется жёлтая кнопка — нажатие на неё
 * считается действием пользователя, и вкладка откроется.
 */
export function buildImportBookmarklet(adminOrigin: string): string {
  const origin = JSON.stringify(adminOrigin);
  const source = String.raw`(function(){var O=${origin},R=O+'/?${IMPORT_RECEIVER_PARAM}=1',collect=${COLLECT_SOURCE};var b=document.getElementById('msavdo-import-btn');if(!b){b=document.createElement('button');b.id='msavdo-import-btn';b.type='button';b.style.cssText='position:fixed;z-index:2147483647;left:50%;bottom:calc(16px + env(safe-area-inset-bottom));transform:translateX(-50%);max-width:92vw;padding:14px 22px;border:0;border-radius:999px;background:#f4c542;color:#111;font:700 16px/1.2 system-ui,sans-serif;box-shadow:0 8px 28px rgba(0,0,0,.35)';document.body.appendChild(b);b.onclick=function(){send();};}function label(t){b.textContent=t;}function send(){var data;try{data=collect();}catch(e){label('⚠️ Не удалось прочитать страницу');return;}var w=window.open(R,'_blank');if(!w){label('📥 Нажмите, чтобы отправить в M.Savdo');return;}label('⏳ Отправляю в M.Savdo…');var sent=false,finished=false;function onMsg(e){if(e.origin!==O||e.source!==w||!e.data)return;if(e.data.type==='msavdo-import-ready'&&!sent){sent=true;w.postMessage({type:'msavdo-import-page',page:data},O);}else if(e.data.type==='msavdo-import-result'){finished=true;window.removeEventListener('message',onMsg);label((e.data.ok?'✅ ':'⚠️ ')+(e.data.message||'')+' · ещё раз');}}window.addEventListener('message',onMsg);setTimeout(function(){if(!finished)label(sent?'⏳ Обрабатывается — посмотрите вкладку M.Savdo':'⚠️ Вкладка M.Savdo не ответила · ещё раз');},45000);}send();})();`;
  return `javascript:${encodeURIComponent(source).replace(/%20/g, ' ')}`;
}
