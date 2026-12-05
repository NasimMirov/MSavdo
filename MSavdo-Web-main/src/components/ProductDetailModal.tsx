import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Product, ProductVariant, CartItem } from '../types';
import { X, Check, ShoppingBasket, ShieldCheck, Truck, Sparkles, Clock, Minus, Plus, ZoomIn, Play, ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { apiFetch, apiUrl } from '../api';
import { useI18n } from '../i18n';
import { ProductShareButton } from './ProductShareButton';
import { cleanProductDescription, extractProductColorImages } from '../utils/productDescription';
import { calculateQuantityDiscountedPriceTjs } from '../utils/pricing';
import { orderableVariants, resolveVariant } from '../utils/productVariants';
import { useSwipeTrack } from '../hooks/useSwipeTrack';
import { useModalA11y } from '../hooks/useModalA11y';
import { pushHistoryEntry } from '../utils/historyLayers';
import { ProductCard } from './ProductCard';
import { OrderVariantSheet } from './OrderVariantSheet';
import { categoryLabel } from '../utils/searchAssist';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (item: CartItem) => boolean;
  onOrderNow: (item: CartItem) => void;
  onOpenVideoFeed?: (productId: number) => void;
  onSelectRelatedProduct: (product: Product) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAddToCart,
  onOrderNow,
  onOpenVideoFeed,
  onSelectRelatedProduct,
}) => {
  const { t } = useI18n();
  const variants = useMemo(() => orderableVariants(product?.variants || []), [product?.variants]);
  const productSpecs = useMemo(() => {
    if (!product?.specifications) return [];
    if (Array.isArray(product.specifications)) return product.specifications;
    if (typeof product.specifications === 'string') {
      try {
        const parsed = JSON.parse(product.specifications);
        if (Array.isArray(parsed)) return parsed;
        if (typeof parsed === 'object' && parsed !== null) {
          return Object.entries(parsed).map(([name, value]) => ({ name, value: String(value) }));
        }
      } catch {
        return product.specifications.split('\n').filter(Boolean).map((line) => {
          const [name, ...rest] = line.split(/[:：]/);
          return { name: (name || '').trim(), value: rest.join(':').trim() || '' };
        }).filter((item) => item.name && item.value);
      }
    }
    return [];
  }, [product?.specifications]);

  const colorImageMappings = useMemo(
    () => extractProductColorImages(productSpecs),
    [productSpecs],
  );

  // Уникальные цвета и размеры
  const availableColors = useMemo(() => {
    const map = new Map<string, { name: string; img?: string }>();
    variants.forEach((v) => {
      if (!map.has(v.color)) {
        map.set(v.color, { name: v.color, img: v.image_url });
      }
    });
    colorImageMappings.forEach(({ color, imageUrl }) => {
      const existing = Array.from(map.keys()).find((name) => name.toLocaleLowerCase('ru') === color.toLocaleLowerCase('ru'));
      if (existing) map.set(existing, { name: existing, img: imageUrl });
    });
    return Array.from(map.values());
  }, [variants, colorImageMappings]);

  // Выбранный цвет
  const [selectedColor, setSelectedColor] = useState<string>(
    variants[0]?.color ?? 'Стандарт'
  );

  // Доступные размеры для выбранного цвета
  const availableSizesForColor = useMemo(() => {
    const list: string[] = [];
    variants.forEach((v) => {
      if (v.color === selectedColor && !list.includes(v.size)) {
        list.push(v.size);
      }
    });
    return list;
  }, [variants, selectedColor]);

  // Выбранный размер
  const [selectedSize, setSelectedSize] = useState<string>(
    availableSizesForColor[0] ?? ''
  );
  const [selectedVariantId, setSelectedVariantId] = useState<number | undefined>();

  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [relatedLoading, setRelatedLoading] = useState(false);
  const [selectedQuantity, setSelectedQuantity] = useState(1);
  const [isQuantityPickerOpen, setIsQuantityPickerOpen] = useState(false);
  const [isPhotoZoomed, setIsPhotoZoomed] = useState(false);
  const [isOrderSheetOpen, setIsOrderSheetOpen] = useState(false);
  const [zoomFocus, setZoomFocus] = useState<{ x: number; y: number } | null>(null);
  const [reviews, setReviews] = useState<Array<{ id: number; customer_name: string; rating: number; review_text: string; created_at: string }>>([]);
  const [reviewsLoaded, setReviewsLoaded] = useState(false);
  const [aggregateRating, setAggregateRating] = useState<{ rating_value: number; review_count: number } | null>(null);
  const [reviewName, setReviewName] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewMessage, setReviewMessage] = useState('');
  const [reviewSending, setReviewSending] = useState(false);
  const [reviewsOpen, setReviewsOpen] = useState(false);

  const productVideos = useMemo(() => {
    const storedVideos = Array.isArray(product?.video_urls) ? product.video_urls : [];
    return [...new Set([
      ...storedVideos,
      product?.youtube_url || '',
      product?.video_url || '',
    ].map((video) => video.trim()).filter(Boolean))];
  }, [product]);

  useEffect(() => {
    if (!product) {
      setRelatedProducts([]);
      setRelatedLoading(false);
      return;
    }

    const controller = new AbortController();
    setRelatedLoading(true);
    setRelatedProducts([]);
    apiFetch(`/api/products/${product.id}/related`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`Не удалось загрузить похожие товары (${response.status})`);
        return response.json();
      })
      .then((data) => {
        setRelatedProducts(Array.isArray(data.products) ? data.products : []);
      })
      .catch((error) => {
        if (error.name !== 'AbortError') {
          console.error('[Related Products]', error);
          setRelatedProducts([]);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setRelatedLoading(false);
      });

    return () => controller.abort();
  }, [product?.id]);

  useEffect(() => {
    if (!product) { setReviews([]); setReviewsLoaded(false); return; }
    const controller = new AbortController();
    setReviews([]); setReviewsLoaded(false); setAggregateRating(null); setReviewMessage('');
    apiFetch(`/api/products/${product.id}/reviews`, { signal: controller.signal })
      .then(async (response) => { if (!response.ok) throw new Error('Reviews unavailable'); return response.json(); })
      .then((data) => {
        setReviews(Array.isArray(data.reviews) ? data.reviews : []);
        setAggregateRating(data.aggregate_rating || null);
        setReviewsLoaded(true);
      })
      .catch((error) => { if (error.name !== 'AbortError') console.warn('[Product Reviews]', error); });
    return () => controller.abort();
  }, [product?.id]);

  const submitReview = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!product || reviewSending) return;
    setReviewSending(true); setReviewMessage('');
    try {
      const response = await apiFetch(`/api/products/${product.id}/reviews`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: reviewName, rating: reviewRating, review: reviewText }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Не удалось отправить отзыв.');
      setReviewName(''); setReviewText(''); setReviewRating(5);
      setReviewMessage(data.message || 'Спасибо! Отзыв отправлен на проверку.');
    } catch (error) { setReviewMessage(error instanceof Error ? error.message : 'Не удалось отправить отзыв.'); }
    finally { setReviewSending(false); }
  };

  // Синхронизация размера при смене цвета
  useEffect(() => {
    if (availableSizesForColor.length > 0 && !availableSizesForColor.includes(selectedSize)) {
      setSelectedSize(availableSizesForColor[0]);
    }
  }, [selectedColor, availableSizesForColor, selectedSize]);

  // Поиск активного варианта по комбинации (Цвет + Размер)
  const defaultVariant = useMemo(
    () => resolveVariant(variants, selectedColor, selectedSize),
    [variants, selectedColor, selectedSize],
  );
  const matchingVariants = useMemo(
    () => variants.filter((variant) => variant.color === defaultVariant?.color && variant.size === defaultVariant?.size),
    [variants, defaultVariant],
  );
  const activeVariant: ProductVariant | undefined = matchingVariants.find((variant) => variant.id === selectedVariantId) || defaultVariant;
  const effectiveSize = activeVariant?.size ?? selectedSize;

  const regularPriceTjs = activeVariant ? activeVariant.price_tjs : (product?.min_price_tjs || 0);
  const currentPriceTjs = calculateQuantityDiscountedPriceTjs(
    regularPriceTjs,
    selectedQuantity,
    activeVariant?.quantity_discount_min || 0,
    activeVariant?.quantity_discount_percent || 0,
  );
  const currentOriginalPriceTjs = activeVariant?.original_price_tjs ?? regularPriceTjs;
  const hasQuantityDiscount = currentPriceTjs < regularPriceTjs;
  const hasCurrentDiscount = currentOriginalPriceTjs > currentPriceTjs;

  // Список всех фото товара
  const allGalleryImages = useMemo(() => {
    const list: string[] = [];
    if (product?.images) {
      product.images.split(',').forEach((s) => {
        const t = s.trim();
        if (t && !list.includes(t)) list.push(t);
      });
    }
    if (product?.main_image && !list.includes(product.main_image)) {
      list.unshift(product.main_image);
    }
    (product?.variants || []).forEach((v) => {
      if (v.image_url && !list.includes(v.image_url)) list.push(v.image_url);
    });
    colorImageMappings.forEach(({ imageUrl }) => {
      if (imageUrl && !list.includes(imageUrl)) list.push(imageUrl);
    });
    return list;
  }, [product, colorImageMappings]);

  const mediaSlides = useMemo(
    () => {
      const photos = allGalleryImages.map((src) => ({ type: 'photo' as const, src }));
      const videos = productVideos.map((src) => ({ type: 'video' as const, src }));
      return product?.video_first ? [...videos, ...photos] : [...photos, ...videos];
    },
    [allGalleryImages, productVideos, product?.video_first]
  );
  const [selectedMediaIndex, setSelectedMediaIndex] = useState(0);
  const zoomTouchStart = useRef<{ x: number; y: number } | null>(null);
  const zoomPanLast = useRef<{ x: number; y: number } | null>(null);
  const edgeSwipeStart = useRef<{ x: number; y: number } | null>(null);

  const openPhotoZoom = () => {
    if (!window.history.state?.msavdoPhotoZoom) {
      const currentState = window.history.state;
      pushHistoryEntry({ ...(typeof currentState === 'object' && currentState !== null ? currentState : {}), msavdoPhotoZoom: true });
    }
    setIsPhotoZoomed(true);
  };

  const closePhotoZoom = () => {
    if (window.history.state?.msavdoPhotoZoom) {
      window.history.back();
    } else {
      setIsPhotoZoomed(false);
    }
  };

  const moveMedia = (direction: -1 | 1) => {
    if (mediaSlides.length < 2) return;
    setSelectedMediaIndex((currentIndex) => (
      (currentIndex + direction + mediaSlides.length) % mediaSlides.length
    ));
    setIsPhotoZoomed(false);
  };
  const swipe = useSwipeTrack(mediaSlides.length, moveMedia);
  const swipeStepRef = useRef(swipe.step);
  swipeStepRef.current = swipe.step;

  const selectedColorImage = availableColors.find((color) => color.name === selectedColor)?.img;

  useEffect(() => {
    const imageUrl = selectedColorImage || activeVariant?.image_url;
    if (imageUrl) {
      const variantImageIndex = mediaSlides.findIndex(
        (slide) => slide.type === 'photo' && slide.src === imageUrl
      );
      if (variantImageIndex >= 0) setSelectedMediaIndex(variantImageIndex);
    }
  }, [activeVariant, mediaSlides, selectedColorImage]);

  const currentMedia = mediaSlides[selectedMediaIndex];
  const currentImage = currentMedia?.type === 'photo'
    ? currentMedia.src
    : selectedColorImage || activeVariant?.image_url || product?.main_image || allGalleryImages[0] || '';

  // Статус добавления
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!product) return;
    setSelectedColor(variants[0]?.color ?? 'Стандарт');
    setSelectedVariantId(undefined);
    setSelectedMediaIndex(0);
    setAdded(false);
    setSelectedQuantity(1);
    setIsQuantityPickerOpen(false);
    setIsPhotoZoomed(false);
    setIsOrderSheetOpen(false);
    setZoomFocus(null);
    setReviewsOpen(false);
  }, [product?.id]);

  useEffect(() => { setZoomFocus(null); }, [selectedMediaIndex, isPhotoZoomed]);

  const moveZoomedPhoto = (direction: -1 | 1) => {
    if (allGalleryImages.length < 2) return;
    const currentPhotoIndex = allGalleryImages.indexOf(currentMedia?.src || currentImage);
    const nextPhotoIndex = (Math.max(currentPhotoIndex, 0) + direction + allGalleryImages.length) % allGalleryImages.length;
    const nextMediaIndex = mediaSlides.findIndex(
      (slide) => slide.type === 'photo' && slide.src === allGalleryImages[nextPhotoIndex]
    );
    if (nextMediaIndex >= 0) setSelectedMediaIndex(nextMediaIndex);
  };

  useEffect(() => {
    if (!isPhotoZoomed) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closePhotoZoom();
      if (event.key === 'ArrowLeft') moveZoomedPhoto(-1);
      if (event.key === 'ArrowRight') moveZoomedPhoto(1);
    };
    const closeOnBack = (event: PopStateEvent) => {
      if (!event.state?.msavdoPhotoZoom) setIsPhotoZoomed(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    window.addEventListener('popstate', closeOnBack);
    return () => {
      window.removeEventListener('keydown', closeOnEscape);
      window.removeEventListener('popstate', closeOnBack);
    };
  }, [isPhotoZoomed, currentMedia, currentImage, allGalleryImages, mediaSlides]);

  useEffect(() => {
    if (!product || isPhotoZoomed) return;
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest('input, textarea, select, [contenteditable="true"]')) return;
      if (event.key === 'ArrowLeft') swipeStepRef.current(-1);
      if (event.key === 'ArrowRight') swipeStepRef.current(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, isPhotoZoomed]);

  // Escape closes the photo zoom first; only a second Escape closes the product card.
  useModalA11y(Boolean(product), onClose, { closeOnEscape: !isPhotoZoomed && !isOrderSheetOpen, closeOnBack: false });
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (product) closeButtonRef.current?.focus({ preventScroll: true });
  }, [product?.id]);

  if (!product) return null;

  const colorImages = Object.fromEntries(availableColors.map((color) => [color.name, color.img]));

  const createCartItem = (variant: ProductVariant | undefined = activeVariant, quantity = selectedQuantity): CartItem | null => {
    if (!variant) return null;

    return {
      id: `${product.id}-${variant.id}`,
      product_id: product.id,
      variant_id: variant.id,
      base_sku: product.base_sku,
      variant_sku: variant.variant_sku,
      title: product.title,
      color: variant.color || 'Стандарт',
      size: variant.size || 'One Size',
      price_tjs: variant.price_tjs,
      original_price_tjs: variant.original_price_tjs ?? variant.price_tjs,
      quantity_discount_min: variant.quantity_discount_min || 0,
      quantity_discount_percent: variant.quantity_discount_percent || 0,
      image: colorImages[variant.color] || variant.image_url || product.main_image,
      quantity,
      stock: variant.stock,
      delivery_type: product.delivery_type || 'order',
      variants,
    };
  };

  const handleAddToCart = () => {
    if (!isQuantityPickerOpen) {
      setIsQuantityPickerOpen(true);
      setAdded(false);
      return;
    }
    const cartItem = createCartItem();
    if (!cartItem) return;
    if (!onAddToCart(cartItem)) return;
    setAdded(true);
    setIsQuantityPickerOpen(false);
    setSelectedQuantity(1);
    setTimeout(() => setAdded(false), 2000);
  };

  // «Заказать» first shows every option with its price, then sends the chosen one to checkout.
  const handleOrderNow = () => {
    if (variants.length) setIsOrderSheetOpen(true);
  };

  const confirmOrder = (variant: ProductVariant, quantity: number) => {
    const cartItem = createCartItem(variant, quantity);
    if (!cartItem) return;
    setIsOrderSheetOpen(false);
    onOrderNow(cartItem);
  };

  const renderActionBar = () => (
    <>
              {!activeVariant && <p role="status" className="text-xs font-semibold text-amber-800">{t('variantUnavailable')}</p>}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleOrderNow}
                  disabled={!activeVariant}
                className="min-h-11 min-w-0 flex-1 truncate rounded-xl bg-[#f4c542] px-2 py-2.5 text-xs font-bold tracking-wide text-slate-950 shadow-sm transition hover:bg-[#eabd32] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 sm:px-4 sm:py-3 sm:text-sm"
                >
                  {t('orderNow')} · {currentPriceTjs} TJS
                </button>
                <div
                  aria-hidden={!isQuantityPickerOpen}
                  className={`overflow-hidden transition-[max-width,opacity] duration-200 ease-out ${
                    isQuantityPickerOpen ? 'max-w-32 opacity-100' : 'max-w-0 opacity-0'
                  }`}
                >
                  <div className="flex w-[7.5rem] shrink-0 items-center justify-between rounded-xl border border-slate-200 bg-white">
                    <button
                      type="button"
                      tabIndex={isQuantityPickerOpen ? 0 : -1}
                      onClick={() => setSelectedQuantity((quantity) => Math.max(1, quantity - 1))}
                      aria-label={t('decreaseQuantity')}
                      className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 transition hover:bg-slate-100"
                    >
                      <Minus className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <span className="min-w-5 text-center text-sm font-bold text-slate-900">{selectedQuantity}</span>
                    <button
                      type="button"
                      tabIndex={isQuantityPickerOpen ? 0 : -1}
                      onClick={() => setSelectedQuantity((quantity) => Math.min(99, quantity + 1))}
                      aria-label={t('increaseQuantity')}
                      className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 transition hover:bg-slate-100"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={!activeVariant}
                  aria-label={isQuantityPickerOpen ? `${t('addToCart')}: ${selectedQuantity}` : t('addToCart')}
                  title={isQuantityPickerOpen ? `${t('addToCart')}: ${selectedQuantity}` : t('addToCart')}
                  aria-expanded={isQuantityPickerOpen}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-800 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 sm:h-12 sm:w-12"
                >
                  {added
                    ? <Check className="h-5 w-5" />
                    : <ShoppingBasket className="h-5 w-5" />}
                </button>
                </div>

                {added && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="flex items-center justify-center gap-1.5 rounded-lg bg-emerald-50 px-2 py-1.5 text-xs font-semibold text-emerald-800"
                  >
                    <Check className="h-4 w-4" />
                    <span>{t('addedToCart')}</span>
                  </div>
                )}
    </>
  );
  return (
    <>
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 bg-slate-900/70 backdrop-blur-md anim-fade">
      <div 
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      className="relative flex h-[100dvh] w-full flex-col overflow-x-hidden overflow-y-auto overscroll-contain bg-white shadow-2xl sm:h-auto sm:max-h-[92vh] sm:max-w-5xl sm:rounded-3xl sm:border sm:border-slate-200/80 2xl:max-w-6xl"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(event) => {
          const touch = event.touches[0];
          edgeSwipeStart.current = touch.clientX <= 24 ? { x: touch.clientX, y: touch.clientY } : null;
        }}
        onTouchEnd={(event) => {
          const start = edgeSwipeStart.current;
          edgeSwipeStart.current = null;
          if (!start) return;
          const touch = event.changedTouches[0];
          const deltaX = touch.clientX - start.x;
          const deltaY = touch.clientY - start.y;
          if (deltaX > 80 && deltaX > Math.abs(deltaY)) onClose();
        }}
      >
        <div className="sticky top-0 z-30 -mb-14 flex h-14 shrink-0 items-start justify-end gap-1 p-1.5 pt-[max(0.375rem,env(safe-area-inset-top))] pointer-events-none sm:pt-1.5">
          <ProductShareButton product={product} className="pointer-events-auto" menuAlignment="right" />
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-700 shadow-md transition-colors hover:bg-slate-100 hover:text-slate-900"
            aria-label={t('close')}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-2.5 p-2.5 md:grid-cols-2 sm:gap-5 sm:p-6 lg:gap-8">
          
          {/* Левая колонка: единая галерея изображений и видео */}
          <div className="space-y-1.5 sm:space-y-3">
            {/* Главный блок показа */}
            <div
              className="relative w-full aspect-square touch-pan-y select-none overflow-hidden rounded-xl border border-slate-200/80 bg-slate-100 shadow-sm sm:rounded-2xl"
              {...(mediaSlides.length > 1 ? swipe.viewportProps : {})}
            >
              {(() => {
                const renderStaticSlide = (slide: typeof currentMedia) => (
                  slide?.type === 'photo' ? (
                    <>
                      <img src={slide.src} alt="" referrerPolicy="no-referrer" draggable={false} className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover blur-xl" />
                      <img src={slide.src} alt="" referrerPolicy="no-referrer" draggable={false} className="relative h-full w-full object-contain" />
                    </>
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-slate-950">
                      {currentImage && <img src={currentImage} alt="" draggable={false} referrerPolicy="no-referrer" className="absolute inset-0 h-full w-full object-cover opacity-40 blur-sm" />}
                      <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-[#f4c542] text-black shadow-lg"><Play className="ml-0.5 h-5 w-5 fill-current" /></span>
                    </div>
                  )
                );
                const currentSlide = (
              currentMedia?.type === 'video' && onOpenVideoFeed ? (
                <button type="button" onClick={() => onOpenVideoFeed(product.id)} className="absolute inset-0 z-10 flex items-center justify-center bg-slate-950/20" aria-label={t('videoReview')}>
                  {currentImage && <img src={currentImage} alt="" draggable={false} referrerPolicy="no-referrer" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-60 blur-sm" />}
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f4c542] text-black shadow-lg"><Play className="ml-0.5 h-5 w-5 fill-current" /></span>
                </button>
              ) : currentMedia?.type === 'video' ? (
                (() => {
                  const targetVideo = currentMedia.src;
                  const regExp = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/|youtube\.com\/shorts\/)([^"&?\/\s]{11})/;
                  const match = targetVideo.match(regExp);
                  if (match && match[1]) {
                    return (
                      <iframe
                        src={`https://www.youtube.com/embed/${match[1]}?autoplay=1&mute=0`}
                        title={product.title}
                        className="w-full h-full rounded-2xl border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    );
                  }
                  return (
                    <video
                      src={product.video_cdn?.[targetVideo] || (/^https:\/\/[^/]*(taobao|alicdn|tbcdn|1688|tmall|alibaba|aliyuncs)\./i.test(targetVideo) ? apiUrl(`/api/video-proxy?url=${encodeURIComponent(targetVideo)}`) : targetVideo)}
                      preload="metadata"
                      controls
                      autoPlay
                      playsInline
                      poster={currentImage}
                      className="w-full h-full object-contain"
                    />
                  );
                })()
              ) : currentImage ? (
                <div className="relative h-full w-full cursor-zoom-in" onClick={openPhotoZoom}>
                  <img
                    src={currentMedia?.src || currentImage}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    referrerPolicy="no-referrer"
                    className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover blur-xl"
                  />
                  <img
                    src={currentMedia?.src || currentImage}
                    alt={product.title}
                    draggable={false}
                    referrerPolicy="no-referrer"
                    className="relative h-full w-full object-contain"
                  />
                </div>
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-slate-500">{t('noPhoto')}</div>
              )
                );
                if (mediaSlides.length < 2) return currentSlide;
                const count = mediaSlides.length;
                return (
                  <div {...swipe.trackProps}>
                    <div className="relative h-full overflow-hidden" aria-hidden="true">{renderStaticSlide(mediaSlides[(selectedMediaIndex - 1 + count) % count])}</div>
                    <div className="relative h-full overflow-hidden">{currentSlide}</div>
                    <div className="relative h-full overflow-hidden" aria-hidden="true">{renderStaticSlide(mediaSlides[(selectedMediaIndex + 1) % count])}</div>
                  </div>
                );
              })()}
              {currentMedia?.type !== 'video' && currentImage && (
                <button
                  type="button"
                  onClick={openPhotoZoom}
                  aria-label={t('zoomPhoto')}
                  className={`absolute ${productVideos.length ? 'left-2' : 'right-2'} top-2 flex h-11 w-11 items-center justify-center rounded-full bg-slate-950/70 text-white shadow-md transition hover:bg-slate-950`}
                >
                  <ZoomIn className="h-5 w-5" />
                </button>
              )}

              {mediaSlides.length > 1 && (
                <>
                  <button type="button" onClick={() => swipe.step(-1)} aria-label={t('previousMedia')}
                    className="absolute left-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white shadow-md backdrop-blur transition hover:bg-black hover:text-[#f4c542] active:scale-95">
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button type="button" onClick={() => swipe.step(1)} aria-label={t('nextMedia')}
                    className="absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white shadow-md backdrop-blur transition hover:bg-black hover:text-[#f4c542] active:scale-95">
                    <ChevronRight className="h-5 w-5" />
                  </button>
                  <span className="absolute bottom-2 right-2 rounded-md bg-slate-950/70 px-2 py-1 text-xs font-semibold text-white" aria-live="polite">
                    {selectedMediaIndex + 1} / {mediaSlides.length}
                  </span>
                </>
              )}

              {productVideos.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    if (onOpenVideoFeed) {
                      onOpenVideoFeed(product.id);
                      return;
                    }
                    const firstVideoIndex = mediaSlides.findIndex((slide) => slide.type === 'video');
                    if (firstVideoIndex >= 0) setSelectedMediaIndex(firstVideoIndex);
                    setIsPhotoZoomed(false);
                  }}
                  aria-label={`${t('videoReview')}${productVideos.length > 1 ? ` · ${productVideos.length}` : ''}`}
                  className="absolute left-[3.75rem] top-2 inline-flex h-11 items-center gap-1.5 rounded-full bg-black/80 px-3.5 text-xs font-bold text-[#f4c542] shadow-md backdrop-blur transition hover:bg-black active:scale-95"
                >
                  <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  <span>{t('videoReview')}</span>
                  {productVideos.length > 1 && <span>· {productVideos.length}</span>}
                </button>
              )}

              {product.delivery_type === 'stock' ? (
                <div className="absolute bottom-2 left-2 bg-[#f4c542]/95 text-slate-900 text-xs font-bold px-2 py-1 rounded-md shadow-sm flex items-center gap-1">
                  <Truck className="w-3 h-3" />
                  <span>В наличии</span>
                </div>
              ) : (
                <div className="absolute bottom-2 left-2 bg-[#f4c542]/95 text-slate-900 text-xs font-bold px-2 py-1 rounded-md shadow-sm flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>Доставка 12–35 дней</span>
                </div>
              )}
            </div>

            {/* Общая лента миниатюр фотографий и видео */}
            {mediaSlides.length > 1 && (
              <div className="flex gap-2 overflow-x-auto overscroll-x-contain px-0.5 py-1 [scrollbar-width:none]">
                {mediaSlides.map((slide, idx) => {
                  const isSelected = selectedMediaIndex === idx;
                  return (
                    <button
                      key={`${slide.type}-${slide.src}`}
                      type="button"
                      onClick={() => {
                        if (slide.type === 'video' && onOpenVideoFeed) {
                          onOpenVideoFeed(product.id);
                          return;
                        }
                        setSelectedMediaIndex(idx);
                      }}
                      aria-pressed={isSelected}
                      aria-label={slide.type === 'video'
                        ? `${t('videoReview')} ${productVideos.indexOf(slide.src) + 1}`
                        : `${t('photo')} ${idx + 1}`}
                      className={`relative w-14 h-14 rounded-lg sm:rounded-xl overflow-hidden border-2 shrink-0 transition-all motion-reduce:transition-none ${
                        isSelected
                          ? 'border-emerald-600 ring-2 ring-emerald-500/30 scale-105'
                          : 'border-slate-200 hover:border-slate-400 opacity-80 hover:opacity-100'
                      }`}
                    >
                      {slide.type === 'photo' ? (
                        <img
                          src={slide.src}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <>
                          <img
                            src={currentImage}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute inset-0 flex items-center justify-center bg-slate-950/40 text-white text-lg">▶</span>
                        </>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="hidden sm:grid grid-cols-2 gap-3 text-xs text-slate-500 pt-1">
              <div className="flex items-center gap-2 p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <Truck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{product.delivery_type === 'stock' ? t('inStock') : t('delivery18to30')}</span>
              </div>
              <div className="flex items-center gap-2 p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{t('refundAccordingToRules')}</span>
              </div>
            </div>
          </div>

          {/* Правая колонка: Конфигуратор товара */}
          <div className="flex flex-col justify-between space-y-2 sm:space-y-4">
            <div>
              {/* Категория и коллекция */}
              <div className="flex items-center justify-between text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1 sm:mb-2">
                <div className="flex items-center gap-2 truncate">
                  <span>{product.category_name ? categoryLabel({ name: product.category_name }) : t('catalog')}</span>
                </div>
              </div>

              <h1 id="product-modal-title" className="text-base sm:text-2xl font-bold text-slate-900 leading-snug font-heading">
                {product.title}
              </h1>

              {/* Блок цены за выбранный вариант */}
              <div className="mt-1 sm:mt-2.5 p-2 sm:p-3.5 bg-gradient-to-br from-slate-50 to-slate-100/70 border border-slate-200/90 rounded-xl sm:rounded-2xl flex items-center justify-between">
                <div>
                  <div className="text-[11px] sm:text-xs text-slate-600 font-medium">{t('finalPrice')}</div>
                  {hasCurrentDiscount && (
                    <div className="text-xs font-semibold text-slate-500 line-through">
                      {currentOriginalPriceTjs.toLocaleString('ru-RU')} <span>TJS</span>
                      {(product?.discount_percent || 0) > 0 && (
                        <span className="ml-1 rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-bold text-amber-800">−{product?.discount_percent}%</span>
                      )}
                    </div>
                  )}
                  {hasQuantityDiscount && (
                    <div className="text-[11px] font-semibold text-slate-500 line-through">
                      {regularPriceTjs.toLocaleString('ru-RU')} TJS
                    </div>
                  )}
                  <div className={`text-lg sm:text-3xl font-extrabold font-mono mt-0.5 ${hasCurrentDiscount ? 'product-sale-price' : 'text-slate-900 price-text'}`}>
                    {currentPriceTjs} <span className="text-sm sm:text-base font-bold text-slate-600">TJS</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] sm:text-xs text-slate-600 font-medium">{t('deliveryTime')}</div>
                  {product.delivery_type === 'stock' ? (
                    <div className="text-xs sm:text-sm font-bold text-slate-800 mt-0.5 flex items-center gap-1.5 justify-end">
                      <Truck className="w-4 h-4 shrink-0" />
                      <span className="max-w-[72%] whitespace-normal break-words text-right leading-tight">{t('inStock')}</span>
                    </div>
                  ) : (
                    <div className="text-xs sm:text-sm font-bold text-slate-800 mt-0.5 flex items-center gap-1.5 justify-end">
                      <Clock className="w-4 h-4 shrink-0" />
                      <span className="max-w-[72%] whitespace-normal break-words text-right leading-tight">{t('delivery18to30')}</span>
                    </div>
                  )}
                </div>
              </div>

              {activeVariant && (activeVariant.quantity_discount_min || 0) >= 2 && (activeVariant.quantity_discount_percent || 0) > 0 && (
                <div className={`mt-2 rounded-xl border px-3 py-2 text-xs ${
                  hasQuantityDiscount
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-amber-200 bg-amber-50 text-amber-900'
                }`}>
                  <strong>Скидка на выбранный вариант: {activeVariant.quantity_discount_percent}% от {activeVariant.quantity_discount_min} шт.</strong>
                  {hasQuantityDiscount && <span className="ml-1">Цена за штуку с учетом скидки: {currentPriceTjs} TJS.</span>}
                </div>
              )}

              {/* Авторитетный инфо-блок доставки */}
              {product.delivery_type === 'stock' ? (
                <div className="hidden md:flex mt-2.5 p-2.5 bg-[#fff7db] border border-[#ecd17c] rounded-xl items-center gap-2 text-xs text-slate-800 shadow-xs">
                  <Truck className="w-4 h-4 shrink-0" />
                  <span><strong>В наличии</strong> — на складе в Душанбе</span>
                </div>
              ) : (
                <div className="hidden md:flex mt-2.5 p-2.5 bg-[#fff7db] border border-[#ecd17c] rounded-xl items-center gap-2 text-xs text-slate-800 shadow-xs">
                  <Clock className="w-4 h-4 shrink-0" />
                  <span><strong>Доставка 12–35 дней</strong></span>
                </div>
              )}

              {/* 1. КОНФИГУРАТОР ЦВЕТА (Круглые иконки / плашки) */}
              {availableColors.length > 0 && (availableColors.length > 1 || (availableColors[0].name && !/^(?:стандарт|standard|основной цвет)$/i.test(availableColors[0].name.trim()))) && (
                <div className="mt-2.5 space-y-1 sm:mt-4 sm:space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-900">
                      {t('selectedColor')} <span className="font-medium text-emerald-800">{selectedColor || t('standardOption')}</span>
                    </span>
                    <span className="text-slate-400 text-[11px]">Цветов: {availableColors.length}</span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {availableColors.map((col) => {
                      const isSelected = selectedColor === col.name;
                      return (
                        <button
                          key={col.name}
                          type="button"
                          onClick={() => { setSelectedColor(col.name); setSelectedVariantId(undefined); }}
                          aria-pressed={isSelected}
                          className={`group relative flex min-h-10 items-center gap-1 px-1.5 py-1 sm:gap-1.5 sm:px-2 sm:py-1.5 rounded-md sm:rounded-lg text-[11px] sm:text-xs font-semibold transition-all duration-150 ${
                            isSelected
                              ? 'bg-slate-900 text-white ring-1 ring-emerald-600 shadow-sm'
                              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300'
                          }`}
                        >
                          {col.img ? (
                            <img
                              src={col.img}
                              alt=""
                              referrerPolicy="no-referrer"
                              className="w-7 h-7 sm:w-8 sm:h-8 rounded-md object-cover border border-white/60 shadow-sm"
                            />
                          ) : (
                            <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-md bg-gradient-to-tr from-slate-700 to-slate-400 border border-white/50" />
                          )}
                          <span>{col.name || t('standardOption')}</span>
                          {isSelected && <Check className="w-3.5 h-3.5 ml-0.5" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 2. КОНФИГУРАТОР РАЗМЕРА (Плитки) */}
              {availableSizesForColor.length > 0 && (availableSizesForColor.length > 1 || (availableSizesForColor[0] && availableSizesForColor[0] !== 'One Size')) && (
                <div className="mt-2.5 space-y-1 sm:mt-4 sm:space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-900">
                      {t('selectedSize')} <span className="font-medium text-emerald-800">{effectiveSize || t('standardOption')}</span>
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {availableSizesForColor.map((size) => {
                      const isSelected = effectiveSize === size;
                      return (
                        <button
                          key={size}
                          type="button"
                          onClick={() => { setSelectedSize(size); setSelectedVariantId(undefined); }}
                          aria-pressed={isSelected}
                          className={`min-w-10 min-h-10 px-1.5 sm:px-2.5 flex items-center justify-center rounded-md sm:rounded-lg text-xs font-bold font-mono transition-all duration-150 ${
                            isSelected
                              ? 'bg-emerald-600 text-white shadow-md ring-1 ring-emerald-600 ring-offset-1'
                              : 'bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-slate-300'
                          }`}
                        >
                          {size || t('standardOption')}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {matchingVariants.length > 1 && (
                <div className="mt-2.5 space-y-1">
                  <label htmlFor="product-variant" className="text-xs font-bold text-slate-900">{t('chooseVariant')}</label>
                  <select
                    id="product-variant"
                    value={activeVariant?.id}
                    onChange={(event) => setSelectedVariantId(Number(event.target.value))}
                    className="min-h-11 w-full rounded-lg border border-slate-200 bg-white px-2 text-base text-slate-800 sm:text-xs"
                  >
                    {matchingVariants.map((variant) => (
                      <option key={variant.id} value={variant.id}>{variant.variant_sku} · {variant.price_tjs} TJS</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Описание товара (Требование 8) */}
              <div className="mt-2.5 border-t border-slate-100 pt-2.5 sm:mt-4 sm:pt-3">
                <div className="mb-1.5 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 font-heading">
                    {t('description')}
                  </h4>
                </div>
                <div className="product-description-panel bg-gradient-to-br from-amber-50/40 via-slate-50 to-emerald-50/20 p-2.5 sm:p-3 rounded-xl sm:rounded-2xl border border-slate-200/80 shadow-xs">
                  <div className="product-description-text text-[13px] sm:text-sm text-slate-700 leading-relaxed font-normal whitespace-pre-line">
                    {cleanProductDescription(product.description || '') || 'Подробные характеристики товара уточняются.'}
                  </div>
                </div>
              </div>
            </div>

            {/* Кнопка добавления в корзину */}
            <div className="hidden space-y-2.5 sm:block">
              {renderActionBar()}
            </div>
          </div>
        </div>

              <section className="border-t border-slate-200 px-4 py-3 sm:px-8" aria-label="Отзывы о товаре">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-sm font-extrabold text-slate-900">Отзывы</h3>
                    {aggregateRating ? (
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-600">
                        <span className="flex text-amber-500" aria-label={`Средняя оценка ${aggregateRating.rating_value} из 5`}>
                          {Array.from({ length: Math.round(aggregateRating.rating_value) }, (_, index) => <Star key={index} className="h-3.5 w-3.5 fill-current" />)}
                        </span>
                        <span>{aggregateRating.rating_value} · {aggregateRating.review_count} {aggregateRating.review_count === 1 ? 'отзыв' : 'отзывов'}</span>
                      </p>
                    ) : reviewsLoaded ? (
                      <p className="mt-0.5 text-xs text-slate-500">Пока нет отзывов</p>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={() => setReviewsOpen((open) => !open)}
                    aria-expanded={reviewsOpen}
                    className="shrink-0 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
                  >
                    {reviewsOpen ? 'Скрыть' : reviews.length > 0 ? 'Читать отзывы' : 'Оставить отзыв'}
                  </button>
                </div>
                {reviewsOpen && (
                  <div className="mt-3 space-y-3">
                    {reviews.length > 0 && (
                      <div className="space-y-2">
                        {reviews.map((review) => (
                          <article key={review.id} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                            <div className="flex items-center justify-between gap-2">
                              <strong className="text-xs text-slate-800">{review.customer_name}</strong>
                              <span className="flex text-amber-500" aria-label={`Оценка ${review.rating} из 5`}>
                                {Array.from({ length: review.rating }, (_, index) => <Star key={index} className="h-3.5 w-3.5 fill-current" />)}
                              </span>
                            </div>
                            <p className="mt-1.5 whitespace-pre-wrap text-sm text-slate-700">{review.review_text}</p>
                          </article>
                        ))}
                      </div>
                    )}
                    <form onSubmit={(event) => void submitReview(event)} className="grid gap-2 rounded-lg bg-slate-50 p-3 sm:grid-cols-2">
                      <label className="text-xs font-semibold text-slate-700">Ваше имя<input required minLength={2} maxLength={80} value={reviewName} onChange={(event) => setReviewName(event.target.value)} className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 bg-white p-2 text-base sm:text-sm" /></label>
                      <div className="text-xs font-semibold text-slate-700">
                        <span id="review-rating-label">{t('rateProduct')}</span>
                        <div
                          role="radiogroup"
                          aria-labelledby="review-rating-label"
                          className="mt-1 flex min-h-11 items-center gap-0.5"
                          onKeyDown={(event) => {
                            const step = event.key === 'ArrowRight' || event.key === 'ArrowUp' ? 1 : event.key === 'ArrowLeft' || event.key === 'ArrowDown' ? -1 : 0;
                            if (!step) return;
                            event.preventDefault();
                            const next = Math.min(5, Math.max(1, reviewRating + step));
                            setReviewRating(next);
                            event.currentTarget.querySelectorAll<HTMLButtonElement>('button')[next - 1]?.focus();
                          }}
                        >
                          {[1, 2, 3, 4, 5].map((rating) => (
                            <button
                              key={rating}
                              type="button"
                              role="radio"
                              aria-checked={reviewRating === rating}
                              aria-label={`${rating} ${t('ratingOutOf')}`}
                              tabIndex={reviewRating === rating ? 0 : -1}
                              onClick={() => setReviewRating(rating)}
                              className="flex h-11 w-11 items-center justify-center rounded-lg transition hover:bg-amber-50 active:scale-90"
                            >
                              <Star className={`h-7 w-7 transition-colors ${rating <= reviewRating ? 'fill-amber-400 text-amber-400' : 'fill-transparent text-slate-300'}`} />
                            </button>
                          ))}
                          <span className="ml-1.5 text-sm font-bold text-slate-700" aria-hidden="true">{reviewRating} {t('ratingOutOf')}</span>
                        </div>
                      </div>
                      <label className="text-xs font-semibold text-slate-700 sm:col-span-2">Отзыв о товаре<textarea required minLength={10} maxLength={3000} rows={3} value={reviewText} onChange={(event) => setReviewText(event.target.value)} placeholder="Расскажите о полученном товаре и своём опыте" className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 bg-white p-2 text-base sm:text-sm" /></label>
                      <button type="submit" disabled={reviewSending} className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white disabled:opacity-50 sm:col-span-2 sm:justify-self-start">{reviewSending ? 'Отправка…' : 'Отправить на проверку'}</button>
                      {reviewMessage && <p role="status" className="text-xs font-semibold text-emerald-700 sm:col-span-2">{reviewMessage}</p>}
                    </form>
                  </div>
                )}
              </section>

            <section id="related-products" className="scroll-mt-24 border-t border-slate-200 px-1.5 pb-6 pt-4 sm:px-6 sm:pb-8" aria-label={t('similarProducts')}>
              <h3 className="mb-3 px-1.5 text-base font-extrabold text-slate-900 sm:px-0 sm:text-lg">
                {t('relatedProductsTitle')}
              </h3>
              <div className="grid grid-cols-2 gap-1 sm:grid-cols-3 sm:gap-2 md:grid-cols-4 2xl:grid-cols-5">
                {relatedLoading
                  ? Array.from({ length: 4 }, (_, index) => (
                      <div key={`related-skeleton-${index}`} className="animate-pulse overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="aspect-square bg-slate-200" />
                        <div className="space-y-2 p-3">
                          <div className="h-3 w-4/5 rounded bg-slate-200" />
                          <div className="h-3 w-2/5 rounded bg-slate-200" />
                          <div className="h-5 w-1/2 rounded bg-slate-200" />
                        </div>
                      </div>
                    ))
                  : relatedProducts.map((related) => (
                      <ProductCard key={related.id} product={related} onSelect={onSelectRelatedProduct} />
                    ))}
              </div>
              {!relatedLoading && relatedProducts.length === 0 && (
                <p className="px-1.5 text-xs text-slate-500">
                  {t('similarNotFound')}
                </p>
              )}
            </section>

        <div className="sticky bottom-0 z-20 mt-auto space-y-2 border-t border-slate-200/80 bg-white/95 px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur sm:hidden">
          {renderActionBar()}
        </div>

      </div>
    </div>
    <OrderVariantSheet
      open={isOrderSheetOpen}
      title={product.title}
      variants={variants}
      initialVariantId={activeVariant?.id}
      initialQuantity={selectedQuantity}
      fallbackImage={product.main_image}
      colorImages={colorImages}
      stockLimited={product.delivery_type === 'stock'}
      onClose={() => setIsOrderSheetOpen(false)}
      onConfirm={confirmOrder}
    />
    {isPhotoZoomed && currentMedia?.type !== 'video' && (
      <div
        className="fixed inset-0 z-[70] flex items-center justify-center bg-black/95 p-3 sm:p-8"
        role="dialog"
        aria-modal="true"
        aria-label={t('zoomPhoto')}
        onClick={(event) => {
          if (event.target === event.currentTarget) closePhotoZoom();
        }}
        onTouchStart={(event) => {
          const touch = event.touches[0];
          zoomTouchStart.current = { x: touch.clientX, y: touch.clientY };
          zoomPanLast.current = { x: touch.clientX, y: touch.clientY };
        }}
        onTouchMove={(event) => {
          // While zoomed in, dragging pans the photo instead of switching it.
          const last = zoomPanLast.current;
          if (!zoomFocus || !last) return;
          const touch = event.touches[0];
          const dx = ((touch.clientX - last.x) / window.innerWidth) * 100;
          const dy = ((touch.clientY - last.y) / window.innerHeight) * 100;
          zoomPanLast.current = { x: touch.clientX, y: touch.clientY };
          setZoomFocus((focus) => focus && {
            x: Math.min(100, Math.max(0, focus.x - dx)),
            y: Math.min(100, Math.max(0, focus.y - dy)),
          });
        }}
        onTouchEnd={(event) => {
          const start = zoomTouchStart.current;
          zoomTouchStart.current = null;
          zoomPanLast.current = null;
          if (!start || zoomFocus) return;
          const touch = event.changedTouches[0];
          const deltaX = touch.clientX - start.x;
          const deltaY = touch.clientY - start.y;
          if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY)) {
            moveZoomedPhoto(deltaX < 0 ? 1 : -1);
          }
        }}
      >
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            closePhotoZoom();
          }}
          aria-label={t('close')}
          className="absolute right-3 top-[max(0.75rem,env(safe-area-inset-top))] rounded-full bg-white/15 p-3 text-white hover:bg-white/25"
        >
          <X className="h-5 w-5" />
        </button>
        <img
          src={currentMedia?.src || currentImage}
          alt={product.title}
          referrerPolicy="no-referrer"
          draggable={false}
          onClick={(event) => {
            event.stopPropagation();
            // Pinch zoom is off site-wide, so a tap zooms the photo 2.5x around the tapped point.
            if (zoomFocus) { setZoomFocus(null); return; }
            const rect = event.currentTarget.getBoundingClientRect();
            setZoomFocus({
              x: ((event.clientX - rect.left) / rect.width) * 100,
              y: ((event.clientY - rect.top) / rect.height) * 100,
            });
          }}
          style={zoomFocus ? { transform: 'scale(2.5)', transformOrigin: `${zoomFocus.x}% ${zoomFocus.y}%` } : undefined}
          className={`max-h-full max-w-full select-none object-contain transition-transform duration-200 ${zoomFocus ? 'cursor-zoom-out' : 'cursor-zoom-in'}`}
        />
        {allGalleryImages.length > 1 && (
          <>
            <button type="button" onClick={() => moveZoomedPhoto(-1)} aria-label={t('previousPhoto')}
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/20 p-2.5 text-white hover:bg-white/30">
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button type="button" onClick={() => moveZoomedPhoto(1)} aria-label={t('nextPhoto')}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/20 p-2.5 text-white hover:bg-white/30">
              <ChevronRight className="h-6 w-6" />
            </button>
            <span className="absolute bottom-4 rounded-full bg-white/20 px-3 py-1 text-sm text-white" aria-live="polite">
              {Math.max(allGalleryImages.indexOf(currentMedia?.src || currentImage), 0) + 1} / {allGalleryImages.length}
            </span>
          </>
        )}
      </div>
    )}
    </>
  );
};
