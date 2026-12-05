/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { lazy, Suspense, useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Product, Category, CartItem } from './types';
import { ProductCard } from './components/ProductCard';
import { ProductShareButton } from './components/ProductShareButton';
import { ToastContainer, ToastItem } from './components/Toast';
import HeaderLeaves from './components/HeaderLeaves';
import { apiFetch, apiUrl } from './api';
import { useI18n } from './i18n';
import { useModalA11y } from './hooks/useModalA11y';
import { dropHistoryEntry, pushHistoryEntry, useBackButtonClose } from './utils/historyLayers';
import { addCartItem, mergeCartItems, MAX_CART_QUANTITY } from './utils/cart';
import { readInitialCatalogCache, writeInitialCatalogCache } from './utils/catalogCache';
import { shuffleVideoItems } from './utils/videoShuffle';
import { videoOrigins, videoPreload, videoSourceCandidates } from './utils/videoSources';
import { videoFit } from './utils/videoFit';
import { calculateDiscountedPriceTjs } from './utils/pricing';
import { categoryLabel, clearRecentSearches, highlightParts, matchCategories, readRecentSearches, rememberSearch, searchAlternatives } from './utils/searchAssist';
import { AmbientBackdrop, PlayPauseFlash, VideoProductCard, VideoScrubber } from './components/VideoFeedParts';
import { ChatWidget } from './components/ChatWidget';
import {
  Search,
  ShoppingBasket,
  Package,
  Gauge,
  Volume2,
  VolumeX,
  Lock,
  X,
  MessageCircle,
  Home,
  CheckCircle2,
  ChevronDown,
  SlidersHorizontal,
  Menu,
  Instagram,
  Send,
  Youtube,
  Video,
  Mic,
  Clock3,
  TrendingUp,
  LayoutGrid,
} from 'lucide-react';

const BRAND_LOGO_URL = '/msavdo-logo.webp';
const AdminPanel = lazy(() => import('./components/AdminPanel').then((module) => ({ default: module.AdminPanel })));
const ProductDetailModal = lazy(() => import('./components/ProductDetailModal').then((module) => ({ default: module.ProductDetailModal })));
const CartDrawer = lazy(() => import('./components/CartDrawer').then((module) => ({ default: module.CartDrawer })));
const RulesView = lazy(() => import('./components/RulesView').then((module) => ({ default: module.RulesView })));
const PrivacyView = lazy(() => import('./components/PrivacyView').then((module) => ({ default: module.PrivacyView })));

/** Direct addresses of the legal pages (TikTok and other services link to them). */
const LEGAL_PAGE_PATHS: Record<string, 'rules' | 'privacy'> = { '/terms': 'rules', '/privacy': 'privacy' };
const SettingsModal = lazy(() => import('./components/SettingsModal').then((module) => ({ default: module.SettingsModal })));

type VideoFeedProduct = Pick<Product, 'id' | 'title' | 'main_image' | 'images' | 'delivery_type' | 'availability' | 'min_price_tjs' | 'max_price_tjs'> & {
  in_stock?: boolean;
  variant_count?: number;
};

// `src` is the direct CDN link when the server could resolve it, `source` the original link.
type VideoFeedItem = { product: VideoFeedProduct; src: string; source?: string };

type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
};

function getSpeechRecognition(): (new () => SpeechRecognitionLike) | undefined {
  if (typeof window === 'undefined') return undefined;
  const scope = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return scope.SpeechRecognition || scope.webkitSpeechRecognition;
}

function Highlighted({ text, query }: { text: string; query: string }) {
  return (
    <>
      {highlightParts(text, query).map((part, index) => part.match
        ? <mark key={index} className="rounded-sm bg-amber-200/80 px-0.5 font-bold text-inherit">{part.text}</mark>
        : <React.Fragment key={index}>{part.text}</React.Fragment>)}
    </>
  );
}

function hintPrice(product: Product): { from: boolean; value: number } {
  const min = calculateDiscountedPriceTjs(product.min_price_tjs || 0, product.discount_percent || 0);
  const max = calculateDiscountedPriceTjs(product.max_price_tjs || product.min_price_tjs || 0, product.discount_percent || 0);
  return { from: max > min, value: min };
}

function findCategoryById(categories: Category[], id: number | null): Category | null {
  if (id === null) return null;
  for (const category of categories) {
    if (category.id === id) return category;
    const nested = findCategoryById(category.subcategories || [], id);
    if (nested) return nested;
  }
  return null;
}

const proxiedVideoUrl = (src: string) => apiUrl(`/api/video-proxy?url=${encodeURIComponent(src)}`);

function categoryHasDescendant(category: Category, id: number | null): boolean {
  return category.id === id || (category.subcategories || []).some((child) => categoryHasDescendant(child, id));
}

function findCategoryParent(categories: Category[], id: number): Category | null {
  for (const category of categories) {
    if ((category.subcategories || []).some((child) => child.id === id)) return category;
    const nested = findCategoryParent(category.subcategories || [], id);
    if (nested) return nested;
  }
  return null;
}

const FEED_SNAP_MS = 300;

function feedTrackTransform(index: number, offsetPx: number): string {
  return `translate3d(0, calc(${-index * 100}% + ${Math.round(offsetPx)}px), 0)`;
}

function VideoFeed({ products, initialProductId, onOpenProduct, onBack }: { products: Product[]; initialProductId?: number; onOpenProduct: (product: Product) => void; onBack: () => void }) {
  const [feedVideos, setFeedVideos] = useState<VideoFeedItem[] | null>(null);
  const [feedSeed] = useState(() => crypto.randomUUID());
  const [hasMoreVideos, setHasMoreVideos] = useState(false);
  const [nextVideoOffset, setNextVideoOffset] = useState(0);
  const [activeIndex, setActiveIndex] = useState(() => Math.max(0, initialProductId ? products.findIndex((product) => product.id === initialProductId) : 0));
  const [playbackRate, setPlaybackRate] = useState(1);
  const [muted, setMuted] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [transitioning, setTransitioning] = useState(false);
  const [mediaState, setMediaState] = useState<'loading' | 'ready' | 'blocked' | 'error'>('loading');
  const [flash, setFlash] = useState<{ playing: boolean; key: number } | null>(null);
  const [videoSizes, setVideoSizes] = useState<Record<string, { width: number; height: number }>>({});
  const [boxSize, setBoxSize] = useState({ width: 0, height: 0 });
  const sectionRef = useRef<HTMLElement | null>(null);
  // Which playback candidate each video is on (direct link → original link → proxy).
  const [sourceAttempts, setSourceAttempts] = useState<Record<string, number>>({});
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([]);
  const touchStart = useRef<{ y: number; x: number; time: number; axis: 'x' | 'y' | null } | null>(null);
  const swipeConsumed = useRef(false);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const openingProductRef = useRef(0);
  const transitionLockUntil = useRef(0);
  const loadingMoreRef = useRef(false);

  const loadVideos = useCallback(async (offset: number, replace = false) => {
    if (!replace && loadingMoreRef.current) return;
    loadingMoreRef.current = true;
    try {
      const response = await apiFetch(`/api/videos?limit=24&offset=${offset}&seed=${encodeURIComponent(feedSeed)}`);
      if (!response.ok) throw new Error('Video feed failed');
      const data = await response.json() as { videos?: VideoFeedItem[]; hasMore?: boolean; nextOffset?: number };
      const nextVideos = Array.isArray(data.videos) ? data.videos : [];
      setFeedVideos((current) => replace ? nextVideos : [...(current || []), ...nextVideos]);
      setHasMoreVideos(data.hasMore === true || nextVideos.length === 24);
      setNextVideoOffset(typeof data.nextOffset === 'number' ? data.nextOffset : offset + 24);
    } catch {
      if (replace) setFeedVideos([]);
    } finally {
      loadingMoreRef.current = false;
    }
  }, [feedSeed]);

  useEffect(() => {
    void loadVideos(0, true);
  }, [loadVideos]);

  const fallbackVideos = products.flatMap((product) => {
    const sources = [...new Set([...(Array.isArray(product.video_urls) ? product.video_urls : []), product.video_url || '', product.youtube_url || ''].map((url) => url.trim()).filter(Boolean))];
    return sources.map((src) => {
      const cdnUrl = product.video_cdn?.[src];
      return { product, src: cdnUrl || src, source: cdnUrl ? src : undefined as string | undefined };
    });
  });
  const videos = feedVideos?.length
    ? feedVideos
    : shuffleVideoItems(fallbackVideos, feedSeed, (item) => `${item.product.id}:${item.src}`);

  const activeProduct = videos[activeIndex]?.product;
  const galleryImages = useMemo(() => {
    if (!activeProduct) return [];
    return [...new Set([activeProduct.main_image || '', ...(activeProduct.images || '').split(',')].map((image) => image.trim()).filter(Boolean))];
  }, [activeProduct]);

  useEffect(() => {
    setGalleryIndex(0);
    const interval = window.setInterval(() => {
      if (galleryImages.length > 1) setGalleryIndex((index) => (index + 1) % galleryImages.length);
    }, 2200);
    return () => window.clearInterval(interval);
  }, [activeIndex, galleryImages.length]);

  useEffect(() => {
    setFlash(null);
  }, [activeIndex]);

  // The feed size decides how much each video is zoomed.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const update = () => setBoxSize({ width: section.clientWidth, height: section.clientHeight });
    update();
    const observer = new ResizeObserver(update);
    observer.observe(section);
    return () => observer.disconnect();
  }, [videos.length > 0]);

  useEffect(() => {
    const activeVideo = videoRefs.current[activeIndex];
    // A preloaded next video is already buffered: show it at once, without a spinner.
    setMediaState(activeVideo && activeVideo.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA ? 'ready' : 'loading');
    videoRefs.current.forEach((video, index) => {
      if (!video) return;
      video.playbackRate = playbackRate;
      video.muted = muted;
      video.preload = videoPreload(index, activeIndex);
      if (index === activeIndex && playing) {
        // Ask to play right away: the browser starts as soon as the first frames arrive.
        void video.play().catch((error: unknown) => {
          if (error instanceof DOMException && error.name === 'NotAllowedError') {
            setPlaying(false);
            setMediaState('blocked');
          }
        });
      } else if (index !== activeIndex) {
        video.pause();
        video.currentTime = 0;
      }
    });
  }, [activeIndex, videos.length, playbackRate, muted, playing]);

  // Open connections to the video CDN before the video elements ask for data.
  const upcomingSources = videos.slice(activeIndex, activeIndex + 4).map((item) => item.src).join('\n');
  useEffect(() => {
    const links = videoOrigins(upcomingSources.split('\n')).map((origin) => {
      const link = document.createElement('link');
      link.rel = 'preconnect';
      link.href = origin;
      document.head.appendChild(link);
      return link;
    });
    return () => links.forEach((link) => link.remove());
  }, [upcomingSources]);

  useEffect(() => {
    if (!initialProductId || !videos.length) return;
    const targetIndex = videos.findIndex((item) => item.product.id === initialProductId);
    if (targetIndex >= 0 && targetIndex !== activeIndex) setActiveIndex(targetIndex);
  }, [initialProductId, videos.length, activeIndex]);

  // A tap on the video pauses or resumes it, like in Reels.
  const togglePlay = () => {
    const video = videoRefs.current[activeIndex];
    if (!video) return;
    if (video.paused) {
      setPlaying(true);
      void video.play().catch(() => setMediaState('blocked'));
      setFlash({ playing: true, key: Date.now() });
    } else {
      video.pause();
      setPlaying(false);
      setFlash({ playing: false, key: Date.now() });
    }
  };

  const seekTo = (time: number) => {
    const video = videoRefs.current[activeIndex];
    if (video) video.currentTime = time;
    setCurrentTime(time);
  };

  const setTrackPosition = (index: number, offsetPx: number, animate: boolean) => {
    const track = trackRef.current;
    if (!track) return;
    track.style.transition = animate ? `transform ${FEED_SNAP_MS}ms cubic-bezier(0.2, 0.8, 0.25, 1)` : 'none';
    track.style.transform = feedTrackTransform(index, offsetPx);
  };

  const move = useCallback((direction: 1 | -1) => {
    if (Date.now() < transitionLockUntil.current || videos.length < 2) return;
    const next = Math.max(0, Math.min(videos.length - 1, activeIndex + direction));
    if (next === activeIndex) return;
    if (direction > 0 && hasMoreVideos && next >= videos.length - 3) void loadVideos(nextVideoOffset);
    transitionLockUntil.current = Date.now() + 180;
    setTransitioning(true);
    setTrackPosition(next, 0, true);
    setActiveIndex(next);
    setCurrentTime(0);
    setDuration(0);
    setPlaying(true);
    window.setTimeout(() => setTransitioning(false), FEED_SNAP_MS);
  }, [activeIndex, hasMoreVideos, loadVideos, nextVideoOffset, videos.length]);

  // The product from the feed may not be in the loaded catalog page: then it is fetched by id.
  const openFeedProduct = useCallback(async (feedProduct: VideoFeedProduct) => {
    const known = products.find((item) => item.id === feedProduct.id);
    if (known) { onOpenProduct(known); return; }
    const request = ++openingProductRef.current;
    try {
      const response = await apiFetch(`/api/products/${feedProduct.id}`);
      if (!response.ok) throw new Error(String(response.status));
      const data = await response.json() as { product?: Product };
      if (request === openingProductRef.current) onOpenProduct((data.product || feedProduct) as Product);
    } catch {
      if (request === openingProductRef.current) onOpenProduct(feedProduct as Product);
    }
  }, [onOpenProduct, products]);

  const handleWheel = (event: React.WheelEvent<HTMLDivElement>) => {
    if (Math.abs(event.deltaY) < 12) return;
    event.preventDefault();
    move(event.deltaY > 0 ? 1 : -1);
  };

  // The feed follows the finger and snaps to the next video on release, like Reels.
  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    swipeConsumed.current = false;
    const target = event.target as HTMLElement;
    if (event.touches.length > 1 || target.closest('select, input, iframe, [data-scrubber]')) {
      touchStart.current = null;
      return;
    }
    const touch = event.touches[0];
    if (!touch) return;
    touchStart.current = { y: touch.clientY, x: touch.clientX, time: Date.now(), axis: null };
  };
  const handleTouchMove = (event: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStart.current;
    const touch = event.touches[0];
    if (!start || !touch) return;
    const deltaY = touch.clientY - start.y;
    const deltaX = touch.clientX - start.x;
    if (!start.axis) {
      if (Math.abs(deltaY) < 8 && Math.abs(deltaX) < 8) return;
      start.axis = Math.abs(deltaY) > Math.abs(deltaX) ? 'y' : 'x';
    }
    if (start.axis !== 'y') return;
    swipeConsumed.current = true;
    // Past the first or the last video the feed stretches a little and springs back.
    const atEdge = (deltaY > 0 && activeIndex === 0) || (deltaY < 0 && activeIndex === videos.length - 1);
    setTrackPosition(activeIndex, atEdge ? deltaY * 0.28 : deltaY, false);
  };
  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStart.current;
    touchStart.current = null;
    const touch = event.changedTouches[0];
    if (!start || !touch || start.axis !== 'y') return;
    const deltaY = start.y - touch.clientY;
    const elapsed = Math.max(1, Date.now() - start.time);
    const velocity = Math.abs(deltaY) / elapsed;
    const height = sectionRef.current?.clientHeight || window.innerHeight;
    const direction: 1 | -1 = deltaY > 0 ? 1 : -1;
    const target = activeIndex + direction;
    if (target >= 0 && target < videos.length && (Math.abs(deltaY) >= height * 0.18 || (Math.abs(deltaY) >= 24 && velocity >= 0.3))) {
      transitionLockUntil.current = 0;
      move(direction);
    } else {
      setTrackPosition(activeIndex, 0, true);
    }
  };
  const handleTouchCancel = () => {
    touchStart.current = null;
    setTrackPosition(activeIndex, 0, true);
  };

  if (videos.length === 0) return <section className="mx-auto max-w-2xl py-6"><button type="button" onClick={onBack} className="mb-4 text-sm font-semibold text-slate-600">← Каталог</button><p className="text-center text-sm text-slate-500">Видео пока нет.</p></section>;

  const windowStart = Math.max(0, activeIndex - 1);
  const windowEnd = Math.min(videos.length, activeIndex + 3);
  const visibleVideos = videos.slice(windowStart, windowEnd).map((item, offset) => ({ ...item, index: windowStart + offset }));

  return <section ref={sectionRef} className="relative h-[100dvh] min-h-0 w-full overflow-hidden bg-slate-950 sm:mx-auto sm:max-w-2xl sm:rounded-none">
    <div className="h-full overflow-hidden overscroll-none touch-none select-none" tabIndex={0} onWheel={handleWheel} onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={handleTouchEnd} onTouchCancel={handleTouchCancel}
      onKeyDown={(event) => { if (event.key === 'ArrowDown' || event.key === 'PageDown') { event.preventDefault(); move(1); } if (event.key === 'ArrowUp' || event.key === 'PageUp') { event.preventDefault(); move(-1); } }}>
      <div ref={trackRef} className="relative h-full w-full will-change-transform" style={{ transform: feedTrackTransform(activeIndex, 0), transition: `transform ${FEED_SNAP_MS}ms cubic-bezier(0.2, 0.8, 0.25, 1)` }}>
        {visibleVideos.map(({ product, src, source, index }) => {
          const sourceKey = `${product.id}-${source || src}`;
          const candidates = videoSourceCandidates({ src, source }, proxiedVideoUrl);
          const attempt = Math.min(sourceAttempts[sourceKey] || 0, candidates.length - 1);
          const youtubeId = src.match(/(?:youtube\.com\/(?:[^/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/|youtube\.com\/shorts\/)([^"&?\/\s]{11})/)?.[1];
          const fullProduct = products.find((item) => item.id === product.id);
          const inStock = (product.availability || product.delivery_type) === 'stock';
          const priceLabel = (product.min_price_tjs || 0) > 0 ? `${(product.max_price_tjs || 0) > (product.min_price_tjs || 0) ? 'от ' : ''}${(product.min_price_tjs || 0).toLocaleString('ru-RU')} сомони` : 'Цена по запросу';
          const isActive = index === activeIndex;
          const videoSize = videoSizes[sourceKey];
          const fit = videoFit(videoSize?.width || 0, videoSize?.height || 0, boxSize.width, boxSize.height);
          return <article key={`${product.id}-${src}`} className={`absolute inset-0 flex h-full w-full items-center justify-center overflow-hidden bg-slate-950 ${transitioning ? 'pointer-events-none' : ''}`} style={{ transform: `translate3d(0, ${index * 100}%, 0)` }} onClickCapture={(event) => { if (!swipeConsumed.current) return; swipeConsumed.current = false; event.preventDefault(); event.stopPropagation(); }} onClick={isActive && !youtubeId ? togglePlay : undefined}>
            {isActive && !youtubeId && !fit.fills && <AmbientBackdrop video={videoRefs.current[index] || null} poster={product.main_image || undefined} active={mediaState === 'ready'} />}
            {product.main_image && isActive && <img src={product.main_image} alt="" className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-300 ${mediaState === 'ready' ? 'opacity-0' : 'opacity-80'}`} />}
            {youtubeId ? <iframe title={product.title} src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=${isActive ? 1 : 0}&controls=1&playsinline=1&rel=0`} className="absolute inset-0 h-full w-full border-0" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen /> : <video ref={(element) => { videoRefs.current[index] = element; }} src={candidates[attempt]} poster={product.main_image || undefined} muted={muted} playsInline loop disablePictureInPicture preload={videoPreload(index, activeIndex)} onLoadStart={() => isActive && setMediaState('loading')} onLoadedMetadata={(event) => { const { videoWidth: width, videoHeight: height } = event.currentTarget; if (width && height) setVideoSizes((current) => current[sourceKey]?.width === width && current[sourceKey]?.height === height ? current : { ...current, [sourceKey]: { width, height } }); }} onLoadedData={(event) => { if (!isActive) return; setMediaState('ready'); setDuration(event.currentTarget.duration || 0); if (playing) void event.currentTarget.play().catch(() => { setPlaying(false); setMediaState('blocked'); }); }} onCanPlay={(event) => { if (!isActive) return; setMediaState('ready'); if (playing && event.currentTarget.paused) void event.currentTarget.play().catch(() => undefined); }} onPlaying={() => isActive && setMediaState('ready')} onWaiting={() => isActive && setMediaState('loading')} onError={() => { if (attempt < candidates.length - 1) { setSourceAttempts((current) => ({ ...current, [sourceKey]: attempt + 1 })); return; } if (isActive) setMediaState('error'); }} onTimeUpdate={(event) => { if (!isActive) return; setCurrentTime(event.currentTarget.currentTime); const length = event.currentTarget.duration; if (Number.isFinite(length) && length > 0) setDuration(length); }} onPlay={() => isActive && setPlaying(true)} onPause={() => isActive && setPlaying(false)} className="absolute inset-0 h-full w-full object-contain transition-transform duration-500 ease-out motion-reduce:transition-none" style={{ transform: `scale(${fit.scale})` }} />}
            {isActive && <PlayPauseFlash state={flash} />}
            {isActive && mediaState !== 'ready' && !youtubeId && <div className="absolute inset-0 z-[1] flex items-center justify-center bg-slate-950/10">{mediaState === 'blocked' ? <button type="button" onClick={(event) => { event.stopPropagation(); const video = videoRefs.current[index]; if (video) void video.play().then(() => { setPlaying(true); setMediaState('ready'); }).catch(() => setMediaState('blocked')); }} className="rounded-full border border-white/30 bg-black/55 px-5 py-3 text-sm font-bold text-white backdrop-blur">Нажмите, чтобы смотреть</button> : mediaState === 'error' ? <div className="rounded-full bg-black/55 px-4 py-2 text-sm font-semibold text-white">Видео временно недоступно</div> : <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/30 border-t-white" aria-label="Загрузка видео" />}</div>}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-slate-950/95 via-slate-950/35 to-transparent" />
            <div className="absolute inset-x-0 top-0 z-10 flex items-start justify-between p-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
              <button type="button" onClick={onBack} aria-label="Назад в каталог" className="flex h-11 w-11 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm"><span aria-hidden="true">←</span></button>
              <div className="flex items-center gap-2">
                {!youtubeId && <>
                  <button type="button" onClick={(event) => { event.stopPropagation(); setMuted((value) => !value); }} aria-label={muted ? 'Включить звук' : 'Выключить звук'} title={muted ? 'Включить звук' : 'Выключить звук'} className="flex h-11 w-11 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm">{muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}</button>
                  <label className="flex h-11 items-center gap-1 rounded-full bg-black/45 px-2.5 text-white backdrop-blur-sm" aria-label="Скорость воспроизведения"><Gauge className="h-4 w-4" aria-hidden="true" /><select value={playbackRate} onChange={(event) => setPlaybackRate(Number(event.target.value))} className="h-11 w-12 appearance-none bg-transparent text-base font-bold sm:text-sm text-white focus:outline-none">{[0.5, 0.75, 1, 1.25, 1.5, 2].map((rate) => <option key={rate} value={rate} className="text-slate-900">{rate}x</option>)}</select></label>
                </>}
                <ProductShareButton product={(fullProduct || product) as Product} className="z-20" menuAlignment="right" />
              </div>
            </div>
            <div className="absolute inset-x-2.5 bottom-[max(0.6rem,env(safe-area-inset-bottom))] z-10 sm:inset-x-4">
              {!youtubeId && isActive && duration > 0 && <VideoScrubber currentTime={currentTime} duration={duration} onSeek={seekTo} />}
              {isActive && <VideoProductCard key={`${product.id}-${index}`} title={product.title} priceLabel={priceLabel} inStock={inStock} images={galleryImages} galleryIndex={galleryIndex} onOpen={() => { void openFeedProduct(product); }} />}
            </div>
          </article>;
        })}
      </div>
    </div>
  </section>;
}

function getCategoryIllustration(name: string): string {
  const category = name.toLocaleLowerCase('ru').trim();
  if (category === 'все для бизнеса') return '💼';
  if (category === 'все для дома') return '🏠';
  if (category === 'детский мир') return '🧸';
  if (category === 'животные и растения') return '🐾';
  if (category === 'компьютеры и оргтехника') return '💻';
  if (category === 'одежда и личные вещи') return '👗';
  if (category === 'строительство, сырье и ремонт') return '🧱';
  if (category === 'телефоны и связь') return '📱';
  if (category === 'транспорт') return '🚗';
  if (category === 'хобби, музыка и спорт') return '🎨';
  if (category === 'электроника и бытовая техника') return '🔌';
  return '🎁';
}

export default function App() {
  const { t, language } = useI18n();
  const [currentView, setCurrentView] = useState<'catalog' | 'rules' | 'privacy' | 'admin' | 'faq' | 'video'>(
    () => LEGAL_PAGE_PATHS[window.location.pathname.replace(/\/+$/, '')] ?? 'catalog',
  );
  // Leaving a legal page opened by its direct address: the address bar goes back to the shop.
  const closeLegalPage = () => {
    setCurrentView('catalog');
    if (LEGAL_PAGE_PATHS[window.location.pathname.replace(/\/+$/, '')]) {
      window.history.replaceState(window.history.state, '', `/${window.location.search}${window.location.hash}`);
    }
  };
  const [videoFeedProductId, setVideoFeedProductId] = useState<number | undefined>();
  const videoHistoryEntry = useRef(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatUnread, setChatUnread] = useState(0);
  const [chatProductId, setChatProductId] = useState<number | undefined>(undefined);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const closeSettings = useCallback(() => setIsSettingsOpen(false), []);
  useBackButtonClose(isSettingsOpen, closeSettings);
  // FAQ, rules, privacy and the admin opened from the shop: the phone's Back returns to the catalog.
  const isMobileAdminApp = typeof document !== 'undefined' && document.body.classList.contains('mobile-admin-app');
  const legalPathOpen = Boolean(LEGAL_PAGE_PATHS[window.location.pathname.replace(/\/+$/, '')]);
  useBackButtonClose(
    currentView === 'faq' || currentView === 'rules' || currentView === 'privacy' || (currentView === 'admin' && !isMobileAdminApp),
    closeLegalPage,
    { baseHref: legalPathOpen ? `/${window.location.search}${window.location.hash}` : undefined },
  );

  // Глобальная система всплывающих уведомлений (Toasts)
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const addToast = (type: 'success' | 'error' | 'warning' | 'info', title: string, message?: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const [initialCatalogCache] = useState(() => readInitialCatalogCache<Product>());

  // Данные каталога из API
  const [products, setProducts] = useState<Product[]>(() => initialCatalogCache?.products ?? []);
  const [publicOffers, setPublicOffers] = useState<Array<{ id: number; title: string }>>([]);
  const [recommendedProducts, setRecommendedProducts] = useState<Product[]>([]);
  const [totalProductCount, setTotalProductCount] = useState(() => initialCatalogCache?.total ?? 0);
  const [hasMoreProducts, setHasMoreProducts] = useState(() => initialCatalogCache?.has_more ?? false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [categoriesTree, setCategoriesTree] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(() => !initialCatalogCache);
  const [catalogError, setCatalogError] = useState<'initial' | 'more' | null>(null);
  const [whatsappPhone, setWhatsappPhone] = useState('992444431');
  const [siteContent, setSiteContent] = useState<any>(null);
  const [showWhatsAppHelp, setShowWhatsAppHelp] = useState(false);
  const [dismissedWhatsAppHelp, setDismissedWhatsAppHelp] = useState(() => {
    try {
      return Boolean(sessionStorage.getItem('msavdo_whatsapp_help'));
    } catch (error) {
      console.warn('[WhatsApp Help] Не удалось прочитать состояние подсказки:', error);
      return false;
    }
  });
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [searchHints, setSearchHints] = useState<{
    suggestions: string[];
    popular: Array<{ query_text: string; searches_count: number }>;
  }>({ suggestions: [], popular: [] });
  const [productHints, setProductHints] = useState<Product[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>(() => readRecentSearches());
  const [searchCorrection, setSearchCorrection] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [removedCartItem, setRemovedCartItem] = useState<CartItem | null>(null);

  // Фильтры, живой поиск и сортировка (Требование 7)
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [deliveryFilter, setDeliveryFilter] = useState<'all' | 'stock' | 'order'>('all');
  const [sortBy, setSortBy] = useState<'popular' | 'price_asc' | 'price_desc' | 'newest'>('popular');
  const [expandedCategoryId, setExpandedCategoryId] = useState<number | null>(null);
  const [isCategoryBrowserOpen, setIsCategoryBrowserOpen] = useState(false);
  useModalA11y(isCategoryBrowserOpen, () => setIsCategoryBrowserOpen(false));
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);
  useBackButtonClose(isCategoriesOpen, () => setIsCategoriesOpen(false));
  const [deliveryCounts, setDeliveryCounts] = useState<{ all: number; order: number; stock: number } | null>(
    () => initialCatalogCache?.delivery_counts ?? null,
  );
  const [browsingCategoryId, setBrowsingCategoryId] = useState<number | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const lastTrackedSearch = useRef('');
  const viewedProductIds = useRef<Set<number>>(new Set());
  const catalogRequestId = useRef(0);
  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    const timer = window.setTimeout(() => {
      apiFetch('/api/promotions', { signal: controller.signal }).then(async (response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        if (active) setPublicOffers(data.promotions);
      }).catch((error) => { if (!controller.signal.aborted) console.error('[Offers]', error); });
    }, 18000);
    const loadOffersAfterImage = () => {
      window.clearTimeout(timer);
      apiFetch('/api/promotions', { signal: controller.signal }).then(async (response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        if (active) setPublicOffers(data.promotions);
      }).catch((error) => { if (!controller.signal.aborted) console.error('[Offers]', error); });
    };
    window.addEventListener('msavdo:primary-image-ready', loadOffersAfterImage, { once: true });
    return () => {
      active = false;
      window.clearTimeout(timer);
      window.removeEventListener('msavdo:primary-image-ready', loadOffersAfterImage);
      controller.abort();
    };
  }, []);
  const isProductModalOpen = selectedProduct !== null;
  const activeBrowseTime = useRef(0);
  const canShowWhatsAppHelp = useRef(false);
  canShowWhatsAppHelp.current = currentView === 'catalog' && !isCartOpen && !isProductModalOpen;

  useEffect(() => {
    if (dismissedWhatsAppHelp) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible' || !canShowWhatsAppHelp.current) return;
      activeBrowseTime.current += 1000;
      if (activeBrowseTime.current < 60000) return;

      setShowWhatsAppHelp(true);
      window.clearInterval(timer);
      try {
        sessionStorage.setItem('msavdo_whatsapp_help', 'shown');
      } catch (error) {
        console.warn('[WhatsApp Help] Не удалось сохранить показ подсказки:', error);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [dismissedWhatsAppHelp]);

  const closeWhatsAppHelp = () => {
    setShowWhatsAppHelp(false);
    setDismissedWhatsAppHelp(true);
    try {
      sessionStorage.setItem('msavdo_whatsapp_help', 'dismissed');
    } catch (error) {
      console.warn('[WhatsApp Help] Не удалось сохранить закрытие подсказки:', error);
    }
  };

  const openChat = () => {
    setChatProductId(selectedProduct?.id);
    setIsChatOpen(true);
  };
  const closeChat = useCallback(() => setIsChatOpen(false), []);
  useBackButtonClose(isChatOpen, closeChat);

  const openVideoFeed = (productId?: number) => {
    const currentState = window.history.state && typeof window.history.state === 'object' ? { ...window.history.state } : {};
    delete currentState.msavdoProductModal;
    delete currentState.msavdoPhotoZoom;
    window.history.replaceState(currentState, '', window.location.href);
    setSelectedProduct(null);
    setVideoFeedProductId(productId);
    if (currentView !== 'video') {
      pushHistoryEntry({ ...currentState, msavdoVideoFeed: true });
      videoHistoryEntry.current = true;
    }
    setCurrentView('video');
  };

  const closeVideoFeed = () => {
    if (videoHistoryEntry.current && window.history.state?.msavdoVideoFeed) {
      dropHistoryEntry();
      return;
    }
    setCurrentView('catalog');
    setVideoFeedProductId(undefined);
  };

  useEffect(() => {
    const closeOnBack = (event: PopStateEvent) => {
      if (currentView === 'video' && !event.state?.msavdoVideoFeed) {
        videoHistoryEntry.current = false;
        setCurrentView('catalog');
        setVideoFeedProductId(undefined);
      }
    };
    window.addEventListener('popstate', closeOnBack);
    return () => window.removeEventListener('popstate', closeOnBack);
  }, [currentView]);

  // Открытие карточки товара с автоматическим счетчиком просмотров
  const trimmedSearch = searchQuery.trim();
  const categoryMatches = useMemo(
    () => (trimmedSearch.length >= 2 ? matchCategories(categoriesTree, trimmedSearch, 5) : []),
    [categoriesTree, trimmedSearch],
  );
  const SpeechRecognitionCtor = getSpeechRecognition();
  const hasSearchDropdown = trimmedSearch.length >= 2
    ? categoryMatches.length > 0 || productHints.length > 0 || searchHints.suggestions.length > 0
    : recentSearches.length > 0 || searchHints.popular.length > 0 || categoriesTree.length > 0;

  const closeSearchDropdown = () => {
    setIsSearchFocused(false);
    searchInputRef.current?.blur();
  };
  useBackButtonClose(isSearchFocused, closeSearchDropdown);

  const applySearch = (query: string) => {
    setSearchQuery(query);
    setRecentSearches(rememberSearch(query));
    closeSearchDropdown();
  };

  const chooseSearchCategory = (category: Category) => {
    setSelectedCategoryId(category.id);
    setExpandedCategoryId(findCategoryParent(categoriesTree, category.id)?.id ?? (category.subcategories?.length ? category.id : null));
    setSearchQuery('');
    closeSearchDropdown();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startVoiceSearch = () => {
    if (!SpeechRecognitionCtor || isListening) return;
    const recognition = new SpeechRecognitionCtor();
    recognition.lang = language === 'en' ? 'en-US' : 'ru-RU';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript?.trim();
      if (transcript) applySearch(transcript);
    };
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);
    setIsListening(true);
    try {
      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  const handleOpenProduct = (p: Product) => {
    setSelectedProduct(p);
    if (!viewedProductIds.current.has(p.id)) {
      viewedProductIds.current.add(p.id);
      apiFetch(`/api/products/${p.id}/view`, { method: 'POST' }).catch((error) => {
        console.error('[Product View Count Error]', error);
      });
    }
  };

  useEffect(() => {
    if (!isProductModalOpen) return;

    const currentState = window.history.state;
    pushHistoryEntry({ ...(typeof currentState === 'object' && currentState !== null ? currentState : {}), msavdoProductModal: true });
    const closeOnBack = (event: PopStateEvent) => {
      if (!event.state?.msavdoProductModal) setSelectedProduct(null);
    };
    window.addEventListener('popstate', closeOnBack);
    return () => {
      window.removeEventListener('popstate', closeOnBack);
      // Closed by a button: its history entry goes. The flags are cleared first, so a window opened in the same
      // click (the cart from the product) that reuses this entry does not look like the product to the Back button.
      const currentHistoryState = window.history.state;
      if (currentHistoryState?.msavdoProductModal) {
        const nextHistoryState = { ...currentHistoryState };
        delete nextHistoryState.msavdoPhotoZoom;
        delete nextHistoryState.msavdoProductModal;
        window.history.replaceState(nextHistoryState, '', window.location.href);
        dropHistoryEntry();
      }
    };
  }, [isProductModalOpen]);

  // Корзина на клиенте
  const [initialCart] = useState<{ items: CartItem[]; restoreError: boolean }>(() => {
    try {
      const saved = localStorage.getItem('msavdo_cart_v2');
      const parsed = saved ? JSON.parse(saved) : [];
      if (!Array.isArray(parsed) || !parsed.every((item) => item && typeof item === 'object'
        && typeof item.id === 'string' && Number.isSafeInteger(item.product_id)
        && Number.isSafeInteger(item.quantity) && item.quantity > 0)) throw new Error('Invalid saved cart');
      return { items: mergeCartItems(parsed), restoreError: false };
    } catch (error) {
      console.error('[Cart] Could not restore saved cart:', error);
      return { items: [], restoreError: true };
    }
  });
  const [cart, setCart] = useState<CartItem[]>(initialCart.items);
  const [cartStorageError, setCartStorageError] = useState(initialCart.restoreError);

  useEffect(() => {
    if (initialCart.restoreError) return;
    try {
      localStorage.setItem('msavdo_cart_v2', JSON.stringify(cart));
      setCartStorageError(false);
    } catch (error) {
      console.error('[Cart] Could not save cart:', error);
      setCartStorageError(true);
    }
  }, [cart, initialCart.restoreError]);

  // Гарантированное удаление старых плавающих виджетов Co-Pilot
  useEffect(() => {
    const cleanupCopilotWidgets = () => {
      const ids = ['msavdo-floating-container', 'msavdo-edge-tab'];
      ids.forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.remove();
      });
      document.querySelectorAll('#msavdo-floating-container, #msavdo-edge-tab').forEach((el) => el.remove());
    };

    cleanupCopilotWidgets();
    const interval = setInterval(cleanupCopilotWidgets, 800);
    return () => clearInterval(interval);
  }, []);

  // Безопасное получение JSON с защитой от HTML / Vite SPA fallback
  const safeFetchJson = async (url: string, options?: RequestInit) => {
    const res = await apiFetch(url, options);
    if (!res.ok) {
      throw new Error(`Ошибка сервера HTTP ${res.status}`);
    }
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      const rawText = await res.text();
      if (rawText.trim().startsWith('<')) {
        throw new Error('Служба инициализируется (получен HTML-ответ). Повторное подключение...');
      }
      try {
        return JSON.parse(rawText);
      } catch {
        throw new Error('Некорректный формат данных сервера');
      }
    }
    return res.json();
  };

  const loadSecondaryCatalogData = async (signal?: AbortSignal) => {
    const [categoryResult, settingsResult] = await Promise.allSettled([
      safeFetchJson('/api/categories', signal ? { signal } : undefined),
      safeFetchJson('/api/settings', signal ? { signal } : undefined),
    ]);
    if (signal?.aborted) return;
    if (categoryResult.status === 'fulfilled') {
      setCategoriesTree(categoryResult.value?.tree || categoryResult.value?.categories || []);
    } else {
      console.warn('[M.Savdo] Категории временно недоступны:', categoryResult.reason);
    }
    if (settingsResult.status === 'fulfilled') {
      if (settingsResult.value?.whatsapp_phone) setWhatsappPhone(settingsResult.value.whatsapp_phone);
      if (settingsResult.value?.site_content) setSiteContent(settingsResult.value.site_content);
    } else {
      console.warn('[M.Savdo] Настройки временно недоступны:', settingsResult.reason);
    }
  };

  const fetchProducts = async (append = false) => {
    const requestId = ++catalogRequestId.current;
    if (append) setIsLoadingMore(true);
    else if (products.length === 0) setIsLoading(true);
    try {
      const buildParams = (search: string) => {
        const params = new URLSearchParams({
          limit: '24',
          offset: append ? String(products.length) : '0',
          sort: sortBy,
        });
        if (search) params.set('search', search);
        if (selectedCategoryId !== null) params.set('category_id', String(selectedCategoryId));
        if (deliveryFilter !== 'all') params.set('delivery_type', deliveryFilter);
        return params.toString();
      };
      const typedSearch = searchQuery.trim();
      let correction: string | null = append ? searchCorrection : null;
      let data = await safeFetchJson(`/api/products?${buildParams(correction || typedSearch)}`);
      if (requestId !== catalogRequestId.current) return;
      if (!Array.isArray(data?.products)) throw new Error('Сервер не вернул список товаров');
      // Nothing found: retry with the wrong-keyboard-layout fix, transliteration and word stems.
      if (!append && typedSearch && data.products.length === 0) {
        for (const alternative of searchAlternatives(typedSearch).slice(0, 3)) {
          const retry = await safeFetchJson(`/api/products?${buildParams(alternative)}`).catch(() => null);
          if (requestId !== catalogRequestId.current) return;
          if (Array.isArray(retry?.products) && retry.products.length > 0) {
            data = retry;
            correction = alternative;
            break;
          }
        }
      }
      setSearchCorrection(correction);
      const page = data.products as Product[];
      setCatalogError(null);
      if (
        !append &&
        !searchQuery.trim() &&
        selectedCategoryId === null &&
        deliveryFilter === 'all' &&
        sortBy === 'popular'
      ) {
        writeInitialCatalogCache({
          products: page,
          total: Number(data?.total) || 0,
          has_more: Boolean(data?.has_more),
          delivery_counts: data.delivery_counts,
        });
      }
      if (!page.slice(0, 2).some((product) => product.main_image)) {
        window.dispatchEvent(new Event('msavdo:primary-image-ready'));
      }
      setProducts((current) => append
        ? [...current, ...page.filter((product) => !current.some((item) => item.id === product.id))]
        : page);
      setTotalProductCount(Number(data?.total) || 0);
      if (data?.delivery_counts) {
        setDeliveryCounts({
          all: Number(data.delivery_counts.all) || 0,
          order: Number(data.delivery_counts.order) || 0,
          stock: Number(data.delivery_counts.stock) || 0,
        });
      }
      setHasMoreProducts(Boolean(data?.has_more));
    } catch (error) {
      if (requestId === catalogRequestId.current) {
        console.error('[Catalog Loading Error]', error);
        setCatalogError(append ? 'more' : products.length > 0 ? null : 'initial');
        addToast('error', t('catalogLoadError'), t('catalogLoadRetry'));
      }
    } finally {
      if (requestId === catalogRequestId.current) {
        setIsLoading(false);
        setIsLoadingMore(false);
      }
    }
  };

  useEffect(() => {
    void fetchProducts();

    // Проверка URL параметра для скрытого служебного входа (?admin=true)
    const params = new URLSearchParams(window.location.search);
    const isMobileAdmin = params.get('mobile-admin') === '1';
    if (isMobileAdmin) document.body.classList.add('mobile-admin-app');
    if (params.get('admin') === 'true' || params.get('manage') === '1' || isMobileAdmin) {
      setCurrentView('admin');
    }
    if ('serviceWorker' in navigator && window.isSecureContext) {
      void navigator.serviceWorker.register('/sw.js').catch((error) => {
        console.warn('[App install] Service worker registration failed', error);
      });
    }
    return () => document.body.classList.remove('mobile-admin-app');
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => void loadSecondaryCatalogData(controller.signal), 18000);
    const loadAfterPrimaryImage = () => {
      window.clearTimeout(timer);
      void loadSecondaryCatalogData(controller.signal);
    };
    window.addEventListener('msavdo:primary-image-ready', loadAfterPrimaryImage, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('msavdo:primary-image-ready', loadAfterPrimaryImage);
      controller.abort();
    };
  }, []);

  const openProductById = async (productId: number) => {
    const known = products.find((item) => item.id === productId);
    if (known) { handleOpenProduct(known); return; }
    try {
      const response = await apiFetch(`/api/products/${productId}`);
      const data = response.ok ? await response.json() : null;
      if (data?.product) handleOpenProduct(data.product as Product);
      else addToast('error', 'Не удалось открыть товар', 'Возможно, товар уже снят с продажи.');
    } catch {
      addToast('error', 'Не удалось открыть товар', 'Проверьте интернет и попробуйте ещё раз.');
    }
  };

  useEffect(() => {
    const productId = Number(new URLSearchParams(window.location.search).get('product'));
    if (!Number.isSafeInteger(productId) || productId <= 0) return;

    const controller = new AbortController();
    apiFetch(`/api/products/${productId}`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Не удалось открыть товар (${response.status})`);
        return response.json();
      })
      .then((data) => {
        if (controller.signal.aborted || !data?.product) return;
        handleOpenProduct(data.product as Product);
      })
      .catch((error) => {
        if (error.name !== 'AbortError') {
          console.error('[Product Deep Link Error]', error);
          addToast('error', 'Не удалось открыть товар', 'Попробуйте перейти в каталог и выбрать товар ещё раз.');
        }
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const sendVisit = async () => {
      let deviceModel = '';
      const navigatorWithHints = navigator as Navigator & {
        userAgentData?: {
          getHighEntropyValues?: (hints: string[]) => Promise<{ model?: string }>;
        };
      };
      if (navigatorWithHints.userAgentData?.getHighEntropyValues) {
        try {
          const hints = await navigatorWithHints.userAgentData.getHighEntropyValues(['model']);
          deviceModel = hints.model?.trim().slice(0, 80) || '';
        } catch (error) {
          console.warn('[Device Model Detection Error]', error);
        }
      }

      apiFetch('/api/visits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ device_model: deviceModel }),
        keepalive: true,
      }).catch((error) => console.error('[Site Visit Tracking Error]', error));
    };
    let visitSent = false;
    const sendVisitOnce = () => {
      if (visitSent) return;
      visitSent = true;
      void sendVisit();
    };
    const timer = window.setTimeout(sendVisitOnce, 18000);
    const sendVisitAfterPrimaryImage = () => {
      window.clearTimeout(timer);
      sendVisitOnce();
    };
    window.addEventListener('msavdo:primary-image-ready', sendVisitAfterPrimaryImage, { once: true });
    window.addEventListener('pagehide', sendVisitOnce, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('msavdo:primary-image-ready', sendVisitAfterPrimaryImage);
      window.removeEventListener('pagehide', sendVisitOnce);
    };
  }, []);

  const initialCatalogFilters = useRef(true);
  useEffect(() => {
    if (initialCatalogFilters.current) {
      initialCatalogFilters.current = false;
      return;
    }
    catalogRequestId.current += 1;
    setCatalogError(null);
    setIsLoading(true);
    const timer = window.setTimeout(() => { void fetchProducts(); }, searchQuery ? 250 : 0);
    return () => window.clearTimeout(timer);
  }, [searchQuery, selectedCategoryId, deliveryFilter, sortBy]);

  useEffect(() => {
    if (!isSearchFocused) return;
    const controller = new AbortController();
    const query = searchQuery.trim();
    setSearchHints({ suggestions: [], popular: [] });
    setProductHints([]);
    const timer = window.setTimeout(() => {
      if (query.length >= 2) {
        const loadHints = async () => {
          for (const candidate of [query, ...searchAlternatives(query).slice(0, 2)]) {
            const hintParams = new URLSearchParams({ search: candidate, limit: '4', offset: '0', sort: 'popular' });
            const response = await apiFetch(`/api/products?${hintParams.toString()}`, { signal: controller.signal });
            if (!response.ok) return;
            const data = await response.json();
            if (controller.signal.aborted) return;
            if (Array.isArray(data?.products) && data.products.length > 0) {
              setProductHints(data.products.slice(0, 4));
              return;
            }
          }
        };
        loadHints().catch((error) => {
          if (error.name !== 'AbortError') console.error('[Search Product Hints Error]', error);
        });
      }
      const params = new URLSearchParams();
      if (query) params.set('q', query);
      apiFetch(`/api/search/suggestions?${params.toString()}`, { signal: controller.signal })
        .then(async (response) => {
          if (!response.ok) throw new Error(`Search suggestions request failed: ${response.status}`);
          const data = await response.json();
          if (controller.signal.aborted) return;
          setSearchHints({
            suggestions: Array.isArray(data?.suggestions) ? data.suggestions : [],
            popular: Array.isArray(data?.popular) ? data.popular : [],
          });
        })
        .catch((error) => {
          if (error.name !== 'AbortError') {
            console.error('[Search Suggestions Error]', error);
          }
        });
    }, 140);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery, isSearchFocused]);

  useEffect(() => {
    const query = searchQuery.trim().replace(/\s+/g, ' ');
    if (query.length < 2 || query === lastTrackedSearch.current) return;
    const timer = window.setTimeout(() => {
      lastTrackedSearch.current = query;
      apiFetch('/api/searches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      }).then((response) => {
        if (!response.ok) throw new Error(`Search tracking request failed: ${response.status}`);
      }).catch((error) => console.error('[Search Tracking Error]', error));
    }, 1400);
    return () => window.clearTimeout(timer);
  }, [searchQuery, isSearchFocused]);

  useEffect(() => {
    if (selectedCategoryId === null) {
      setRecommendedProducts([]);
      return;
    }

    const controller = new AbortController();
    apiFetch(`/api/categories/${selectedCategoryId}/recommendations`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Recommendations request failed: ${response.status}`);
        const data = await response.json();
        setRecommendedProducts(Array.isArray(data?.products) ? data.products : []);
      })
      .catch((error) => {
        if (error.name !== 'AbortError') {
          console.error('[Category Recommendations Error]', error);
          setRecommendedProducts([]);
        }
      });
    return () => controller.abort();
  }, [selectedCategoryId]);

  // Добавление в корзину конкретного варианта
  const handleAddToCart = (item: CartItem): boolean => {
    const itemWithVariants = {
      ...item,
      variants: products.find((product) => product.id === item.product_id)?.variants || item.variants || [],
    };
    const updated = addCartItem(cart, itemWithVariants);
    if (!updated) {
      addToast('error', t('cartLimit'));
      return false;
    }
    setCart(updated);
    addToast('success', 'Товар добавлен в корзину', `${itemWithVariants.title} · ${itemWithVariants.quantity} шт. (${itemWithVariants.color}, ${itemWithVariants.size})`);
    return true;
  };

  const handleUpdateQuantity = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id === id) {
            const newQty = item.quantity + delta;
            if (delta > 0 && newQty > MAX_CART_QUANTITY) return item;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const handleAddCartVariant = (
    itemId: string,
    variant: NonNullable<Product['variants']>[number],
  ) => {
    const selectedItem = cart.find((item) => item.id === itemId);
    if (!selectedItem) return;
    const nextItem: CartItem = {
      ...selectedItem,
      id: `${selectedItem.product_id}-${variant.id}`,
      variant_id: variant.id,
      variant_sku: variant.variant_sku,
      color: variant.color,
      size: variant.size,
      price_tjs: variant.price_tjs,
      original_price_tjs: variant.original_price_tjs,
      quantity_discount_min: variant.quantity_discount_min,
      quantity_discount_percent: variant.quantity_discount_percent,
      stock: variant.stock,
      image: variant.image_url || selectedItem.image,
      quantity: 1,
    };
    const updated = addCartItem(cart, nextItem);
    if (!updated) {
      addToast('error', t('cartLimit'));
      return;
    }
    setCart(updated);
  };

  const handleRemoveFromCart = (id: string) => {
    const removed = cart.find((item) => item.id === id);
    if (!removed) return;
    setRemovedCartItem(removed);
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const handleRestoreCartItem = () => {
    if (!removedCartItem) return;
    const updated = addCartItem(cart, removedCartItem);
    if (!updated) {
      addToast('error', t('cartLimit'));
      return;
    }
    setCart(updated);
    setRemovedCartItem(null);
  };

  const handleClearCart = () => {
    setCart([]);
    setRemovedCartItem(null);
  };

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const whatsAppHelpPopup = showWhatsAppHelp && !dismissedWhatsAppHelp && currentView === 'catalog'
    && !isCartOpen && !isProductModalOpen ? (
      <div className="relative w-64 rounded-2xl border border-emerald-100 bg-white p-3.5 text-left text-slate-800 shadow-xl ring-1 ring-black/5">
        <button
          type="button"
          onClick={closeWhatsAppHelp}
          aria-label={t('close')}
          className="absolute right-2 top-2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        >
          <X className="h-3.5 w-3.5" />
        </button>
        <p className="pr-5 text-xs font-semibold leading-relaxed">{t('whatsappHelpPrompt')}</p>
        <button
          type="button"
          onClick={() => { closeWhatsAppHelp(); openChat(); }}
          className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-emerald-700"
        >
          <MessageCircle className="h-3.5 w-3.5" />
          {t('whatsappHelpAction')}
        </button>
        <span className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b border-r border-emerald-100 bg-white" />
      </div>
    ) : null;
  useBackButtonClose(Boolean(whatsAppHelpPopup), closeWhatsAppHelp);

  const isLegalView = currentView === 'rules' || currentView === 'privacy';

  return (
    <div className={`site-shell min-h-screen text-slate-900 flex flex-col antialiased selection:bg-amber-400 selection:text-black font-sans ${currentView === 'video' ? 'overflow-hidden' : 'pb-16 md:pb-0'}`}>
      
      <div className="site-backdrop" data-surface={currentView === 'admin' ? 'admin' : 'shop'} aria-hidden="true" />

      {/* Глобальные UI-уведомления (Toasts) */}
      <ToastContainer toasts={toasts} onDismiss={removeToast} />

      {/* ======================================================== */}
      {/* 1. ШАПКА МАГАЗИНА: ЖЕЛТО-ЧЕРНЫЙ СТИЛЬ M.SAVDO */}
      {/* ======================================================== */}
      <header className={`${currentView === 'video' ? 'hidden' : currentView === 'admin' ? 'hidden md:block md:sticky' : 'sticky'} top-0 z-40 brand-header text-slate-950`}>
        <HeaderLeaves />
        <div className="relative z-[1] mx-auto flex min-h-14 max-w-[1920px] flex-wrap items-center gap-2 px-3 py-2 sm:min-h-[76px] sm:flex-nowrap sm:gap-6 sm:px-4 lg:px-6">
          
          <button
            type="button"
            onClick={() => {
              setCurrentView('catalog');
              setSelectedCategoryId(null);
              setSearchQuery('');
            }}
            aria-label="MSavdo — на главную"
            className="cursor-pointer flex min-h-11 items-center gap-1.5 sm:gap-3 shrink-0 select-none group rounded-xl text-left"
          >
            <div className="relative w-8 h-8 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl overflow-hidden border border-black/10 shadow-md shrink-0 bg-[#f4c542] flex items-center justify-center">
              <img 
                src={BRAND_LOGO_URL} 
                alt="MSavdo" 
                className="w-full h-full object-contain group-hover:scale-105 transition-transform"
              />
            </div>
            <span className="text-base sm:text-2xl font-black tracking-tight text-slate-950 font-heading">MSavdo</span>
          </button>

          {currentView === 'catalog' && (
            <div className="relative min-w-0 flex-1 max-w-3xl md:ml-auto">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" aria-hidden="true" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => window.setTimeout(() => setIsSearchFocused(false), 120)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    setRecentSearches(rememberSearch(searchQuery));
                    closeSearchDropdown();
                  }
                  if (event.key === 'Escape') setIsSearchFocused(false);
                }}
                placeholder={isListening ? t('listening') : t('searchProducts')}
                aria-label={t('searchProducts')}
                enterKeyHint="search"
                autoComplete="off"
                className={`w-full h-11 rounded-xl border border-black/10 bg-white/95 pl-9 ${searchQuery || SpeechRecognitionCtor ? 'pr-11' : 'pr-3'} text-base sm:text-sm font-medium text-slate-900 placeholder:text-sm placeholder:text-slate-500 shadow-sm outline-none transition focus:ring-2 focus:ring-slate-900/20`}
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => { setSearchQuery(''); searchInputRef.current?.focus(); }}
                  aria-label={t('clearSearch')}
                  className="absolute right-0 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full text-slate-500 hover:text-slate-700"
                >
                  <X className="w-4 h-4" />
                </button>
              ) : SpeechRecognitionCtor ? (
                <button
                  type="button"
                  onClick={startVoiceSearch}
                  aria-label={t('voiceSearch')}
                  title={t('voiceSearch')}
                  className={`absolute right-0 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full transition ${isListening ? 'animate-pulse text-red-600' : 'text-slate-500 hover:text-slate-800'}`}
                >
                  <Mic className="w-4 h-4" />
                </button>
              ) : null}
              {isSearchFocused && hasSearchDropdown && (
                <div className="fixed inset-x-2 top-[calc(env(safe-area-inset-top)+3.75rem)] z-50 max-h-[min(72dvh,600px)] overflow-y-auto overflow-x-hidden overscroll-contain rounded-2xl border border-slate-200 bg-white p-1.5 shadow-2xl sm:absolute sm:inset-x-0 sm:top-full sm:mt-1">
                  {trimmedSearch.length >= 2 && categoryMatches.length > 0 && (
                    <div className="mb-1">
                      <p className="px-2 py-1 text-[11px] font-bold uppercase tracking-wide text-slate-500">{t('searchCategories')}</p>
                      <div className="flex flex-wrap gap-1 px-1 pb-1">
                        {categoryMatches.map((match) => (
                          <button
                            key={`search-category-${match.category.id}`}
                            type="button"
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={() => chooseSearchCategory(match.category)}
                            className="flex min-h-10 max-w-full items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1 text-left text-[13px] font-semibold text-slate-800 transition hover:border-amber-400 hover:bg-amber-50"
                          >
                            <LayoutGrid className="h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
                            <span className="flex min-w-0 flex-col leading-tight">
                              <span className="truncate"><Highlighted text={match.label} query={trimmedSearch} /></span>
                              {match.parentLabel && <span className="truncate text-[11px] font-medium text-slate-500">{match.parentLabel}</span>}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {trimmedSearch.length >= 2 && productHints.length > 0 && (
                    <div className="mb-1">
                      <p className="px-2 py-1 text-[11px] font-bold uppercase tracking-wide text-slate-500">{t('searchProductsSection')}</p>
                      {productHints.map((product) => {
                        const price = hintPrice(product);
                        const image = product.main_image ? (() => {
                          const url = new URL(product.main_image, window.location.origin);
                          url.searchParams.set('width', '640');
                          return url.href;
                        })() : '';
                        return (
                          <button
                            key={`search-product-${product.id}`}
                            type="button"
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={() => {
                              setRecentSearches(rememberSearch(searchQuery));
                              closeSearchDropdown();
                              handleOpenProduct(product);
                            }}
                            className="flex min-h-14 w-full items-center gap-2.5 rounded-xl px-1.5 py-1.5 text-left transition hover:bg-amber-50"
                          >
                            <span className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-slate-100 bg-slate-100">
                              {image && <img src={image} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="line-clamp-2 text-[13px] font-medium leading-snug text-slate-800"><Highlighted text={product.title} query={trimmedSearch} /></span>
                              {price.value > 0 && (
                                <span className="mt-0.5 block text-[13px] font-extrabold text-slate-900">
                                  {price.from && <span className="mr-0.5 text-[11px] font-semibold text-slate-500">{t('priceFrom')}</span>}
                                  {price.value.toLocaleString('ru-RU')} TJS
                                </span>
                              )}
                            </span>
                          </button>
                        );
                      })}
                      <button
                        type="button"
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => applySearch(searchQuery)}
                        className="mt-0.5 flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-black px-3 text-[13px] font-bold text-[#f4c542] transition hover:bg-zinc-800"
                      >
                        <Search className="h-3.5 w-3.5" aria-hidden="true" />
                        {t('searchSeeAll')}
                      </button>
                    </div>
                  )}
                  {trimmedSearch.length >= 2 && searchHints.suggestions.length > 0 && (
                    <div className="mb-1">
                      <p className="px-2 py-1 text-[11px] font-bold uppercase tracking-wide text-slate-500">{t('searchSuggestions')}</p>
                      {searchHints.suggestions.map((suggestion) => (
                        <button
                          key={`suggestion-${suggestion}`}
                          type="button"
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => applySearch(suggestion)}
                          className="flex min-h-11 w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-slate-700 hover:bg-amber-50"
                        >
                          <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                          <span className="line-clamp-1"><Highlighted text={suggestion} query={trimmedSearch} /></span>
                        </button>
                      ))}
                    </div>
                  )}
                  {trimmedSearch.length < 2 && recentSearches.length > 0 && (
                    <div className="mb-1">
                      <div className="flex items-center justify-between px-2">
                        <p className="py-1 text-[11px] font-bold uppercase tracking-wide text-slate-500">{t('recentSearches')}</p>
                        <button
                          type="button"
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => { clearRecentSearches(); setRecentSearches([]); }}
                          className="min-h-10 px-2 text-xs font-semibold text-slate-500 hover:text-slate-900"
                        >
                          {t('clearRecent')}
                        </button>
                      </div>
                      {recentSearches.map((item) => (
                        <button
                          key={`recent-${item}`}
                          type="button"
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => applySearch(item)}
                          className="flex min-h-11 w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-slate-700 hover:bg-amber-50"
                        >
                          <Clock3 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                          <span className="line-clamp-1">{item}</span>
                        </button>
                      ))}
                    </div>
                  )}
                  {trimmedSearch.length < 2 && searchHints.popular.length > 0 && (
                    <div className="mb-1">
                      <p className="px-2 py-1 text-[11px] font-bold uppercase tracking-wide text-slate-500">{t('popularSearches')}</p>
                      <div className="flex flex-wrap gap-1 px-1 pb-1">
                        {searchHints.popular.map((item) => (
                          <button
                            key={`popular-${item.query_text}`}
                            type="button"
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={() => applySearch(item.query_text)}
                            className="flex min-h-10 max-w-full items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 text-[13px] font-medium text-slate-700 transition hover:border-amber-400 hover:bg-amber-50"
                          >
                            <TrendingUp className="h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
                            <span className="truncate">{item.query_text}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {trimmedSearch.length < 2 && categoriesTree.length > 0 && (
                    <button
                      type="button"
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => {
                        closeSearchDropdown();
                        setBrowsingCategoryId(null);
                        setIsCategoryBrowserOpen(true);
                      }}
                      className="flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-black px-3 text-[13px] font-bold text-[#f4c542] transition hover:bg-zinc-800"
                    >
                      <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                      {t('allCategories')}
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
              <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
                <button
                  type="button"
                  onClick={() => openVideoFeed()}
                  aria-label={t('menuVideoFeed')}
                  title={t('menuVideoFeed')}
                  className={`hidden h-9 items-center gap-1.5 rounded-full px-3 text-xs font-bold transition sm:flex ${currentView === 'video' ? 'bg-slate-950 text-white' : 'bg-white/70 text-slate-900 hover:bg-white'}`}
                >
                  <Video className="h-4 w-4" />
                  <span>{t('menuVideoFeed')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsSettingsOpen(true)}
                  aria-label={t('settingsTitle')}
                  title={t('settingsTitle')}
                  className="flex h-11 w-11 items-center justify-center rounded-full text-slate-950 transition hover:bg-black/10"
                >
                  <Menu className="h-5 w-5" />
                </button>
              </div>
        </div>
      </header>
      {isSettingsOpen && (
        <Suspense fallback={null}>
          <SettingsModal isOpen onClose={closeSettings} onNavigate={(destination) => {
            setIsSettingsOpen(false);
            if (destination === 'video') openVideoFeed();
            else setCurrentView(destination);
          }} />
        </Suspense>
      )}

      {/* ======================================================== */}
      {/* 2. ОСНОВНОЙ КОНТЕНТ */}
      {/* ======================================================== */}
      <main className={`flex w-full flex-1 flex-col sm:mx-auto ${currentView === 'video' ? 'h-[100dvh] min-h-0' : isLegalView ? '' : `max-w-[1920px] px-1.5 sm:px-4 lg:px-6 pb-[calc(4rem+env(safe-area-inset-bottom))] sm:pb-6 ${currentView === 'catalog' ? 'pt-1 sm:pt-1.5' : 'pt-2.5 sm:pt-6'}`}`}>
        
        {currentView === 'faq' && (
          <section className="mx-auto my-3 w-full max-w-3xl space-y-4 rounded-2xl bg-white/95 p-4 shadow-lg backdrop-blur sm:p-6">
            <button type="button" onClick={() => setCurrentView('catalog')} className="text-sm font-semibold text-slate-600">{t('backToCatalog')}</button>
            <h1 className="text-xl font-bold text-slate-900">{t('menuFaq')}</h1>
            <div className="space-y-3 divide-y divide-slate-200">
              {(siteContent?.faq || []).map((item: { question: string; answer: string }) => <details key={item.question} className="py-3"><summary className="cursor-pointer font-semibold text-slate-800">{item.question}</summary><p className="mt-2 text-sm leading-6 text-slate-600">{item.answer}</p></details>)}
            </div>
          </section>
        )}

        {currentView === 'video' && (
          <VideoFeed products={products} initialProductId={videoFeedProductId} onOpenProduct={handleOpenProduct} onBack={closeVideoFeed} />
        )}

        {/* ЭКРАН 1: ПРАВИЛА СЕРВИСА */}
        {currentView === 'rules' && (
          <Suspense fallback={<div className="p-6 text-center text-sm text-slate-500">Загрузка…</div>}>
            <RulesView
              onBack={closeLegalPage}
              onOpenCart={() => setIsCartOpen(true)}
            />
          </Suspense>
        )}

        {currentView === 'privacy' && (
          <Suspense fallback={<div className="p-6 text-center text-sm text-slate-500">Загрузка…</div>}>
            <PrivacyView onBack={closeLegalPage} whatsappPhone={whatsappPhone} />
          </Suspense>
        )}

        {/* ЭКРАН 2: АДМИН-ПАНЕЛЬ (ТОЛЬКО ЗДЕСЬ ИМПОРТ И УПРАВЛЕНИЕ) */}
        {currentView === 'admin' && (
          <Suspense fallback={<div className="p-6 text-center text-sm text-slate-500">Загрузка панели администратора…</div>}>
            <AdminPanel
              onBack={() => setCurrentView('catalog')}
              onRefreshCatalog={() => { void fetchProducts(); void loadSecondaryCatalogData(); }}
            />
          </Suspense>
        )}

        {/* ЭКРАН 3: ПУБЛИЧНЫЙ КАТАЛОГ (КОМПАКТНЫЙ, БЫСТРЫЙ, МОБИЛЬНЫЙ) */}
        {currentView === 'catalog' && (
          <div className="space-y-2 sm:space-y-4">
            {publicOffers.length > 0 && <section className="flex gap-2 overflow-x-auto py-1" aria-label="Предложения">
              {publicOffers.map((offer) => <div key={offer.id} className="shrink-0 rounded-xl bg-amber-100 px-4 py-2 text-xs font-semibold text-amber-950">{offer.title}</div>)}
            </section>}
            
            {/* Compact category sections: icons belong to sections, not their subcategories. */}
            <section aria-label={t('allCategories')} className="space-y-1">
              <button
                type="button"
                onClick={() => {
                  window.dispatchEvent(new Event('msavdo:primary-image-ready'));
                  setIsCategoriesOpen((open) => !open);
                }}
                aria-expanded={isCategoriesOpen}
                className="flex h-8 max-w-full items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-bold text-slate-800 transition-colors hover:border-amber-400"
              >
                <span aria-hidden="true">☰</span>
                <span className="truncate">
                  {selectedCategoryId === null
                    ? t('allCategories')
                    : (() => {
                      const current = findCategoryById(categoriesTree, selectedCategoryId);
                      return current ? categoryLabel(current) : t('allCategories');
                    })()}
                </span>
                <ChevronDown className={`h-3.5 w-3.5 shrink-0 transition-transform motion-reduce:transition-none ${isCategoriesOpen ? 'rotate-180' : ''}`} />
              </button>
              {isCategoriesOpen && (
              <div className="grid w-max max-w-full auto-cols-[136px] grid-flow-col grid-rows-2 gap-1 overflow-x-auto overscroll-x-contain pb-1 scrollbar-none snap-x sm:auto-cols-[170px]">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategoryId(null);
                    setExpandedCategoryId(null);
                    setIsCategoriesOpen(false);
                  }}
                  aria-pressed={selectedCategoryId === null}
                  className={`flex h-8 min-w-0 snap-start items-center gap-1 rounded-md border px-1.5 py-1 text-left transition-colors ${
                    selectedCategoryId === null
                      ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-amber-400'
                  }`}
                >
                  <span className="text-xs leading-none" aria-hidden="true">🛍️</span>
                  <span className="truncate text-[11px] font-bold">{t('allCategories')}</span>
                </button>

                {categoriesTree.map((section) => {
                  const isSelected = categoryHasDescendant(section, selectedCategoryId);
                  const isExpanded = expandedCategoryId === section.id;
                  return (
                    <button
                      key={section.id}
                      type="button"
                      onClick={() => {
                        setSelectedCategoryId(section.id);
                        setExpandedCategoryId(isExpanded ? null : section.id);
                      }}
                      aria-pressed={isSelected}
                      title={categoryLabel(section)}
                      className={`flex h-8 min-w-0 snap-start items-center gap-1 rounded-md border px-1.5 py-1 text-left transition-colors ${
                        isSelected
                          ? 'border-amber-500 bg-amber-100 text-slate-950 shadow-sm'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-amber-400'
                      }`}
                    >
                      <span className="text-xs leading-none" aria-hidden="true">{getCategoryIllustration(section.name)}</span>
                      <span className="truncate text-[10px] font-bold leading-tight">{categoryLabel(section)}</span>
                      {section.subcategories && section.subcategories.length > 0 && (
                        <ChevronDown className={`ml-auto h-3 w-3 shrink-0 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                      )}
                    </button>
                  );
                })}
              </div>
              )}

              {isCategoriesOpen && expandedCategoryId !== null && (() => {
                const section = categoriesTree.find((category) => category.id === expandedCategoryId);
                if (!section?.subcategories?.length) return null;
                return (
                  <div className="grid grid-cols-2 gap-1 py-0.5 sm:grid-cols-3">
                    {section.subcategories.map((category) => (
                      <button
                        key={category.id}
                        type="button"
                        onClick={() => {
                          setSelectedCategoryId(selectedCategoryId === category.id ? section.id : category.id);
                          setExpandedCategoryId(category.subcategories?.length ? category.id : null);
                          if (!category.subcategories?.length) setIsCategoriesOpen(false);
                        }}
                        aria-pressed={selectedCategoryId === category.id}
                        title={categoryLabel(category)}
                        className={`min-h-8 min-w-0 truncate rounded-md px-2 py-1.5 text-left text-[11px] font-semibold transition-colors ${
                          selectedCategoryId === category.id
                            ? 'bg-slate-900 text-white'
                            : 'bg-white/90 text-slate-700 hover:bg-amber-100 hover:text-slate-900'
                        }`}
                      >
                        {categoryLabel(category)}
                        {category.subcategories?.length ? ' ›' : ''}
                      </button>
                    ))}
                  </div>
                );
              })()}
            </section>

            {/* Компактный единый фильтр доставки */}
            <div className="-mx-1.5 flex max-w-[calc(100%+0.75rem)] items-center gap-1 overflow-x-auto overscroll-x-contain px-1.5 pb-0.5 scrollbar-none text-[11px] sm:text-xs font-semibold sm:mx-0 sm:max-w-full sm:px-0">
              <button
                type="button"
                onClick={() => setDeliveryFilter('all')}
                aria-pressed={deliveryFilter === 'all'}
                className={`flex h-8 shrink-0 items-center rounded-full border px-3 transition ${deliveryFilter === 'all' ? 'chip-active border-black bg-black text-[#f4c542] shadow-sm' : 'border-slate-200 bg-white/80 text-slate-700 backdrop-blur hover:border-[#e2ac1c]'}`}
              >
                {t('allProducts')}
                {deliveryCounts && <span className="ml-1 text-[10px] font-medium opacity-75">({deliveryCounts.all})</span>}
              </button>
              <button
                type="button"
                onClick={() => setDeliveryFilter('order')}
                aria-pressed={deliveryFilter === 'order'}
                className={`flex h-8 shrink-0 items-center rounded-full border px-3 transition ${deliveryFilter === 'order' ? 'chip-active border-black bg-black text-[#f4c542] shadow-sm' : 'border-slate-200 bg-white/80 text-slate-700 backdrop-blur hover:border-[#e2ac1c]'}`}
              >
                {t('delivery18to30')}
                {deliveryCounts && <span className="ml-1 text-[10px] font-medium opacity-75">({deliveryCounts.order})</span>}
              </button>
              <button
                type="button"
                onClick={() => setDeliveryFilter('stock')}
                aria-pressed={deliveryFilter === 'stock'}
                className={`flex h-8 shrink-0 items-center rounded-full border px-3 transition ${deliveryFilter === 'stock' ? 'chip-active border-black bg-black text-[#f4c542] shadow-sm' : 'border-slate-200 bg-white/80 text-slate-700 backdrop-blur hover:border-[#e2ac1c]'}`}
              >
                {t('inStockOneDay')}
                {deliveryCounts && <span className="ml-1 text-[10px] font-medium opacity-75">({deliveryCounts.stock})</span>}
              </button>
            </div>

            {/* ПАНЕЛЬ СОРТИРОВКИ МАРКЕТПЛЕЙСА (ТРЕБОВАНИЕ 7) */}
            {searchCorrection && trimmedSearch && (
              <div role="status" className="flex flex-wrap items-center gap-x-1.5 gap-y-1 rounded-xl bg-white/90 px-3 py-2 text-xs text-slate-700 shadow-sm backdrop-blur">
                <span>{t('searchCorrected')}</span>
                <button
                  type="button"
                  onClick={() => applySearch(searchCorrection)}
                  className="font-bold text-slate-950 underline decoration-amber-500 decoration-2 underline-offset-2"
                >
                  «{searchCorrection}»
                </button>
              </div>
            )}
            <div className="flex items-center justify-between gap-2 pt-1 pb-1">
              <div className="flex h-8 items-center gap-1.5 rounded-full bg-white/85 px-3 text-xs font-medium text-slate-600 shadow-sm backdrop-blur">
                <span>{t('foundProducts')}</span>
                <span className="font-bold text-slate-900 font-mono">{totalProductCount}</span>
              </div>

              <div className="relative flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-white/80 px-3 shadow-sm backdrop-blur transition focus-within:border-[#e2ac1c]">
                <SlidersHorizontal className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                <select
                  aria-label={t('sortProducts')}
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value as typeof sortBy)}
                  className="h-8 max-w-[150px] appearance-none bg-transparent pr-4 text-[11px] sm:text-xs font-semibold text-slate-700 outline-none"
                >
                  <option value="popular">{t('popular')}</option>
                  <option value="price_asc">{t('cheapest')}</option>
                  <option value="price_desc">{t('expensive')}</option>
                  <option value="newest">{t('newest')}</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-2 h-3 w-3 text-slate-500" aria-hidden="true" />
              </div>
            </div>

            {/* СЕТКА ТОВАРОВ: 2 КОЛОНКИ НА СМАРТФОНАХ (ЧЕТКО И КРАСИВО) */}
            <section>
              {isLoading ? (
                <div className="grid grid-cols-2 gap-1 sm:grid-cols-3 sm:gap-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7">
                  {[...Array(12)].map((_, i) => (
                    <div key={i} className="overflow-hidden rounded-sm border border-slate-200 bg-white animate-pulse motion-reduce:animate-none" aria-hidden="true">
                      <div className="aspect-square bg-slate-200" />
                      <div className="space-y-2 p-2">
                        <div className="h-4 bg-slate-200 rounded w-3/4" />
                        <div className="h-3 bg-slate-100 rounded w-1/2" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : catalogError === 'initial' ? (
                <div role="alert" className="mx-auto my-6 max-w-lg space-y-3 rounded-xl border border-slate-200 bg-white p-6 text-center">
                  <h3 className="text-sm font-bold text-slate-900">{t('catalogLoadError')}</h3>
                  <p className="text-xs text-slate-500">{t('catalogLoadRetry')}</p>
                  <button type="button" onClick={() => void fetchProducts()}
                    className="min-h-11 rounded-lg bg-amber-400 px-5 text-sm font-bold text-black">{t('retry')}</button>
                </div>
              ) : products.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-3xl p-8 sm:p-12 text-center space-y-3 shadow-xs max-w-lg mx-auto my-6">
                  <Package className="w-10 h-10 text-amber-500 mx-auto" />
                  <h3 className="text-sm sm:text-base font-bold text-slate-900">
                    {t('noProducts')}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {t('changeSearch')}
                  </p>
                  <button
                    onClick={() => {
                      setSelectedCategoryId(null);
                      setSearchQuery('');
                      setDeliveryFilter('all');
                    }}
                    type="button"
                    className="mt-2 min-h-11 px-5 py-2 bg-black text-amber-400 rounded-xl text-sm font-bold hover:bg-zinc-800 transition-colors"
                  >
                    {t('showCatalog')}
                  </button>
                  {searchQuery.trim() && (
                    <div>
                      <a
                        href={`https://wa.me/${whatsappPhone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`${t('searchHelpMessage')} ${searchQuery.trim().slice(0, 120)}`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-emerald-800"
                      >
                        <MessageCircle className="h-4 w-4" />
                        {t('searchHelpAction')}
                      </a>
                    </div>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-1 sm:grid-cols-3 sm:gap-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7">
                  {products.map((product, index) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      isPriority={index < 2}
                      onPriorityImageReady={() => window.dispatchEvent(new Event('msavdo:primary-image-ready'))}
                      onSelect={(p) => handleOpenProduct(p)}
                    />
                  ))}
                </div>
              )}
            </section>

            {catalogError === 'more' && (
              <p role="alert" className="text-center text-xs text-red-700">{t('catalogLoadError')} {t('catalogLoadRetry')}</p>
            )}
            {hasMoreProducts && (
              <button
                type="button"
                onClick={() => { void fetchProducts(true); }}
                disabled={isLoadingMore}
                className="mx-auto flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-6 text-sm font-bold text-slate-700 transition hover:border-amber-400 disabled:opacity-60"
              >
                {isLoadingMore ? t('loadingMore') : t('loadMore')}
              </button>
            )}

            {selectedCategoryId !== null && recommendedProducts.length > 0 && (
              <section className="space-y-2 pt-3">
                <h2 className="inline-flex h-8 items-center rounded-full bg-white/85 px-3 text-sm font-bold text-slate-900 shadow-sm backdrop-blur">{t('relatedBranchProducts')}</h2>
                <div className="grid grid-cols-2 gap-1 sm:grid-cols-3 sm:gap-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7">
                  {recommendedProducts
                    .filter((product) => !products.some((current) => current.id === product.id))
                    .map((product) => (
                      <ProductCard
                        key={`related-${product.id}`}
                        product={product}
                        onSelect={handleOpenProduct}
                      />
                    ))}
                </div>
              </section>
            )}

          </div>
        )}

      </main>

      {isCategoryBrowserOpen && (
        <div
          className="anim-fade fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => setIsCategoryBrowserOpen(false)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label={t('categoryBrowse')}
            className="anim-sheet-up flex max-h-[88dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl bg-white pb-[env(safe-area-inset-bottom)] shadow-2xl sm:rounded-3xl sm:pb-0"
            onClick={(event) => event.stopPropagation()}
          >
            <header className="flex items-center gap-3 border-b-2 border-[#f4c542] bg-black p-4 text-white">
              {browsingCategoryId !== null && (
                <button
                  type="button"
                  onClick={() => {
                    const parent = browsingCategoryId === null ? null : findCategoryParent(categoriesTree, browsingCategoryId);
                    setBrowsingCategoryId(parent?.id ?? null);
                  }}
                  aria-label={t('backToCatalog')}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white/80 transition hover:bg-white/10 hover:text-[#f4c542]"
                >
                  <ChevronDown className="h-5 w-5 rotate-90" />
                </button>
              )}
              <div className="min-w-0 flex-1">
                <h2 className="font-heading text-base font-bold text-white">
                  {t('categoryBrowse')}
                </h2>
                <p className="truncate text-xs text-[#f4c542]">
                  {browsingCategoryId === null
                    ? t('chooseCategory')
                    : (() => {
                      const current = findCategoryById(categoriesTree, browsingCategoryId);
                      return current ? categoryLabel(current) : '';
                    })()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCategoryBrowserOpen(false)}
                aria-label={t('close')}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/20 text-white/80 transition hover:border-[#f4c542] hover:text-[#f4c542]"
              >
                <X className="h-5 w-5" />
              </button>
            </header>
            <div className="leaf-surface overflow-y-auto overscroll-contain p-3">
              {browsingCategoryId === null ? (
                <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
                  {categoriesTree.map((section) => (
                    <button
                      key={section.id}
                      type="button"
                      onClick={() => setBrowsingCategoryId(section.id)}
                      className="flex min-h-14 min-w-0 items-center gap-2 rounded-xl border border-white/40 bg-white/90 px-2.5 py-2 text-left shadow-sm backdrop-blur transition hover:border-[#e2ac1c] hover:bg-amber-50 active:scale-[0.98] motion-reduce:active:scale-100"
                    >
                      <span className="text-base" aria-hidden="true">{getCategoryIllustration(section.name)}</span>
                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-2 break-words hyphens-auto text-xs font-bold leading-tight text-slate-800">{categoryLabel(section)}</span>
                        <span className="block text-[11px] text-slate-500">{t('categoryProductCount')}: {section.product_count || 0}</span>
                      </span>
                      <ChevronDown className="h-3.5 w-3.5 shrink-0 -rotate-90 text-slate-400" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              ) : (() => {
                const section = findCategoryById(categoriesTree, browsingCategoryId);
                if (!section) return null;
                return (
                  <div className="space-y-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategoryId(section.id);
                        setIsCategoryBrowserOpen(false);
                        setBrowsingCategoryId(null);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="flex min-h-11 w-full items-center justify-between gap-2 rounded-lg bg-black px-3 py-2 text-left text-xs font-bold text-[#f4c542] shadow-sm"
                    >
                      <span>{t('showSectionProducts')}</span>
                      <span>{t('categoryProductCount')}: {section.product_count || 0}</span>
                    </button>
                    {section.subcategories?.map((category) => (
                      <button
                        key={category.id}
                        type="button"
                        onClick={() => {
                          if (category.subcategories?.length) {
                            setBrowsingCategoryId(category.id);
                            return;
                          }
                          setSelectedCategoryId(category.id);
                          setExpandedCategoryId(section.id);
                          setIsCategoryBrowserOpen(false);
                          setBrowsingCategoryId(null);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="flex min-h-11 w-full items-center justify-between gap-2 rounded-lg border border-white/40 bg-white/90 px-3 py-2 text-left text-[13px] font-semibold text-slate-700 shadow-sm backdrop-blur transition hover:border-amber-400 hover:bg-amber-50"
                      >
                        <span className="min-w-0 truncate">{categoryLabel(category)}</span>
                        <span className="flex shrink-0 items-center gap-1 text-[11px] font-medium text-slate-500">
                          {t('categoryProductCount')}: {category.product_count || 0}
                          {category.subcategories?.length ? <ChevronDown className="h-3 w-3 -rotate-90" /> : null}
                        </span>
                      </button>
                    ))}
                  </div>
                );
              })()}
            </div>
          </section>
        </div>
      )}

      {/* ======================================================== */}
      {/* 3. МОДАЛЬНЫЕ ОКНА */}
      {/* ======================================================== */}
      
      {currentView !== 'admin' && (
        <ChatWidget
          open={isChatOpen}
          onClose={closeChat}
          whatsappPhone={whatsappPhone}
          productId={chatProductId}
          onOpenProductId={(id) => { void openProductById(id); }}
          onUnreadChange={setChatUnread}
        />
      )}

      {/* Карточка товара */}
      {selectedProduct && (
        <Suspense fallback={null}>
          <ProductDetailModal
            key={selectedProduct.id}
            product={selectedProduct}
            onClose={() => setSelectedProduct(null)}
            onAddToCart={handleAddToCart}
            onOpenVideoFeed={(productId) => openVideoFeed(productId)}
            onOrderNow={(item) => {
              if (handleAddToCart(item)) {
                setSelectedProduct(null);
                setIsCartOpen(true);
              }
            }}
            onSelectRelatedProduct={handleOpenProduct}
          />
        </Suspense>
      )}

      {/* Корзина */}
      {isCartOpen && (
        <Suspense fallback={null}>
          <CartDrawer
            isOpen
            onClose={() => setIsCartOpen(false)}
            items={cart}
            products={products}
            onUpdateQuantity={handleUpdateQuantity}
            onAddVariant={handleAddCartVariant}
            onRemoveItem={handleRemoveFromCart}
            onClearCart={handleClearCart}
            cartStorageError={cartStorageError}
            removedItem={removedCartItem}
            onRestoreItem={handleRestoreCartItem}
            onOpenRules={() => {
              setIsCartOpen(false);
              setCurrentView('rules');
            }}
            whatsappPhone={whatsappPhone}
          />
        </Suspense>
      )}

      {/* ======================================================== */}
      {/* 4. МОБИЛЬНАЯ НИЖНЯЯ ПАНЕЛЬ НАВИГАЦИИ (ФИКСИРОВАННАЯ) */}
      {/* ======================================================== */}
      {currentView === 'catalog' && (
        <>
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label={`${t('cart')}: ${totalCartCount}`}
            className="fixed bottom-6 right-6 z-40 hidden h-14 w-14 items-center justify-center rounded-full bg-[#f4c542] text-black shadow-[0_12px_30px_-10px_rgba(0,0,0,0.6)] ring-2 ring-black transition hover:scale-105 active:scale-95 md:flex"
          >
            <ShoppingBasket className="h-5 w-5" />
            {totalCartCount > 0 && (
              <span key={totalCartCount} className="anim-pop absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-black px-1 text-[10px] font-bold text-[#f4c542] ring-2 ring-[#f4c542]">
                {totalCartCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => (isChatOpen ? closeChat() : openChat())}
            aria-label={t('chat')}
            aria-expanded={isChatOpen}
            className="fixed bottom-6 left-6 z-40 hidden h-14 items-center justify-center gap-2 rounded-full bg-zinc-950 pl-4 pr-5 text-sm font-extrabold text-[#f4c542] shadow-xl ring-2 ring-[#f4c542] transition hover:scale-105 active:scale-95 md:flex"
          >
            {isChatOpen ? <X className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
            {t('chat')}
            {chatUnread > 0 && !isChatOpen && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white ring-2 ring-white">{chatUnread}</span>}
          </button>
          {whatsAppHelpPopup && (
            <div className="fixed bottom-20 left-4 z-50 hidden md:block">
              {whatsAppHelpPopup}
            </div>
          )}
        </>
      )}
      <nav aria-label="Основная навигация" className={`${currentView === 'video' || currentView === 'admin' ? 'hidden' : 'grid'} fixed bottom-0 left-0 right-0 z-40 grid-cols-5 border-t border-[#f4c542]/25 bg-black/90 pt-1 pb-[calc(0.25rem+env(safe-area-inset-bottom))] pl-[max(0.25rem,env(safe-area-inset-left))] pr-[max(0.25rem,env(safe-area-inset-right))] text-white shadow-2xl backdrop-blur-md md:hidden`}>
        <button
          type="button"
          onClick={() => {
            window.dispatchEvent(new Event('msavdo:primary-image-ready'));
            setCurrentView('catalog');
            setSelectedCategoryId(null);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          aria-current={currentView === 'catalog' ? 'page' : undefined}
          className={`flex min-h-12 min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl px-1 transition-colors active:bg-zinc-800 ${currentView === 'catalog' ? 'text-amber-400' : 'text-zinc-300'}`}
        >
          <Home className="h-5 w-5" aria-hidden="true" />
          <span className="max-w-full truncate text-[11px] font-bold leading-tight">{t('catalog')}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            window.dispatchEvent(new Event('msavdo:primary-image-ready'));
            if (currentView === 'catalog' && searchInputRef.current) {
              // Focus synchronously so iOS opens the keyboard inside the tap gesture.
              searchInputRef.current.focus({ preventScroll: true });
            } else {
              setCurrentView('catalog');
              window.setTimeout(() => searchInputRef.current?.focus({ preventScroll: true }), 60);
            }
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex min-h-12 min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl px-1 transition-colors active:bg-zinc-800 text-zinc-300"
        >
          <Search className="h-5 w-5" aria-hidden="true" />
          <span className="max-w-full truncate text-[11px] font-bold leading-tight">{t('search')}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            window.dispatchEvent(new Event('msavdo:primary-image-ready'));
            openVideoFeed();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          aria-current={currentView === 'video' ? 'page' : undefined}
          className={`flex min-h-12 min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl px-1 transition-colors active:bg-zinc-800 ${currentView === 'video' ? 'text-fuchsia-400' : 'text-zinc-300'}`}
        >
          <Video className="h-5 w-5" aria-hidden="true" />
          <span className="max-w-full truncate text-[11px] font-bold leading-tight">{t('menuVideoFeed')}</span>
        </button>

        <div className="relative flex min-w-0">
          {whatsAppHelpPopup && (
            <div className="absolute bottom-[calc(100%+0.75rem)] left-1/2 z-50 -translate-x-1/2">
              {whatsAppHelpPopup}
            </div>
          )}
          <button
            type="button"
            onClick={openChat}
            aria-label={t('chat')}
            className="relative flex min-h-12 min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl px-1 transition-colors active:bg-zinc-800 w-full text-emerald-400"
          >
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
            <span className="max-w-full truncate text-[11px] font-bold leading-tight">{t('chat')}</span>
            {chatUnread > 0 && <span className="absolute right-[18%] top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[9px] font-bold text-white">{chatUnread}</span>}
          </button>
        </div>

        <button
          type="button"
          onClick={() => setIsCartOpen(true)}
          aria-label={`${t('cart')}: ${totalCartCount}`}
          aria-haspopup="dialog"
          className="flex min-h-12 min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl px-1 transition-colors active:bg-zinc-800 relative font-bold text-amber-400"
        >
          <span className="relative">
            <ShoppingBasket className="h-5 w-5" aria-hidden="true" />
            {totalCartCount > 0 && (
              <span key={totalCartCount} className="anim-pop absolute -top-1.5 -right-2.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#f4c542] px-1 text-[11px] font-black leading-none text-black ring-2 ring-black">
                {totalCartCount}
              </span>
            )}
          </span>
          <span className="max-w-full truncate text-[11px] font-bold leading-tight">{t('cart')}</span>
        </button>
      </nav>

      {/* ======================================================== */}
      {/* 5. ФУТЕР (ПРЕМИАЛЬНЫЙ ЖЕЛТО-ЧЕРНЫЙ БРЕНДИНГ + СКРЫТЫЙ СЛУЖЕБНЫЙ ВХОД) */}
      {/* ======================================================== */}
      <footer className={`${currentView === 'video' ? 'hidden' : 'block'} ${isLegalView ? 'mt-0' : 'mt-10'} border-t-2 border-[#f4c542] bg-black pt-8 pb-[calc(6rem+env(safe-area-inset-bottom))] text-white md:pb-8`}>
        <div className="max-w-[1920px] mx-auto px-4 sm:px-4 lg:px-6 flex flex-col sm:flex-row items-center justify-between gap-5 text-xs leading-relaxed text-zinc-400">
          
          <div className="flex items-center gap-3 text-center sm:text-left">
            <img 
              src={BRAND_LOGO_URL} 
              alt="" 
              width={28}
              height={28}
              loading="lazy"
              decoding="async"
              className="w-7 h-7 shrink-0 rounded-lg object-cover border border-amber-400"
            />
            <div>
              <span className="font-black text-white">MSavdo</span> · Маркази Савдо · Сервис выкупа фабричных товаров
              <span className="text-zinc-400 block sm:inline sm:ml-2">Instagram: <strong className="text-amber-400">@msavdo_official</strong></span>
            </div>
          </div>

          <div className="flex flex-col items-center gap-4 sm:items-end">
            <div className="flex max-w-full flex-wrap items-center justify-center gap-x-1 gap-y-0 sm:justify-end">
            <a href="/catalog/1" className="inline-flex min-h-11 items-center px-2 hover:text-amber-400 transition-colors">
              Каталог товаров
            </a>
            <button 
              type="button"
              onClick={() => setCurrentView('rules')} 
              className="inline-flex min-h-11 items-center px-2 hover:text-amber-400 transition-colors"
            >
              {t('rules')}
            </button>
            <a
              href="/privacy"
              onClick={(event) => { event.preventDefault(); setCurrentView('privacy'); window.scrollTo(0, 0); }}
              className="inline-flex min-h-11 items-center px-2 hover:text-amber-400 transition-colors"
            >
              {t('privacy')}
            </a>
            <a
              href={siteContent?.social?.instagram || 'https://instagram.com/msavdo_official'}
              target="_blank" 
              rel="noreferrer"
              className="inline-flex min-h-11 items-center px-2 text-amber-400 hover:underline"
            >
              @msavdo_official
            </a>
            
            {/* Скрытый дискретный служебный вход: только для владельца магазина */}
            <button 
              type="button"
              onClick={() => setCurrentView('admin')} 
              className="inline-flex h-11 w-11 items-center justify-center text-zinc-500 hover:text-zinc-300 transition-colors"
              title="Панель владельца"
              aria-label="Панель владельца"
            >
              <Lock className="w-4 h-4" aria-hidden="true" />
            </button>
            </div>
            <nav aria-label="Социальные сети M.Savdo" className="flex items-center gap-3">
              <a
                href={siteContent?.social?.telegram || 'https://t.me/MSavdoTJ'}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="M.Savdo в Telegram"
                title="Telegram"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-zinc-700 text-zinc-300 transition hover:border-sky-400 hover:text-sky-400"
              >
                <Send className="h-4 w-4" />
              </a>
              <a
                href={siteContent?.social?.instagram || 'https://instagram.com/msavdo_official'}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="M.Savdo в Instagram"
                title="Instagram"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-zinc-700 text-zinc-300 transition hover:border-pink-400 hover:text-pink-400"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href={siteContent?.social?.youtube || 'https://www.youtube.com/@MSavdoTJ'}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="M.Savdo на YouTube"
                title="YouTube"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-zinc-700 text-zinc-300 transition hover:border-red-500 hover:text-red-500"
              >
                <Youtube className="h-4 w-4" />
              </a>
            </nav>
          </div>

        </div>
      </footer>

    </div>
  );
}
