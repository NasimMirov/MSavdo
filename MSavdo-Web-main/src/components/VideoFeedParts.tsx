import React, { useEffect, useRef, useState } from 'react';
import { formatVideoTime } from '../utils/videoFit';

/**
 * Blurred copy of the playing video behind a zoomed wide video, so the screen has
 * no black bars. A tiny canvas is redrawn a few times a second and blurred by CSS:
 * cheap even on old phones, no second download of the video.
 */
export function AmbientBackdrop({ video, poster, active }: { video: HTMLVideoElement | null; poster?: string; active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hasFrame, setHasFrame] = useState(false);

  useEffect(() => {
    setHasFrame(false);
    if (!video || !active) return;
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d', { alpha: false });
    if (!canvas || !context) return;
    const draw = () => {
      if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA || !video.videoWidth) return;
      try {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        setHasFrame(true);
      } catch {
        // Some browsers refuse cross-origin frames: the blurred poster stays instead.
      }
    };
    draw();
    const timer = window.setInterval(draw, 250);
    return () => window.clearInterval(timer);
  }, [video, active]);

  return <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
    {poster && <img src={poster} alt="" className="absolute inset-0 h-full w-full scale-125 object-cover opacity-70 blur-2xl saturate-150" />}
    <canvas ref={canvasRef} width={32} height={56} className={`absolute inset-0 h-full w-full scale-125 blur-2xl saturate-150 transition-opacity duration-700 ${hasFrame ? 'opacity-95' : 'opacity-0'}`} />
    <div className="absolute inset-0 bg-slate-950/20" />
  </div>;
}

/**
 * Seek bar that is always visible above the product card, like in Reels.
 * Grows and shows the time while the finger is on it; dragging scrubs the video.
 */
export function VideoScrubber({ currentTime, duration, onSeek }: { currentTime: number; duration: number; onSeek: (time: number) => void }) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [dragTime, setDragTime] = useState<number | null>(null);
  const shownTime = dragTime ?? currentTime;
  const progress = duration > 0 ? Math.min(1, Math.max(0, shownTime / duration)) : 0;

  const timeAt = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return 0;
    return Math.min(1, Math.max(0, (clientX - rect.left) / rect.width)) * duration;
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    const time = timeAt(event.clientX);
    setDragTime(time);
    onSeek(time);
  };
  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragTime === null) return;
    const time = timeAt(event.clientX);
    setDragTime(time);
    onSeek(time);
  };
  const finish = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragTime === null) return;
    onSeek(timeAt(event.clientX));
    setDragTime(null);
  };
  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      event.stopPropagation();
      onSeek(Math.min(duration, Math.max(0, currentTime + (event.key === 'ArrowRight' ? 5 : -5))));
    }
  };

  const dragging = dragTime !== null;
  return <div data-scrubber className="relative">
    <div className={`pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 rounded-full bg-black/70 px-3 py-1 text-xs font-bold tabular-nums text-white backdrop-blur transition-all duration-200 ${dragging ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0'}`}>
      {formatVideoTime(shownTime)} <span className="text-white/55">/ {formatVideoTime(duration)}</span>
    </div>
    <div
      ref={trackRef}
      role="slider"
      tabIndex={0}
      aria-label="Перемотка видео"
      aria-valuemin={0}
      aria-valuemax={Math.round(duration)}
      aria-valuenow={Math.round(shownTime)}
      aria-valuetext={`${formatVideoTime(shownTime)} из ${formatVideoTime(duration)}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finish}
      onPointerCancel={finish}
      onClick={(event) => event.stopPropagation()}
      onKeyDown={handleKeyDown}
      className="group relative flex h-7 cursor-pointer touch-none items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70"
    >
      <div className={`relative w-full overflow-visible rounded-full bg-white/25 transition-[height] duration-200 ${dragging ? 'h-2' : 'h-[3px] group-hover:h-1.5'}`}>
        <div className={`absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-emerald-300 to-emerald-400 ${dragging ? '' : 'transition-[width] duration-300 ease-linear'}`} style={{ width: `${progress * 100}%` }} />
        <div className={`absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_0_4px_rgba(52,211,153,0.35)] transition-transform duration-200 ${dragging ? 'scale-100' : 'scale-0 group-hover:scale-75'}`} style={{ left: `${progress * 100}%` }} />
      </div>
    </div>
  </div>;
}

/** Big pause/play sign that flashes in the middle after a tap. */
export function PlayPauseFlash({ state }: { state: { playing: boolean; key: number } | null }) {
  if (!state) return null;
  return <div key={state.key} aria-hidden="true" className="pointer-events-none absolute inset-0 z-[2] flex items-center justify-center">
    <div className="feed-flash flex h-20 w-20 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-md">
      {state.playing
        ? <svg viewBox="0 0 24 24" className="ml-1 h-9 w-9 fill-current"><path d="M8 5.5v13a1 1 0 0 0 1.53.85l10.2-6.5a1 1 0 0 0 0-1.7L9.53 4.65A1 1 0 0 0 8 5.5Z" /></svg>
        : <svg viewBox="0 0 24 24" className="h-9 w-9 fill-current"><rect x="6" y="5" width="4.2" height="14" rx="1.2" /><rect x="13.8" y="5" width="4.2" height="14" rx="1.2" /></svg>}
    </div>
  </div>;
}

/** Product card under the video: large photo with a slow zoom, two-line title, big price. */
export function VideoProductCard({ title, priceLabel, inStock, images, galleryIndex, onOpen }: {
  title: string;
  priceLabel: string;
  inStock: boolean;
  images: string[];
  galleryIndex: number;
  onOpen: () => void;
}) {
  return <button type="button" onClick={(event) => { event.stopPropagation(); onOpen(); }} className="feed-card group relative flex w-full items-center gap-3 overflow-hidden rounded-2xl border border-white/15 bg-slate-950/70 p-2.5 text-left text-white shadow-[0_18px_40px_-12px_rgba(0,0,0,0.7)] backdrop-blur-xl transition-transform duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70">
    <span className="relative h-[88px] w-[88px] shrink-0 overflow-hidden rounded-xl bg-white/10 ring-1 ring-white/20">
      {images.map((image, imageIndex) => <img
        key={image}
        src={image}
        alt=""
        loading={imageIndex <= galleryIndex + 1 ? 'eager' : 'lazy'}
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 motion-reduce:transition-none ${imageIndex === galleryIndex ? 'feed-kenburns opacity-100' : 'opacity-0'}`}
      />)}
      {images.length > 1 && <span className="absolute inset-x-1.5 bottom-1.5 flex gap-0.5">
        {images.slice(0, 8).map((image, imageIndex) => <span key={image} className={`h-[3px] flex-1 rounded-full transition-colors duration-300 ${imageIndex === galleryIndex % Math.min(images.length, 8) ? 'bg-white' : 'bg-white/35'}`} />)}
      </span>}
    </span>
    <span className="min-w-0 flex-1">
      <span className="line-clamp-2 text-sm font-semibold leading-snug text-white/95">{title}</span>
      <span className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1">
        <span className="text-lg font-extrabold leading-none tracking-tight">{priceLabel}</span>
        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${inStock ? 'bg-emerald-400/15 text-emerald-200' : 'bg-amber-300/15 text-amber-100'}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${inStock ? 'bg-emerald-400' : 'bg-amber-300'}`} />{inStock ? 'В наличии' : 'Доставка 12–35 дней'}
        </span>
      </span>
    </span>
    <span className="feed-cta shrink-0 self-center rounded-xl bg-emerald-400 px-3 py-2.5 text-xs font-extrabold text-slate-950 transition-colors group-hover:bg-emerald-300">Открыть</span>
  </button>;
}
