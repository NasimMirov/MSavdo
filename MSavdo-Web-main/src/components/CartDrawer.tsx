import React, { useEffect, useRef, useState } from 'react';
import { CartItem, Product } from '../types';
import { X, Trash2, Plus, Minus, Send, ShoppingBasket, ShieldCheck, Truck, Tag, ChevronDown, Info } from 'lucide-react';
import { apiFetch } from '../api';
import { useI18n } from '../i18n';
import type { PromotionResult } from '../utils/promotions';
import { MAX_CART_QUANTITY } from '../utils/cart';
import { orderableVariants } from '../utils/productVariants';
import { useModalA11y } from '../hooks/useModalA11y';

type Quote = PromotionResult & {
  fingerprint: string;
  original_subtotal: number;
  product_discount: number;
  items: Array<{ variant_id: number; variant_sku: string; title: string; color: string; size: string; quantity: number; price_tjs: number; original_price_tjs: number; quantity_discount_min: number; quantity_discount_percent: number; delivery_type: string }>;
};

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  products: Product[];
  onUpdateQuantity: (id: string, delta: number) => void;
  onAddVariant: (itemId: string, variant: NonNullable<Product['variants']>[number]) => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
  cartStorageError: boolean;
  removedItem: CartItem | null;
  onRestoreItem: () => void;
  onOpenRules: () => void;
  whatsappPhone?: string;
}

function pluralIndexRu(n: number) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return 0;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 1;
  return 2;
}

const CUSTOMER_STORAGE_KEY = 'msavdo.customer';
type SavedCustomer = { name: string; phone: string; address: string };

function readSavedCustomer(): SavedCustomer {
  const empty = { name: '', phone: '', address: '' };
  try {
    const raw = JSON.parse(localStorage.getItem(CUSTOMER_STORAGE_KEY) || 'null');
    if (!raw || typeof raw !== 'object') return empty;
    const pick = (value: unknown, max: number) => (typeof value === 'string' ? value.slice(0, max) : '');
    return { name: pick(raw.name, 80), phone: pick(raw.phone, 24), address: pick(raw.address, 200) };
  } catch {
    return empty;
  }
}

function saveCustomer(customer: SavedCustomer) {
  try {
    localStorage.setItem(CUSTOMER_STORAGE_KEY, JSON.stringify(customer));
  } catch {
    // Private mode or full storage: the order still goes through.
  }
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  products,
  onUpdateQuantity,
  onAddVariant,
  onRemoveItem,
  onClearCart,
  cartStorageError,
  removedItem,
  onRestoreItem,
  onOpenRules,
  whatsappPhone = '992444431',
}) => {
  const { t, language } = useI18n();
  const [agreedWithRules, setAgreedWithRules] = useState(false);
  // Repeat customers should not retype their contacts: keep them on this device only.
  const [savedCustomer] = useState(readSavedCustomer);
  const [customerName, setCustomerName] = useState(savedCustomer.name);
  const [customerPhone, setCustomerPhone] = useState(savedCustomer.phone);
  const [customerAddress, setCustomerAddress] = useState(savedCustomer.address);
  const [promoOpen, setPromoOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  // The cart is mounted only while open; Escape is ignored while the order is being sent.
  useModalA11y(true, onClose, { closeOnEscape: !isSubmitting });
  const submittingRef = useRef(false);
  const [phoneError, setPhoneError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [quote, setQuote] = useState<Quote | null>(null);
  const [quotedKey, setQuotedKey] = useState('');
  const [quoteError, setQuoteError] = useState('');
  const [quoteRetry, setQuoteRetry] = useState(0);
  const [offers, setOffers] = useState<Array<{ id: number; title: string }>>([]);
  const [offersError, setOffersError] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const cartKey = JSON.stringify(items.map((item) => ({ product_id: item.product_id, variant_id: item.variant_id, quantity: item.quantity })));
  useEffect(() => {
    if (!isOpen || !items.length) { setQuote(null); return; }
    const controller = new AbortController();
    setQuote(null); setQuoteError('');
    const timer = setTimeout(async () => {
      try {
        const response = await apiFetch('/api/order-quote', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items: JSON.parse(cartKey), code: promoCode.trim() }),
          signal: controller.signal,
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || `HTTP ${response.status}`);
        setQuote(data); setQuotedKey(`${cartKey}\n${promoCode}`);
      } catch (error) {
        if (!controller.signal.aborted) setQuoteError(error instanceof Error ? error.message : 'Не удалось рассчитать заказ.');
      }
    }, 250);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [cartKey, promoCode, isOpen, quoteRetry]);
  useEffect(() => {
    if (!isOpen) return;
    const controller = new AbortController();
    apiFetch('/api/promotions', { signal: controller.signal }).then(async (response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      setOffers(data.promotions); setOffersError('');
    }).catch((error) => { if (!controller.signal.aborted) setOffersError(error instanceof Error ? error.message : 'Ошибка загрузки акций'); });
    return () => controller.abort();
  }, [isOpen]);

  const copy = {
    ru: {
      total: 'ИТОГО К ОПЛАТЕ',
      greeting: 'Ассаламу Алайкум!',
      deliveryOrder: 'Доставка: 12–35 дней',
      deliveryStock: 'Доставка: в наличии на складе, 1 день',
      standard: 'Стандарт',
      oneSize: 'Единый размер',
      customer: 'Клиент',
      phone: 'Телефон',
      address: 'Адрес',
      deliveryTitle: 'СРОК ДОСТАВКИ: ОТ 12 ДО 35 ДНЕЙ',
      deliveryQuestion: 'Вы согласны с ориентировочным сроком доставки?',
      deliveryDescription: 'Доставку из Китая до пункта приёма M.Savdo выполняют наши карго-партнёры. В редких случаях возможны задержки по независящим от M.Savdo причинам.',
      detailsLabel: 'Контактные данные для связи по заказу:',
      namePlaceholder: 'Ваше имя',
      phonePlaceholder: '+992 00 000 0000',
      addressPlaceholder: 'Адрес доставки (необязательно)',
      phoneRequired: 'Укажите номер телефона.',
      phoneInvalid: 'Введите корректный номер: от 7 до 15 цифр.',
      orderFailed: 'Не удалось сохранить заказ. Попробуйте ещё раз.',
      orderUnknown: 'Связь прервалась. Заказ мог сохраниться: перед повтором уточните у менеджера, чтобы не создать дубликат.',
      cancel: 'Отмена',
      confirm: 'ПОДТВЕРДИТЬ И ПЕРЕЙТИ В WHATSAPP',
      submitting: 'Регистрация…',
      deliveryTime: 'Срок доставки:',
      preOrderTime: 'доставка 12–35 дней',
      stockTime: 'в наличии · 1 день',
      agreeRequired: 'Отметьте согласие для активации кнопки заказа',
      clearCart: 'Очистить корзину',
      manager: 'Менеджер',
      chooseVariant: 'Цвет / размер',
      addVariantHint: 'Выберите ещё один вариант — он добавится отдельной позицией.',
      orderLabel: 'Заказ',
    },
    tg: {
      total: 'ҲАМАГӢ БАРОИ ПАРДОХТ',
      greeting: 'Ассаламу Алайкум!',
      deliveryOrder: 'Расонидан: 12–35 рӯз',
      deliveryStock: 'Расонидан: дар анбор, 1 рӯз',
      standard: 'Стандарт',
      oneSize: 'Андозаи ягона',
      customer: 'Муштарӣ',
      phone: 'Телефон',
      address: 'Суроға',
      deliveryTitle: 'МУҲЛАТИ РАСОНИДАН: АЗ 12 ТО 35 РӮЗ',
      deliveryQuestion: 'Оё шумо бо муҳлати тахминии расонидан розӣ ҳастед?',
      deliveryDescription: 'Расонидани мол аз Чин то нуқтаи қабули M.Savdo аз ҷониби ширкатҳои каргои ҳамкор анҷом дода мешавад. Дар ҳолатҳои кам бо сабабҳои ба M.Savdo вобаста набуда таъхир мешавад.',
      detailsLabel: 'Маълумоти тамос барои фармоиш:',
      namePlaceholder: 'Номи шумо',
      phonePlaceholder: '+992 00 000 0000',
      addressPlaceholder: 'Суроғаи расонидан (ихтиёрӣ)',
      phoneRequired: 'Рақами телефонро ворид кунед.',
      phoneInvalid: 'Рақами дурустро ворид кунед: аз 7 то 15 рақам.',
      orderFailed: 'Фармоиш сабт нашуд. Дубора кӯшиш кунед.',
      orderUnknown: 'Алоқа қатъ шуд. Фармоиш метавонад сабт шуда бошад: пеш аз такрор аз мудир пурсед, то фармоиш такрор нашавад.',
      cancel: 'Бекор кардан',
      confirm: 'ТАСДИҚ ВА ГУЗАШТАН БА WHATSAPP',
      submitting: 'Сабт шуда истодааст…',
      deliveryTime: 'Муҳлати расонидан:',
      preOrderTime: 'расонидан 12–35 рӯз',
      stockTime: 'дар анбор · 1 рӯз',
      agreeRequired: 'Барои фармоиш розигиро тасдиқ кунед',
      clearCart: 'Холӣ кардани сабад',
      manager: 'Менеҷер',
      chooseVariant: 'Ранг / андоза',
      addVariantHint: 'Варианти дигарро интихоб кунед — он ҳамчун мавқеи алоҳида илова мешавад.',
      orderLabel: 'Фармоиш',
    },
    en: {
      total: 'TOTAL',
      greeting: 'Ассаламу Алайкум!',
      deliveryOrder: 'Delivery: 12–35 days',
      deliveryStock: 'Delivery: in stock, 1 day',
      standard: 'Standard',
      oneSize: 'One size',
      customer: 'Customer',
      phone: 'Phone',
      address: 'Address',
      deliveryTitle: 'ESTIMATED DELIVERY: 12–35 DAYS',
      deliveryQuestion: 'Do you agree to the estimated delivery time?',
      deliveryDescription: 'Our cargo partners transport items from China to the M.Savdo receiving point. Rare delays may occur for reasons beyond M.Savdo’s control.',
      detailsLabel: 'Contact details for your order:',
      namePlaceholder: 'Your name',
      phonePlaceholder: '+992 00 000 0000',
      addressPlaceholder: 'Delivery address (optional)',
      phoneRequired: 'Enter your phone number.',
      phoneInvalid: 'Enter a valid number with 7–15 digits.',
      orderFailed: 'Could not save your order. Please try again.',
      orderUnknown: 'The connection was lost and the order may have been saved. Check with the manager before retrying to avoid a duplicate.',
      cancel: 'Cancel',
      confirm: 'CONFIRM AND CONTINUE TO WHATSAPP',
      submitting: 'Saving…',
      deliveryTime: 'Delivery time:',
      preOrderTime: 'delivery in 12–35 days',
      stockTime: 'in stock · 1 day',
      agreeRequired: 'Accept the rules to enable checkout',
      clearCart: 'Clear cart',
      manager: 'Manager',
      chooseVariant: 'Color / size',
      addVariantHint: 'Choose another option to add it as a separate item.',
      orderLabel: 'Order',
    },
  }[language];

  if (!isOpen) return null;

  const validQuote = quotedKey === `${cartKey}\n${promoCode}` ? quote : null;
  const totalSum = validQuote?.total;

  // Проверка: есть ли товары с доставкой из Китая за 12–35 дней.
  const hasPreOrderItems = items.some((item) => item.delivery_type !== 'stock');
  const phoneDigits = customerPhone.replace(/\D/g, '');
  const isPhoneValid = /^[+()\d\s.-]+$/.test(customerPhone.trim())
    && phoneDigits.length >= 7
    && phoneDigits.length <= 15;

  const executeCheckout = async () => {
    if (submittingRef.current || !agreedWithRules || items.length === 0) return;
    if (!validQuote) { setSubmitError('Дождитесь расчёта заказа.'); return; }
    if (!customerPhone.trim()) {
      setPhoneError(copy.phoneRequired);
      return;
    }
    if (!isPhoneValid) {
      setPhoneError(copy.phoneInvalid);
      return;
    }
    setSubmitError('');
    submittingRef.current = true;
    setIsSubmitting(true);
    let orderNumber = '';
    let confirmedQuote: Quote = validQuote;
    let definiteFailure = false;

    try {
      const res = await apiFetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: customerName.trim() || 'Клиент WhatsApp',
          customer_phone: customerPhone.trim(),
          customer_address: customerAddress.trim(),
          total_amount: validQuote.total,
          quote_fingerprint: validQuote.fingerprint,
          promotion_code: promoCode.trim(),
          delivery_type: hasPreOrderItems ? 'order' : 'stock',
          items: items.map((i) => ({
            product_id: i.product_id,
            variant_id: i.variant_id,
            base_sku: i.base_sku,
            variant_sku: i.variant_sku,
            title: i.title,
            color: i.color,
            size: i.size,
            price_tjs: i.price_tjs,
            image: i.image,
            quantity: i.quantity,
          })),
        }),
      });
      if (!res.ok) {
        definiteFailure = res.status >= 400 && res.status < 500 && res.status !== 408;
        if (!definiteFailure) throw new Error(`HTTP ${res.status}`);
        let data;
        try {
          data = await res.json();
        } catch (error) {
          console.error('[Order Checkout] Invalid error response:', error);
          throw new Error(copy.orderFailed);
        }
        if (res.status === 409 && data?.quote) {
          setQuote(null);
          setQuotedKey('');
          setQuoteRetry((value) => value + 1);
        }
        throw new Error(typeof data?.error === 'string' && data.error ? data.error : copy.orderFailed);
      }
      const data = await res.json();
      if (typeof data?.order_number !== 'string' || !data.order_number) {
        throw new Error('Сервер не вернул номер заказа');
      }
      if (!data.quote || !Array.isArray(data.quote.items) || !Array.isArray(data.quote.applied)
        || !Number.isSafeInteger(data.quote.total)
        || data.quote.items.some((item: unknown) => !item || typeof item !== 'object'
          || typeof (item as Record<string, unknown>).title !== 'string'
          || !Number.isSafeInteger((item as Record<string, unknown>).quantity)
          || !Number.isSafeInteger((item as Record<string, unknown>).price_tjs))) {
        throw new Error('Сервер не вернул подтверждённый расчёт заказа');
      }
      orderNumber = data.order_number;
      confirmedQuote = {
        ...confirmedQuote,
        total: data.quote.total,
        items: data.quote.items.map((item: Quote['items'][number], index: number) => ({
          ...confirmedQuote.items[index],
          ...item,
        })),
        applied: data.quote.applied.map((offer: Quote['applied'][number]) => ({
          ...offer,
          code: confirmedQuote.applied.find((current) => current.title === offer.title)?.code || '',
        })),
      };
    } catch (error) {
      console.error('[Order Checkout Error]', error);
      setSubmitError(definiteFailure && error instanceof Error ? error.message : copy.orderUnknown);
      return;
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
    saveCustomer({ name: customerName.trim(), phone: customerPhone.trim(), address: customerAddress.trim() });

    const itemsText = confirmedQuote.items.map((item, index) => {
      const lineTotal = item.price_tjs * item.quantity;
      const options = [item.color, item.size].filter(
        (value) => value
          && value !== copy.standard
          && value !== copy.oneSize
          && value !== 'Стандарт'
          && value !== 'Standard'
          && value !== 'One Size',
      );
      return `${index + 1}. ${item.title}${options.length ? ` (${options.join(' / ')})` : ''}${item.variant_sku ? ` [${item.variant_sku}]` : ''} × ${item.quantity} — ${lineTotal} TJS`;
    }).join('\n\n');

    const customerDetails = [
      customerName ? `${copy.customer}: ${customerName}` : '',
      `${copy.phone}: ${customerPhone.trim()}`,
      customerAddress ? `${copy.address}: ${customerAddress}` : '',
    ].filter(Boolean).join('\n');

    const message = [
      copy.greeting,
      `${copy.orderLabel} #${orderNumber}`,
      customerDetails,
      itemsText,
      ...confirmedQuote.applied.map((offer) => `${offer.title}: −${offer.amount} TJS`),
      `${copy.total}: ${confirmedQuote.total} TJS`,
      confirmedQuote.items.some((item) => item.delivery_type !== 'stock') ? copy.deliveryOrder : copy.deliveryStock,
    ].filter(Boolean).join('\n');

    const cleanPhone = whatsappPhone.replace(/[^0-9]/g, '');
    const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
    window.location.href = waUrl;
  };

  const extra = {
    ru: {
      contactTitle: 'Куда прислать подтверждение',
      contactHint: 'Сохраним на этом устройстве, чтобы в следующий раз не вводить снова.',
      promoToggle: 'Есть промокод?',
      promoLabel: 'Промокод',
      promoInvalid: 'Промокод недействителен или условия не выполнены.',
      offers: 'Действующие акции',
      offersError: 'Не удалось загрузить акции',
      regular: 'Без скидок',
      productDiscount: 'Скидка на товары',
      calculating: 'Считаем итоговую сумму…',
      agreeStart: 'Согласен с ',
      agreeRules: 'правилами M.Savdo',
      agreeTail: hasPreOrderItems ? ' и сроком доставки 12–35 дней (возврат — на карту плательщика).' : ' (возврат — на карту плательщика).',
      deliveryNote: 'Товар везут наши карго-партнёры из Китая. Редкие задержки возможны по причинам, не зависящим от M.Savdo.',
      steps: 'Нажмите кнопку — заказ сохранится, и откроется WhatsApp с готовым сообщением менеджеру.',
      items: (n: number) => `${n} ${['товар', 'товара', 'товаров'][pluralIndexRu(n)]}`,
    },
    tg: {
      contactTitle: 'Тасдиқро ба куҷо фиристем',
      contactHint: 'Дар ҳамин дастгоҳ нигоҳ медорем, то бори дигар аз нав ворид накунед.',
      promoToggle: 'Рамзи тахфиф доред?',
      promoLabel: 'Рамзи тахфиф',
      promoInvalid: 'Рамз нодуруст аст ё шартҳо иҷро нашудаанд.',
      offers: 'Аксияҳои амалкунанда',
      offersError: 'Аксияҳо бор нашуданд',
      regular: 'Бе тахфиф',
      productDiscount: 'Тахфифи молҳо',
      calculating: 'Маблағи ниҳоӣ ҳисоб мешавад…',
      agreeStart: 'Ман бо ',
      agreeRules: 'қоидаҳои M.Savdo',
      agreeTail: hasPreOrderItems ? ' ва муҳлати расонидани 12–35 рӯз розӣ ҳастам (баргардонидан — ба корти пардохткунанда).' : ' розӣ ҳастам (баргардонидан — ба корти пардохткунанда).',
      deliveryNote: 'Молро ширкатҳои каргои ҳамкор аз Чин меоранд. Таъхири кам бо сабабҳои ба M.Savdo вобаста набуда имконпазир аст.',
      steps: 'Тугмаро пахш кунед — фармоиш сабт мешавад ва WhatsApp бо паёми тайёр ба менеҷер кушода мешавад.',
      items: (n: number) => `${n} мол`,
    },
    en: {
      contactTitle: 'Where to send the confirmation',
      contactHint: 'Saved on this device so you don’t have to type it again.',
      promoToggle: 'Have a promo code?',
      promoLabel: 'Promo code',
      promoInvalid: 'The code is invalid or its conditions are not met.',
      offers: 'Current offers',
      offersError: 'Could not load offers',
      regular: 'Regular total',
      productDiscount: 'Product discount',
      calculating: 'Calculating your total…',
      agreeStart: 'I agree to the ',
      agreeRules: 'M.Savdo rules',
      agreeTail: hasPreOrderItems ? ' and the 12–35 day delivery time (refunds go to the paying card).' : ' (refunds go to the paying card).',
      deliveryNote: 'Our cargo partners bring items from China. Rare delays can happen for reasons outside M.Savdo’s control.',
      steps: 'Tap the button: your order is saved and WhatsApp opens with a ready message to the manager.',
      items: (n: number) => `${n} ${n === 1 ? 'item' : 'items'}`,
    },
  }[language];

  const promoInvalid = Boolean(validQuote && promoCode.trim() && !validQuote.code_applied);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  // The first unmet requirement is shown under the button, so it is never a mystery why it is disabled.
  const blocker = quoteError
    ? quoteError
    : !validQuote
      ? extra.calculating
      : promoInvalid
        ? extra.promoInvalid
        : !customerPhone.trim()
          ? copy.phoneRequired
          : !isPhoneValid
            ? copy.phoneInvalid
            : !agreedWithRules
              ? copy.agreeRequired
              : '';
  const fieldClass = 'w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-base text-slate-900 outline-none sm:text-sm transition placeholder:text-slate-400 focus:border-[#e2ac1c] focus:ring-2 focus:ring-[#f4c542]/40';

  return (
    <div className="anim-fade fixed inset-0 z-50 flex justify-end overflow-hidden bg-black/55 backdrop-blur-[2px]"
      onClick={() => { if (!isSubmitting) onClose(); }}>
      <aside role="dialog" aria-modal="true" aria-labelledby="cart-title" onClick={(event) => event.stopPropagation()}
        className="glass-strong anim-sheet-right flex h-[100dvh] w-[min(100%,28rem)] flex-col shadow-[-24px_0_60px_-24px_rgba(0,0,0,0.6)] sm:border-l sm:border-[#f4c542]/40">

        {/* Шапка корзины: чёрная полоса с жёлтым акцентом, как логотип */}
        <header className="flex shrink-0 items-center justify-between gap-3 bg-black px-4 pb-3.5 pt-[max(0.875rem,env(safe-area-inset-top))] text-white">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f4c542] text-black">
              <ShoppingBasket className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <h2 id="cart-title" className="truncate text-base font-extrabold leading-tight text-white">{t('cartTitle')}</h2>
              <p className="text-xs text-[#f4c542]">{extra.items(itemCount)}</p>
            </div>
          </div>
          <button type="button" onClick={onClose} disabled={isSubmitting} aria-label={t('close')}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/20 text-white/80 transition hover:border-[#f4c542] hover:text-[#f4c542] disabled:opacity-40">
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {cartStorageError && <p role="alert" className="m-4 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs font-semibold text-amber-900">{t('cartStorageError')}</p>}
          {removedItem && (
            <div role="status" className="anim-rise mx-4 mt-4 flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-700">
              <span className="min-w-0">{t('cartItemRemoved')} <strong className="break-words">{removedItem.title}</strong></span>
              <button type="button" onClick={onRestoreItem} className="min-h-10 shrink-0 rounded-lg bg-black px-3 font-bold text-[#f4c542]">{t('undo')}</button>
            </div>
          )}

          {items.length === 0 ? (
            <div className="anim-rise flex flex-col items-center px-6 py-24 text-center">
              <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[#f4c542]/20 text-[#b98a0f]">
                <ShoppingBasket className="h-10 w-10" />
              </span>
              <p className="mt-5 text-base font-bold text-slate-900">{t('cartEmpty')}</p>
              <p className="mt-1.5 max-w-xs text-sm text-slate-500">{t('cartEmptyHint')}</p>
              <button type="button" onClick={onClose}
                className="mt-6 min-h-11 rounded-xl bg-black px-6 text-sm font-bold text-[#f4c542] transition hover:brightness-125">
                {t('close')}
              </button>
            </div>
          ) : (
            <>
              <ul className="space-y-2.5 p-4">
                {items.map((item, index) => {
                  const productVariants = orderableVariants(products.find((product) => product.id === item.product_id)?.variants
                    || item.variants
                    || []);
                  const quoteItem = validQuote?.items.find((quoted) => quoted.variant_id === item.variant_id);
                  const currentPrice = quoteItem?.price_tjs ?? item.price_tjs;
                  const currentOriginalPrice = quoteItem?.original_price_tjs ?? item.original_price_tjs ?? item.price_tjs;
                  const displayColor = quoteItem?.color ?? item.color;
                  const displaySize = quoteItem?.size ?? item.size;
                  const variantChanged = Boolean(quoteItem && (quoteItem.color !== item.color || quoteItem.size !== item.size));
                  const showColor = displayColor && displayColor !== 'Стандарт';
                  const showSize = displaySize && displaySize !== 'One Size';
                  return (
                    <li key={item.id} style={{ animationDelay: `${Math.min(index, 6) * 45}ms` }}
                      className="anim-rise flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-white/80 p-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                      {item.image ? (
                        <img src={item.image} alt={item.title} referrerPolicy="no-referrer" loading="lazy"
                          className="h-20 w-20 shrink-0 rounded-xl border border-slate-100 bg-white object-contain" />
                      ) : (
                        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-center text-[10px] text-slate-500">{t('noPhoto')}</div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="line-clamp-2 text-[13px] font-semibold leading-snug text-slate-900">{item.title}</h4>
                          <button type="button" onClick={() => onRemoveItem(item.id)} aria-label={t('removeCartItem')}
                            className="-mr-2 -mt-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-500 transition hover:bg-red-50 hover:text-red-600">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        {(showColor || showSize) && (
                          <div className="mt-0.5 flex flex-wrap gap-x-2 text-[11px] text-slate-500">
                            {showColor && <span>{t('color')} <strong className="text-slate-700">{displayColor}</strong></span>}
                            {showSize && <span>{t('size')} <strong className="text-slate-700">{displaySize}</strong></span>}
                          </div>
                        )}
                        {variantChanged && <p role="status" className="mt-1 text-[11px] font-semibold text-amber-700">{t('cartVariantUpdated')}</p>}

                        {productVariants.length > 1 && (
                          <label className="mt-2 block">
                            <span className="sr-only">{copy.chooseVariant}</span>
                            <select
                              value={item.variant_sku}
                              onChange={(event) => {
                                const variant = productVariants.find((candidate) => candidate.variant_sku === event.target.value);
                                if (variant) onAddVariant(item.id, variant);
                              }}
                              title={copy.addVariantHint}
                              className="min-h-10 w-full rounded-lg border border-slate-200 bg-white px-2 text-base font-medium text-slate-700 sm:text-xs"
                            >
                              {productVariants.map((variant) => (
                                <option key={variant.variant_sku} value={variant.variant_sku}>
                                  {[variant.color, variant.size].filter(Boolean).join(' / ')} · {variant.price_tjs} TJS
                                </option>
                              ))}
                            </select>
                          </label>
                        )}

                        {(quoteItem?.quantity_discount_percent || 0) > 0 && (
                          <div className="mt-1 text-[11px] font-semibold text-emerald-700">
                            −{quoteItem?.quantity_discount_percent}% · {quoteItem?.quantity_discount_min}+
                          </div>
                        )}

                        <div className="mt-2 flex items-center justify-between gap-2">
                          <div className="flex items-center rounded-full border border-slate-200 bg-slate-50">
                            <button type="button" onClick={() => onUpdateQuantity(item.id, -1)} aria-label={t('decreaseQuantity')}
                              className="flex h-10 w-10 items-center justify-center rounded-full text-slate-700 transition hover:bg-slate-200">
                              <Minus className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <span className="min-w-6 text-center text-sm font-bold tabular-nums text-slate-900" aria-live="polite">{item.quantity}</span>
                            <button type="button" onClick={() => onUpdateQuantity(item.id, 1)} disabled={item.quantity >= MAX_CART_QUANTITY} aria-label={t('increaseQuantity')}
                              className="flex h-10 w-10 items-center justify-center rounded-full text-slate-700 transition hover:bg-slate-200 disabled:opacity-40">
                              <Plus className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                          <div className="text-right leading-tight">
                            {currentOriginalPrice > currentPrice && (
                              <div className="text-[11px] text-slate-500 line-through tabular-nums">{currentOriginalPrice * item.quantity} TJS</div>
                            )}
                            <div className={`text-sm font-extrabold tabular-nums ${currentPrice < currentOriginalPrice ? 'product-sale-price' : 'text-slate-900 price-text'}`}>
                              {currentPrice * item.quantity} TJS
                            </div>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="space-y-4 px-4 pb-4">
                {/* Акции и промокод: промокод свёрнут, чтобы не отвлекать */}
                {offers.length > 0 && (
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50/90 p-3 text-xs text-emerald-900">
                    <p className="font-bold">{extra.offers}</p>
                    <ul className="mt-1 space-y-0.5">{offers.map((offer) => <li key={offer.id}>{offer.title}</li>)}</ul>
                  </div>
                )}
                {offersError && <p className="text-xs text-amber-700">{extra.offersError}</p>}
                <div>
                  <button type="button" onClick={() => setPromoOpen((open) => !open)} aria-expanded={promoOpen || Boolean(promoCode)}
                    className="flex min-h-11 items-center gap-1.5 text-xs font-semibold text-slate-600 transition hover:text-slate-900">
                    <Tag className="h-3.5 w-3.5" />{extra.promoToggle}
                    <ChevronDown className={`h-3.5 w-3.5 transition ${promoOpen || promoCode ? 'rotate-180' : ''}`} />
                  </button>
                  {(promoOpen || promoCode) && (
                    <label className="anim-rise mt-2 block">
                      <span className="sr-only">{extra.promoLabel}</span>
                      <input className={`${fieldClass} font-mono uppercase`} maxLength={40} value={promoCode} placeholder={extra.promoLabel}
                        autoCapitalize="characters" onChange={(event) => setPromoCode(event.target.value)} />
                    </label>
                  )}
                  {promoInvalid && <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">{extra.promoInvalid}</p>}
                </div>

                {/* Контакты прямо в корзине: один шаг вместо модального окна */}
                <section aria-labelledby="cart-contact" className="space-y-2 rounded-2xl border border-slate-200/80 bg-white/80 p-3.5">
                  <h3 id="cart-contact" className="text-sm font-bold text-slate-900">{extra.contactTitle}</h3>
                  <input type="tel" required inputMode="tel" autoComplete="tel" placeholder={copy.phonePlaceholder} aria-label={copy.phone}
                    value={customerPhone}
                    onFocus={() => { if (!customerPhone) setCustomerPhone('+992 '); }}
                    onBlur={() => { if (customerPhone.trim() === '+992') setCustomerPhone(''); }}
                    onChange={(event) => { setCustomerPhone(event.target.value); setPhoneError(''); }}
                    className={`${fieldClass} font-mono ${phoneError ? 'border-red-400' : ''}`} />
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <input type="text" autoComplete="name" placeholder={copy.namePlaceholder} aria-label={copy.customer}
                      value={customerName} maxLength={80} onChange={(event) => setCustomerName(event.target.value)} className={fieldClass} />
                    <input type="text" autoComplete="street-address" placeholder={copy.addressPlaceholder} aria-label={copy.address}
                      value={customerAddress} maxLength={200} onChange={(event) => setCustomerAddress(event.target.value)} className={fieldClass} />
                  </div>
                  {phoneError && <p role="alert" className="text-xs font-semibold text-red-600">{phoneError}</p>}
                  <p className="text-[11px] text-slate-500">{extra.contactHint}</p>
                </section>

                <div className="flex items-start gap-2.5 rounded-2xl border border-[#f4c542]/60 bg-amber-50/90 p-3 text-xs text-slate-800">
                  <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#b98a0f]" />
                  <div>
                    <p><strong>{copy.deliveryTime}</strong> {hasPreOrderItems ? copy.preOrderTime : copy.stockTime}</p>
                    {hasPreOrderItems && <p className="mt-0.5 text-[11px] text-slate-600">{extra.deliveryNote}</p>}
                  </div>
                </div>

                <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-200/80 bg-white/80 p-3">
                  <input type="checkbox" checked={agreedWithRules} onChange={(event) => setAgreedWithRules(event.target.checked)}
                    className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-[#e2ac1c]" />
                  <span className="text-xs leading-relaxed text-slate-800">
                    {extra.agreeStart}
                    <button type="button" onClick={onOpenRules} className="font-semibold text-slate-900 underline decoration-[#e2ac1c] decoration-2 underline-offset-2">
                      {extra.agreeRules}
                    </button>
                    {extra.agreeTail}
                  </span>
                </label>

                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>{copy.manager}: +{whatsappPhone}</span>
                  <button type="button" onClick={() => setConfirmClear(true)} className="min-h-10 px-2 transition hover:text-red-600">{copy.clearCart}</button>
                </div>
                {confirmClear && (
                  <div role="alert" className="anim-rise rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-900">
                    <p className="font-semibold">{t('confirmClearCart')}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <button type="button" onClick={() => { onClearCart(); setConfirmClear(false); }} className="min-h-10 rounded-lg bg-red-700 px-3 font-bold text-white">{copy.clearCart}</button>
                      <button type="button" onClick={() => setConfirmClear(false)} className="min-h-10 rounded-lg border border-slate-300 bg-white px-3 font-semibold text-slate-800">{copy.cancel}</button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Итог и кнопка всегда на виду */}
        {items.length > 0 && (
          <footer className="cart-summary shrink-0 space-y-2.5 border-t border-slate-200/80 bg-white/90 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
            {validQuote && validQuote.original_subtotal > validQuote.total && (
              <div className="flex justify-between text-xs text-slate-500">
                <span>{extra.regular}</span><span className="line-through tabular-nums">{validQuote.original_subtotal} TJS</span>
              </div>
            )}
            {validQuote && validQuote.product_discount > 0 && (
              <div className="flex justify-between text-xs text-emerald-700"><span>{extra.productDiscount}</span><span className="tabular-nums">−{validQuote.product_discount} TJS</span></div>
            )}
            {validQuote?.applied.map((offer) => (
              <div key={offer.id} className="flex justify-between text-xs text-emerald-700"><span>{offer.title}</span><span className="tabular-nums">−{offer.amount} TJS</span></div>
            ))}
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-semibold text-slate-700">{t('totalToPay')}</span>
              <span className="price-text text-2xl font-black tabular-nums text-slate-950">{totalSum === undefined ? '…' : `${totalSum} TJS`}</span>
            </div>

            <button type="button" disabled={Boolean(blocker) || isSubmitting} onClick={executeCheckout}
              className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-black px-4 text-sm font-extrabold text-[#f4c542] shadow-[0_10px_24px_-12px_rgba(0,0,0,0.7)] transition hover:brightness-125 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 disabled:shadow-none">
              <Send className="h-4 w-4" />
              {isSubmitting ? copy.submitting : t('checkoutWhatsApp')}
            </button>
            {submitError ? (
              <p role="alert" className="text-center text-xs font-semibold text-red-600">{submitError}</p>
            ) : blocker ? (
              <p className="flex items-center justify-center gap-1.5 text-center text-[11px] font-medium text-slate-600">
                <Info className="h-3.5 w-3.5 shrink-0" />{blocker}
                {quoteError && (
                  <button type="button" onClick={() => setQuoteRetry((value) => value + 1)} className="ml-1 font-bold underline">{t('retry')}</button>
                )}
              </p>
            ) : (
              <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-slate-500">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />{extra.steps}
              </p>
            )}
          </footer>
        )}
      </aside>
    </div>
  );
};
