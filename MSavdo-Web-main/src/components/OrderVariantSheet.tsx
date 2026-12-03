import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Minus, Plus, X } from 'lucide-react';
import type { ProductVariant } from '../types';
import { useI18n } from '../i18n';
import { useModalA11y } from '../hooks/useModalA11y';
import { calculateQuantityDiscountedPriceTjs } from '../utils/pricing';

const HIDDEN_OPTION_NAMES = new Set(['', 'стандарт', 'standard', 'one size', 'onesize']);

/** "Красный · XL" without placeholder names like "Стандарт" or "One Size". */
export function variantOptionLabel(variant: Pick<ProductVariant, 'color' | 'size'>): string {
  return [variant.color, variant.size]
    .map((part) => (part || '').trim())
    .filter((part) => !HIDDEN_OPTION_NAMES.has(part.toLocaleLowerCase('ru')))
    .join(' · ');
}

interface OrderVariantSheetProps {
  open: boolean;
  title: string;
  variants: ProductVariant[];
  initialVariantId?: number;
  initialQuantity?: number;
  fallbackImage?: string;
  colorImages?: Record<string, string | undefined>;
  stockLimited?: boolean;
  onClose: () => void;
  onConfirm: (variant: ProductVariant, quantity: number) => void;
}

export const OrderVariantSheet: React.FC<OrderVariantSheetProps> = ({
  open,
  title,
  variants,
  initialVariantId,
  initialQuantity = 1,
  fallbackImage,
  colorImages = {},
  stockLimited = false,
  onClose,
  onConfirm,
}) => {
  const { t } = useI18n();
  const [variantId, setVariantId] = useState<number | undefined>(initialVariantId);
  const [quantity, setQuantity] = useState(initialQuantity);
  const selectedRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);

  useModalA11y(open, onClose);

  useEffect(() => {
    if (!open) return;
    setVariantId(initialVariantId ?? variants[0]?.id);
    setQuantity(Math.max(1, initialQuantity));
    // Let the sheet render first, then show the preselected option.
    const timer = window.setTimeout(() => {
      selectedRef.current?.scrollIntoView({ block: 'nearest' });
      (selectedRef.current || confirmRef.current)?.focus({ preventScroll: true });
    }, 30);
    return () => window.clearTimeout(timer);
  }, [open]);

  const selected = useMemo(
    () => variants.find((variant) => variant.id === variantId) || variants[0],
    [variants, variantId],
  );

  if (!open || !selected) return null;

  const maxQuantity = stockLimited && selected.stock > 0 ? Math.min(99, selected.stock) : 99;
  const safeQuantity = Math.min(quantity, maxQuantity);
  const unitPrice = calculateQuantityDiscountedPriceTjs(
    selected.price_tjs,
    safeQuantity,
    selected.quantity_discount_min || 0,
    selected.quantity_discount_percent || 0,
  );
  const total = unitPrice * safeQuantity;
  const imageFor = (variant: ProductVariant) => colorImages[variant.color] || variant.image_url || fallbackImage || '';

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-slate-950/60 backdrop-blur-sm anim-fade sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-variant-title"
        onClick={(event) => event.stopPropagation()}
        className="anim-rise flex max-h-[min(88dvh,720px)] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:max-w-lg sm:rounded-3xl"
      >
        <div className="mx-auto mt-2 h-1.5 w-10 shrink-0 rounded-full bg-slate-300 sm:hidden" aria-hidden="true" />
        <div className="flex shrink-0 items-start gap-3 border-b border-slate-100 px-4 pb-3 pt-2 sm:pt-4">
          <div className="min-w-0 flex-1">
            <h2 id="order-variant-title" className="text-base font-extrabold text-slate-900">{t('chooseOrderVariant')}</h2>
            <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">{title}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('close')}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-700 transition hover:bg-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div role="radiogroup" aria-labelledby="order-variant-title" className="min-h-0 flex-1 space-y-1.5 overflow-y-auto overscroll-contain px-3 py-3">
          {variants.length > 1 && <p className="px-1 pb-1 text-[11px] font-semibold text-slate-500">{t('orderVariantHint')}</p>}
          {variants.map((variant) => {
            const isSelected = variant.id === selected.id;
            const label = variantOptionLabel(variant) || t('standardOption');
            const original = variant.original_price_tjs ?? variant.price_tjs;
            const hasDiscount = original > variant.price_tjs;
            const image = imageFor(variant);
            return (
              <button
                key={variant.id}
                ref={isSelected ? selectedRef : undefined}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => setVariantId(variant.id)}
                className={`flex w-full items-center gap-3 rounded-2xl border p-2 text-left transition ${
                  isSelected
                    ? 'border-emerald-600 bg-emerald-50 ring-1 ring-emerald-600'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <span className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                  {image && <img src={image} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-3 text-[13px] font-bold leading-snug text-slate-900">{label}</span>
                  <span className="mt-0.5 block truncate font-mono text-[11px] text-slate-500">
                    {variant.variant_sku}
                    {stockLimited && variant.stock > 0 && <> · {variant.stock} {t('stockLeft')}</>}
                  </span>
                </span>
                <span className="flex shrink-0 flex-col items-end">
                  {hasDiscount && <span className="text-[11px] font-semibold text-slate-500 line-through">{original.toLocaleString('ru-RU')}</span>}
                  <span className={`text-sm font-extrabold ${hasDiscount ? 'product-sale-price' : 'text-slate-900'}`}>{variant.price_tjs.toLocaleString('ru-RU')} TJS</span>
                </span>
                <span
                  aria-hidden="true"
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${isSelected ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-300'}`}
                >
                  {isSelected && <Check className="h-3 w-3" strokeWidth={3} />}
                </span>
              </button>
            );
          })}
        </div>

        <div className="shrink-0 space-y-2 border-t border-slate-100 bg-white px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-bold text-slate-700">{t('quantity')}</span>
            <div className="flex items-center rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => setQuantity((value) => Math.max(1, Math.min(value, maxQuantity) - 1))}
                disabled={safeQuantity <= 1}
                aria-label={t('decreaseQuantity')}
                className="flex h-10 w-10 items-center justify-center rounded-l-xl text-slate-700 transition hover:bg-slate-100 disabled:opacity-40"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-8 text-center text-sm font-bold text-slate-900" aria-live="polite">{safeQuantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((value) => Math.min(maxQuantity, value + 1))}
                disabled={safeQuantity >= maxQuantity}
                aria-label={t('increaseQuantity')}
                className="flex h-10 w-10 items-center justify-center rounded-r-xl text-slate-700 transition hover:bg-slate-100 disabled:opacity-40"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>
          <button
            ref={confirmRef}
            type="button"
            onClick={() => onConfirm(selected, safeQuantity)}
            className="min-h-12 w-full rounded-xl bg-[#f4c542] px-4 text-sm font-extrabold text-slate-950 shadow-sm transition hover:bg-[#eabd32] active:scale-[0.98]"
          >
            {t('confirmOrder')} · {total.toLocaleString('ru-RU')} TJS
          </button>
        </div>
      </div>
    </div>
  );
};
