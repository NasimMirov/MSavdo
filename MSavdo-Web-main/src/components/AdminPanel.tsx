import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Product, ProductVariant, Category, Order } from '../types';
import { 
  AlertTriangle, 
  Lock, 
  LogOut, 
  ExternalLink, 
  Edit3, 
  Trash2, 
  RefreshCw, 
  Sparkles, 
  Scale, 
  Settings, 
  Layers, 
  ArrowLeft,
  Check,
  Save,
  Plus,
  FileCode,
  DollarSign,
  Truck,
  Clock,
  Video,
  Search,
  Upload,
  Clipboard,
  Image as ImageIcon,
  Sliders,
  Eye,
  CheckCircle2,
  Copy,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  List,
  Filter,
  X,
  Code2,
  Package,
  Phone,
  MessageSquare,
  Percent,
  Star,
  Instagram,
  MoreHorizontal,
  ChevronRight,
} from 'lucide-react';
import './adminMobile.css';
import { ImportProductModal } from './ImportProductModal';
import { ExportCodeModal } from './ExportCodeModal';
import { PromotionsAdmin } from './PromotionsAdmin';
import { ProductDiscountsAdmin } from './ProductDiscountsAdmin';
import { ProductReviewsAdmin } from './ProductReviewsAdmin';
import { ChatDispatcher } from './ChatDispatcher';
import { InstagramReelsAdmin } from './InstagramReelsAdmin';
import { apiFetch, apiUrl } from '../api';
import { IMPORT_CHANNEL } from '../utils/marketImport';
import { useI18n } from '../i18n';
import { COLOR_IMAGE_SPEC_PREFIX, extractProductColors, normalizeProductColor, removeProductColor } from '../utils/productDescription';
import { calculateManualVariantPrice } from '../utils/pricing';
import { checkLocalAi, proofreadDescriptionLocally, rankCategoriesLocally, suggestTitleLocally } from '../utils/localAi';
import { resolveManufacturer } from '../utils/manufacturer';
import { categoryRotationKey, mergeCategoryOptions, nextCategoryOption, similarCategoryOptions, toCategoryOption, type CategoryOption, type CategoryRotation } from '../utils/categoryRotation';
import { countProofreadSegments } from '../utils/descriptionProofread';
import { useBackButtonClose } from '../utils/historyLayers';

interface TelegramLoginResult {
  id_token?: string;
  error?: string;
}

interface TelegramLoginConfig {
  client_id: number;
  nonce: string;
}

interface VisitAnalytics {
  today: { visits_count: number; unique_visitors_count: number };
  all_time: { visits_count: number; unique_visitors_count: number };
  recent_visits: Array<{ visitor_id: string; device_info: string; visited_at: string }>;
  event_retention_days: number;
}

interface SearchAnalytics {
  total_searches: number;
  unique_queries: number;
  popular_queries: Array<{ query_text: string; searches_count: number; last_searched_at: string }>;
  queries: Array<{ query_text: string; searches_count: number; first_searched_at: string; last_searched_at: string; public_enabled: number; is_manual: number }>;
  has_more: boolean;
}

interface CustomerFeedback {
  id: number;
  product_wish: string;
  suggestion: string;
  error_report: string;
  created_at: string;
}

declare global {
  interface Window {
    Telegram?: {
      Login?: {
        init: (
          options: { client_id: number; scope: string[]; nonce: string; lang: string },
          callback?: (result: TelegramLoginResult) => void,
        ) => void;
        open: (callback?: (result: TelegramLoginResult) => void) => void;
      };
    };
  }
}

interface AdminPanelProps {
  onBack: () => void;
  onRefreshCatalog: () => void;
}

// Следующий шаг заказа для кнопки «в один тап» на карточке.
const ORDER_NEXT_STATUS: Record<string, { status: string; action: string } | undefined> = {
  new: { status: 'processing', action: 'Взять в работу' },
  processing: { status: 'ordered_china', action: 'Заказан в Китае' },
  ordered_china: { status: 'in_transit', action: 'Отправлен в Душанбе' },
  in_transit: { status: 'delivered', action: 'Выдан покупателю' },
};

const ORDER_STATUS_LABELS: Record<string, string> = {
  new: 'Новый',
  processing: 'В обработке',
  ordered_china: 'Заказан в Китае',
  in_transit: 'В пути',
  delivered: 'Выдан / Доставлен',
  cancelled: 'Отменён',
};

export const AdminPanel: React.FC<AdminPanelProps> = ({
  onBack,
  onRefreshCatalog,
}) => {
  const { t, language } = useI18n();
  // Авторизация
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isTelegramLoginReady, setIsTelegramLoginReady] = useState(false);
  const [telegramLoginNonce, setTelegramLoginNonce] = useState('');
  const adminFetch = (url: string, options: RequestInit = {}) => apiFetch(url, options);

  // Состояния админки
  const [activeTab, setActiveTab] = useState<'products' | 'orders' | 'chats' | 'visitors' | 'searches' | 'feedback' | 'reviews' | 'promotions' | 'discounts' | 'instagram_reels' | 'gemini_ai' | 'settings' | 'content'>('products');
  const [chatUnread, setChatUnread] = useState(0);
  // Unread chats badge while another tab is open; the dispatcher reports it itself while it is shown.
  useEffect(() => {
    if (!isAuthenticated || activeTab === 'chats') return;
    let cancelled = false;
    const load = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const response = await apiFetch('/api/admin/chats?status=open');
        if (!response.ok) return;
        const data = await response.json();
        if (!cancelled) setChatUnread(Number(data?.unread_total) || 0);
      } catch { /* offline: next tick */ }
    };
    void load();
    const timer = window.setInterval(load, 20_000);
    return () => { cancelled = true; window.clearInterval(timer); };
  }, [isAuthenticated, activeTab]);
  const [adminProducts, setAdminProducts] = useState<any[]>([]);
  const [adminProductsTotal, setAdminProductsTotal] = useState(0);
  const [adminProductsHasMore, setAdminProductsHasMore] = useState(false);
  const [isLoadingMoreProducts, setIsLoadingMoreProducts] = useState(false);
  const [adminProductWindowStart, setAdminProductWindowStart] = useState(0);
  const [adminStockCount, setAdminStockCount] = useState(0);
  const [adminDraftCount, setAdminDraftCount] = useState(0);
  const [adminVariantCount, setAdminVariantCount] = useState(0);
  const [deletedProducts, setDeletedProducts] = useState<Array<{ id: number; title: string; base_sku: string; deleted_at: string }>>([]);
  const [deletedProductsOpen, setDeletedProductsOpen] = useState(false);
  const [deletedProductsLoaded, setDeletedProductsLoaded] = useState(false);
  const [deletedProductsLoading, setDeletedProductsLoading] = useState(false);
  const [deletedProductsError, setDeletedProductsError] = useState('');
  const [restoringProductId, setRestoringProductId] = useState<number | null>(null);
  const [adminProductsError, setAdminProductsError] = useState('');
  const productsRequestRef = useRef(0);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any | null>(null);
  const [productSuggestionInProgress, setProductSuggestionInProgress] = useState<'title' | 'category' | 'description' | 'description-proofread' | null>(null);
  const [productSuggestionStage, setProductSuggestionStage] = useState('');
  const [categoryEditorProduct, setCategoryEditorProduct] = useState<any | null>(null);
  const [categoryDraftId, setCategoryDraftId] = useState('');
  const [isSavingCategory, setIsSavingCategory] = useState(false);
  const selectableCategories = useMemo(() => {
    const flatten = (items: Category[]): Category[] => items.flatMap((item) => [item, ...(item.subcategories ? flatten(item.subcategories) : [])]);
    return flatten(categories).filter((category) => category.parent_id !== null && Number.isSafeInteger(category.rubric_id));
  }, [categories]);
  const editingColorOptions = useMemo(() => {
    if (!editingProduct) return [];
    const specificationColors = extractProductColors(
      editingProduct.specifications || [],
      editingProduct.description || '',
    );
    const variantColors = (editingProduct.variants || [])
      .map((variant: ProductVariant) => String(variant.color || '').trim())
      .filter((color: string) => color && !/^(?:стандарт|standard|основной цвет)$/i.test(color));
    return Array.from(new Set([...specificationColors, ...variantColors]));
  }, [editingProduct]);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [backupDownloading, setBackupDownloading] = useState(false);
  const [backupError, setBackupError] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('import') === '1') {
      setIsImportModalOpen(true);
    }
    // Back from TikTok's sign-in page: open the tab that shows the result.
    if (params.get('tiktok')) setActiveTab('instagram_reels');
  }, []);

  const downloadBackup = async () => {
    setBackupDownloading(true);
    setBackupError('');
    try {
      const response = await adminFetch('/api/admin/backup');
      if (!response.ok) {
        const data = await response.json() as { error?: string };
        throw new Error(data.error || `Ошибка сервера: ${response.status}`);
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `msavdo-backup-${new Date().toISOString().slice(0, 10)}.zip`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (error) {
      setBackupError(error instanceof Error ? error.message : 'Не удалось скачать резервную копию');
    } finally {
      setBackupDownloading(false);
    }
  };

  // Состояния для заказов клиентов (Требование 6)
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [isSavingOrder, setIsSavingOrder] = useState(false);
  const [visitAnalytics, setVisitAnalytics] = useState<VisitAnalytics | null>(null);
  const [isLoadingVisits, setIsLoadingVisits] = useState(false);
  const [searchAnalytics, setSearchAnalytics] = useState<SearchAnalytics | null>(null);
  const [isLoadingSearches, setIsLoadingSearches] = useState(false);
  const [newSearchQuery, setNewSearchQuery] = useState('');
  const [customerFeedback, setCustomerFeedback] = useState<CustomerFeedback[]>([]);
  const [feedbackHasMore, setFeedbackHasMore] = useState(false);
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [feedbackError, setFeedbackError] = useState('');

  // Навигатор товаров: поиск, фильтры, сортировка и режим отображения
  const [navSearch, setNavSearch] = useState('');
  const [navCategory, setNavCategory] = useState<string>('all');
  const [navDelivery, setNavDelivery] = useState<'all' | 'stock' | 'order'>('all');
  const [navStatus, setNavStatus] = useState<'all' | 'active' | 'draft'>('all');
  const [navSort, setNavSort] = useState<'newest' | 'title' | 'price_asc' | 'price_desc' | 'variants' | 'popular'>('newest');
  const [navViewMode, setNavViewMode] = useState<'table' | 'cards'>('table');
  const [expandedSpecsId, setExpandedSpecsId] = useState<number | null>(null);

  // Уведомление о буфере обмена / действиях
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);
  const showNotice = (msg: string) => {
    setFeedbackNotice(msg);
    setTimeout(() => setFeedbackNotice(null), 3500);
  };

  // Реф для загрузки файлов
  const fileInputRef = useRef<HTMLInputElement>(null);

  // История изменений редактора товара: Ctrl+Z / Ctrl+Y (Ctrl+Shift+Z)
  const editHistoryRef = useRef<{ past: any[]; future: any[]; committed: any | null; timer: number | null }>({
    past: [],
    future: [],
    committed: null,
    timer: null,
  });
  const editingProductRef = useRef<any | null>(null);
  // Ranked category options for the current product data; repeat clicks cycle through them.
  const categoryRotationRef = useRef<CategoryRotation | null>(null);

  const flushPendingHistory = () => {
    const h = editHistoryRef.current;
    if (h.timer !== null) {
      window.clearTimeout(h.timer);
      h.timer = null;
    }
    const current = editingProductRef.current;
    if (current && h.committed && current !== h.committed) {
      h.past.push(h.committed);
      if (h.past.length > 60) h.past.shift();
      h.committed = current;
      h.future = [];
    }
  };

  useEffect(() => {
    editingProductRef.current = editingProduct;
    const h = editHistoryRef.current;
    if (!editingProduct) {
      if (h.timer !== null) window.clearTimeout(h.timer);
      resetHistory();
      return;
    }
    if (!h.committed || h.committed.id !== editingProduct.id) {
      resetHistory();
      h.committed = editingProduct;
      return;
    }
    if (editingProduct === h.committed) return;
    if (h.timer !== null) window.clearTimeout(h.timer);
    h.timer = window.setTimeout(() => {
      h.timer = null;
      flushPendingHistory();
    }, 400);

    function resetHistory() {
      h.past = [];
      h.future = [];
      h.committed = null;
      h.timer = null;
    }
  }, [editingProduct]);

  const undoProductEdit = () => {
    flushPendingHistory();
    const h = editHistoryRef.current;
    const previous = h.past.pop();
    if (!previous || !h.committed) {
      return;
    }
    h.future.push(h.committed);
    h.committed = previous;
    setEditingProduct(previous);
  };

  const redoProductEdit = () => {
    flushPendingHistory();
    const h = editHistoryRef.current;
    const next = h.future.pop();
    if (!next || !h.committed) {
      return;
    }
    h.past.push(h.committed);
    h.committed = next;
    setEditingProduct(next);
  };

  const isProductEditorOpen = Boolean(editingProduct);
  const [zoomedGalleryImage, setZoomedGalleryImage] = useState<string | null>(null);
  useEffect(() => {
    if (!zoomedGalleryImage) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setZoomedGalleryImage(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomedGalleryImage]);

  useEffect(() => {
    if (!isProductEditorOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
      if (event.code === 'KeyZ' && !event.shiftKey) {
        event.preventDefault();
        undoProductEdit();
      } else if (event.code === 'KeyY' || (event.code === 'KeyZ' && event.shiftKey)) {
        event.preventDefault();
        redoProductEdit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isProductEditorOpen]);

  // Настройки ценообразования и логистики
  const [settings, setSettings] = useState({
    whatsapp_phone: '992444431',
    cny_tjs_rate: '1.45',
    delivery_per_kg_tjs: '30',
    somon_city_id: '513',
    somon_district_id: '',
    somon_category_config: {} as Record<string, { rubric_id: string; attributes_json: string }>,
  });
  const [settingsSaved, setSettingsSaved] = useState(false);
  const [contentGroupsOpen, setContentGroupsOpen] = useState<Record<string, boolean>>({ Продажи: true, 'Аналитика и обратная связь': false, Инструменты: false });
  // Мобильная навигация: лист «Ещё» с остальными разделами и быстрый редактор цены.
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const [quickPrice, setQuickPrice] = useState<null | {
    product: any;
    variants: any[];
    drafts: Record<number, string>;
    all: string;
    loading: boolean;
    saving: boolean;
    error: string;
  }>(null);
  const [siteContent, setSiteContent] = useState<any>({ faq: [], rules: { title: '', version: '', updatedAt: '', changeNote: '', body: '' }, social: { telegram: '', instagram: '', youtube: '' } });
  const [siteContentHistory, setSiteContentHistory] = useState<any[]>([]);
  const [contentSaving, setContentSaving] = useState(false);
  const [contentMessage, setContentMessage] = useState('');
  const [somonQuickAttributes, setSomonQuickAttributes] = useState('{"sostoyanie":"const:2"}');
  const [somonFeedStatus, setSomonFeedStatus] = useState('');
  const [tokenPlanKey, setTokenPlanKey] = useState('');
  const [tokenPlanKeyConfigured, setTokenPlanKeyConfigured] = useState(false);
  const [tokenPlanKeyMessage, setTokenPlanKeyMessage] = useState('');
  const [tokenPlanKeySaving, setTokenPlanKeySaving] = useState(false);
  const [instagramSettings, setInstagramSettings] = useState({ user_id: '', access_token: '', auto_publish: false });
  const [instagramConfigured, setInstagramConfigured] = useState(false);
  const [instagramJobs, setInstagramJobs] = useState<any[]>([]);
  const [instagramMessage, setInstagramMessage] = useState('');
  const [instagramSaving, setInstagramSaving] = useState(false);
  const [extensionImportKey, setExtensionImportKey] = useState('');
  const [extensionKeyMessage, setExtensionKeyMessage] = useState('');
  const [extensionKeySaving, setExtensionKeySaving] = useState(false);
  const hasSomonCategoryConfig = (categoryId: number | null) => {
    if (!categoryId) return false;
    const config = settings.somon_category_config[String(categoryId)];
    if (!config || !/^\d+$/.test(config.rubric_id)) return false;
    try {
      const attributes = JSON.parse(config.attributes_json || '{}');
      return attributes && typeof attributes === 'object' && !Array.isArray(attributes) && Object.keys(attributes).length > 0;
    } catch {
      return false;
    }
  };

  // Gemini AI тестер
  const [geminiTestInput, setGeminiTestInput] = useState('2026新款夏季透气飞织运动鞋男鞋情侣款轻便减震跑步鞋 黑色 41 42 43');
  const [geminiResult, setGeminiResult] = useState<any>(null);
  const [isGeminiTesting, setIsGeminiTesting] = useState(false);

  // The phone's Back closes the admin window on top instead of leaving the admin.
  useBackButtonClose(isMoreMenuOpen, () => setIsMoreMenuOpen(false));
  useBackButtonClose(Boolean(editingProduct), () => setEditingProduct(null));
  useBackButtonClose(Boolean(editingOrder), () => setEditingOrder(null));
  useBackButtonClose(Boolean(categoryEditorProduct), () => setCategoryEditorProduct(null));
  useBackButtonClose(Boolean(zoomedGalleryImage), () => setZoomedGalleryImage(null));
  useBackButtonClose(Boolean(quickPrice), () => setQuickPrice((current) => (current?.saving ? current : null)));
  useBackButtonClose(isImportModalOpen, () => setIsImportModalOpen(false));
  useBackButtonClose(isExportModalOpen, () => setIsExportModalOpen(false));

  // Восстановление HttpOnly cookie-сессии
  useEffect(() => {
    let active = true;
    adminFetch('/api/admin/check')
      .then((response) => {
        if (active && response.ok) setIsAuthenticated(true);
      })
      .catch(() => {
        if (active) setIsAuthenticated(false);
      });
    localStorage.removeItem('msavdo_admin_token');
    return () => {
      active = false;
    };
  }, []);

  const completeTelegramLogin = useCallback(async (result: TelegramLoginResult, nonce: string) => {
    if (result.error) {
      setLoginError('Вход через Telegram отменён или не выполнен. Попробуйте ещё раз.');
      return;
    }
    if (!result.id_token) {
      setLoginError('Telegram не вернул подтверждение входа. Попробуйте ещё раз.');
      return;
    }
    if (!nonce) {
      setLoginError('Сессия входа истекла. Обновите страницу и попробуйте снова.');
      return;
    }

    setIsLoggingIn(true);
    setLoginError('');
    try {
      const response = await apiFetch('/api/admin/telegram-auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_token: result.id_token, nonce }),
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setIsAuthenticated(true);
      } else {
        setLoginError(data.error || 'Не удалось войти через Telegram');
      }
    } catch (error: any) {
      setLoginError(error.message || 'Ошибка соединения с сервером');
    } finally {
      setIsLoggingIn(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) return;
    let active = true;
    let script: HTMLScriptElement | undefined;

    const initializeTelegramLogin = async () => {
      try {
        const response = await apiFetch('/api/admin/telegram-auth/config', { method: 'POST' });
        const config = await response.json() as TelegramLoginConfig & { error?: string };
        if (!response.ok) throw new Error(config.error || 'Не удалось настроить вход через Telegram');
        if (typeof config.nonce !== 'string' || !config.nonce) {
          throw new Error('Сервер не создал сессию входа. Обновите страницу и попробуйте снова.');
        }
        if (!active) return;
        setTelegramLoginNonce(config.nonce);

        script = document.createElement('script');
        script.src = 'https://oauth.telegram.org/js/telegram-login.js?3';
        script.async = true;
        script.onload = () => {
          if (!active) return;
          const loginSdk = window.Telegram?.Login;
          if (!loginSdk) {
            setLoginError('Не удалось загрузить Telegram Login. Проверьте соединение и обновите страницу.');
            return;
          }
          loginSdk.init({
            client_id: config.client_id,
            scope: ['profile'],
            nonce: config.nonce,
            lang: language === 'tg' ? 'en' : language,
          });
          setIsTelegramLoginReady(true);
        };
        script.onerror = () => {
          if (active) setLoginError('Не удалось загрузить Telegram Login. Проверьте соединение и обновите страницу.');
        };
        document.head.appendChild(script);
      } catch (error: any) {
        if (active) setLoginError(error.message || 'Не удалось настроить вход через Telegram');
      }
    };

    void initializeTelegramLogin();
    return () => {
      active = false;
      script?.remove();
    };
  }, [completeTelegramLogin, isAuthenticated, language]);

  const openTelegramLogin = () => {
    const loginSdk = window.Telegram?.Login;
    if (!loginSdk) {
      setLoginError('Telegram Login ещё загружается. Попробуйте немного позже.');
      return;
    }
    setLoginError('');
    loginSdk.open((result) => {
      void completeTelegramLogin(result, telegramLoginNonce);
    });
  };

  useEffect(() => {
    if (isAuthenticated) loadAdminData();
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) return;
    return () => {
      productsRequestRef.current += 1;
    };
  }, [isAuthenticated]);

  const handleLogout = () => {
    if (isAuthenticated) {
      adminFetch('/api/admin/logout', {
        method: 'POST',
      }).catch(() => {});
    }
    setIsAuthenticated(false);
    setTokenPlanKey('');
    setTokenPlanKeyMessage('');
    setExtensionImportKey('');
    setExtensionKeyMessage('');
    localStorage.removeItem('msavdo_admin_token');
  };

  const loadAdminProductMetrics = async (products: any[]) => {
    const ids = products.map((product) => Number(product.id)).filter((id) => Number.isSafeInteger(id) && id > 0);
    if (!ids.length) return;
    try {
      const response = await adminFetch(`/api/admin/products/metrics?ids=${ids.join(',')}`, { cache: 'no-store' });
      if (!response.ok) return;
      const data = await response.json();
      const metrics = data && typeof data.metrics === 'object' ? data.metrics : {};
      setAdminProducts((current) => current.map((product) => metrics[product.id] ? { ...product, ...metrics[product.id] } : product));
    } catch {
      // The basic catalog remains usable when metrics are unavailable.
    }
  };

  const loadAdminProducts = async (append = false) => {
    const requestId = ++productsRequestRef.current;
    if (append) setIsLoadingMoreProducts(true);
    try {
      const offset = append ? adminProducts.length : 0;
      const resProd = await adminFetch(`/api/admin/products?limit=40&offset=${offset}`, { cache: 'no-store' });
      if (requestId !== productsRequestRef.current) return false;
      if (resProd.status === 401) {
        handleLogout();
        return false;
      }
      if (!resProd.ok) throw new Error(`Сервер ответил HTTP ${resProd.status}.`);
      if (!(resProd.headers.get('content-type') || '').includes('application/json')) {
        throw new Error('Сервер вернул неверный формат данных.');
      }
      const prodData = await resProd.json();
      if (!Array.isArray(prodData.products)) throw new Error('Сервер не вернул список товаров.');
      if (requestId !== productsRequestRef.current) return false;
      setAdminProducts((current) => append ? [...current, ...prodData.products] : prodData.products);
      setAdminProductsTotal(Number.isFinite(prodData.total) ? prodData.total : prodData.products.length);
      setAdminProductsHasMore(Boolean(prodData.has_more));
      setAdminProductsError('');
      void loadAdminProductMetrics(prodData.products);
      return true;
    } catch (error) {
      if (requestId === productsRequestRef.current) {
        setAdminProductsError(`Не удалось обновить товары: ${error instanceof Error ? error.message : 'ошибка сети.'}`);
      }
      return false;
    } finally {
      if (requestId === productsRequestRef.current) setIsLoadingMoreProducts(false);
    }
  };

  const loadAdminSummary = async () => {
    try {
      const response = await adminFetch('/api/admin/products/summary', { cache: 'no-store' });
      if (!response.ok) return;
      const data = await response.json();
      setAdminProductsTotal(Number(data.total) || 0);
      setAdminStockCount(Number(data.stock_count) || 0);
      setAdminDraftCount(Number(data.draft_count) || 0);
      setAdminVariantCount(Number(data.variant_count) || 0);
    } catch {
      // The product list remains usable when summary counters are unavailable.
    }
  };

  const loadDeletedProducts = async () => {
    setDeletedProductsLoading(true);
    setDeletedProductsError('');
    try {
      const response = await adminFetch('/api/admin/products/deleted', { cache: 'no-store' });
      if (response.status === 401) {
        handleLogout();
        return;
      }
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      setDeletedProducts(Array.isArray(data.deleted_products) ? data.deleted_products : []);
      setDeletedProductsLoaded(true);
    } catch (error) {
      setDeletedProductsError(error instanceof Error ? error.message : 'ошибка сети');
    } finally {
      setDeletedProductsLoading(false);
    }
  };

  const loadAdminData = async () => {
    if (!isAuthenticated) return;
    setIsLoading(true);
    try {
      const productsPromise = loadAdminProducts();
      void loadAdminSummary();
      const instagramPromise = loadInstagramStatus();
      const settingsPromise = (async () => {
        const response = await adminFetch('/api/admin/settings');
        if (!response.ok || !(response.headers.get('content-type') || '').includes('application/json')) return;
        const data = await response.json();
        setTokenPlanKeyConfigured(data.tokenplan_key_configured === true);
        setInstagramSettings((current) => ({ ...current, user_id: data.instagram_user_id || '', auto_publish: data.instagram_auto_publish === true }));
        setInstagramConfigured(data.instagram_configured === true);
        if (data.site_content) setSiteContent(data.site_content);
        setSiteContentHistory(Array.isArray(data.site_content_history) ? data.site_content_history : []);
        setSettings({
          whatsapp_phone: data.whatsapp_phone || '992444431',
          cny_tjs_rate: data.cny_tjs_rate || '1.45',
          delivery_per_kg_tjs: data.delivery_per_kg_tjs || '30',
          somon_city_id: data.somon_city_id || '513',
          somon_district_id: data.somon_district_id || '',
          somon_category_config: data.somon_category_config || {},
        });
      })();
      const categoriesPromise = apiFetch('/api/categories');
      const [, categoriesResult] = await Promise.all([productsPromise, Promise.all([settingsPromise, categoriesPromise, instagramPromise]).then(([_, categories]) => categories)]);
      if (categoriesResult.ok && (categoriesResult.headers.get('content-type') || '').includes('application/json')) {
        const data = await categoriesResult.json();
        setCategories(data.tree || []);
      }
    } catch (err) {
      console.error('Ошибка загрузки данных админки:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Вкладка импорта с телефона (закладка на 1688) сообщает, что добавлен черновик.
  const loadAdminDataRef = useRef(loadAdminData);
  loadAdminDataRef.current = loadAdminData;
  useEffect(() => {
    if (!('BroadcastChannel' in window)) return undefined;
    let timer: number | undefined;
    const channel = new BroadcastChannel(IMPORT_CHANNEL);
    channel.onmessage = (event: MessageEvent) => {
      if (event.data?.type !== 'product-imported') return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => void loadAdminDataRef.current(), 600);
    };
    return () => {
      window.clearTimeout(timer);
      channel.close();
    };
  }, []);

  const loadOrders = async () => {
    setIsLoadingOrders(true);
    try {
      const res = await adminFetch('/api/admin/orders', {
      });
      if (res.ok && (res.headers.get('content-type') || '').includes('application/json')) {
        const data = await res.json();
        setOrders(data.orders || []);
      }
    } catch (e) {
      console.warn('Ошибка загрузки заказов:', e);
    } finally {
      setIsLoadingOrders(false);
    }
  };

  const loadFeedback = async (before?: number) => {
    setFeedbackLoading(true);
    setFeedbackError('');
    try {
      const response = await adminFetch(`/api/admin/feedback${before ? `?before=${before}` : ''}`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data: { feedback: CustomerFeedback[]; has_more: boolean } = await response.json();
      setCustomerFeedback((previous) => before ? [...previous, ...data.feedback] : data.feedback);
      setFeedbackHasMore(data.has_more);
    } catch (error) {
      console.error('[Admin Feedback]', error);
      setFeedbackError('Не удалось загрузить предложения. Попробуйте ещё раз.');
    } finally {
      setFeedbackLoading(false);
    }
  };

  const loadVisitAnalytics = async () => {
    setIsLoadingVisits(true);
    try {
      const response = await adminFetch('/api/admin/visit-analytics');
      if (!response.ok) throw new Error(`Analytics request failed: ${response.status}`);
      setVisitAnalytics(await response.json() as VisitAnalytics);
    } catch (error) {
      console.error('[Admin Visit Analytics Error]', error);
      showNotice('Не удалось загрузить статистику посещений');
    } finally {
      setIsLoadingVisits(false);
    }
  };

  const loadSearchAnalytics = async (append = false) => {
    setIsLoadingSearches(true);
    try {
      const offset = append ? searchAnalytics?.queries.length || 0 : 0;
      const response = await adminFetch(`/api/admin/search-analytics?offset=${offset}`);
      if (!response.ok) throw new Error(`Search analytics request failed: ${response.status}`);
      const data = await response.json() as SearchAnalytics;
      setSearchAnalytics((current) => append && current
        ? { ...data, queries: [...current.queries, ...data.queries] }
        : data);
    } catch (error) {
      console.error('[Admin Search Analytics Error]', error);
      showNotice('Не удалось загрузить статистику поиска');
    } finally {
      setIsLoadingSearches(false);
    }
  };

  const manageSearchQuery = async (
    method: 'POST' | 'PUT' | 'DELETE',
    payload: { query?: string; normalized_query?: string; public_enabled?: boolean },
  ) => {
    try {
      const response = await adminFetch('/api/admin/search-queries', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || `HTTP ${response.status}`);
      if (method === 'POST') setNewSearchQuery('');
      await loadSearchAnalytics();
    } catch (error) {
      console.error('[Admin Search Query Error]', error);
      showNotice(error instanceof Error ? error.message : 'Не удалось изменить поисковый запрос');
    }
  };

  const handleUpdateOrderStatus = async (orderId: number, newStatus: string) => {
    try {
      const res = await adminFetch(`/api/admin/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null) as { error?: string } | null;
        throw new Error(data?.error || `Не удалось обновить статус (HTTP ${res.status})`);
      }
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus as any } : o))
      );
      showNotice(`Статус заказа: ${ORDER_STATUS_LABELS[newStatus] || newStatus}`);
    } catch (error) {
      showNotice(error instanceof Error ? error.message : 'Ошибка обновления статуса');
    }
  };

  const openOrderEditor = (order: Order) => {
    setEditingOrder({
      ...order,
      total_amount_tjs: order.total_amount_tjs ?? order.total_amount ?? 0,
      items: (order.items || []).map((item) => ({ ...item })),
    });
  };

  const updateEditingOrderItem = (itemIndex: number, field: keyof NonNullable<Order['items']>[number], value: string | number) => {
    setEditingOrder((current) => {
      if (!current) return current;
      const items = (current.items || []).map((item, index) => (
        index === itemIndex ? { ...item, [field]: value } : item
      ));
      return { ...current, items };
    });
  };

  const saveEditedOrder = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editingOrder) return;

    setIsSavingOrder(true);
    try {
      const res = await adminFetch(`/api/admin/orders/${editingOrder.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customer_name: editingOrder.customer_name || '',
          customer_phone: editingOrder.customer_phone || '',
          customer_address: editingOrder.customer_address || '',
          status: editingOrder.status,
          total_amount_tjs: Number(editingOrder.total_amount_tjs ?? editingOrder.total_amount) || 0,
          items: editingOrder.items || [],
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Не удалось сохранить заказ');

      const savedOrder: Order = {
        ...editingOrder,
        total_amount: Number(editingOrder.total_amount_tjs ?? editingOrder.total_amount) || 0,
        total_amount_tjs: Number(editingOrder.total_amount_tjs ?? editingOrder.total_amount) || 0,
      };
      setOrders((previous) => previous.map((order) => order.id === savedOrder.id ? savedOrder : order));
      setEditingOrder(null);
      showNotice(`✓ Изменения заказа ${savedOrder.order_number} сохранены`);
    } catch (error: any) {
      showNotice(error.message || 'Ошибка сохранения заказа');
    } finally {
      setIsSavingOrder(false);
    }
  };

  const addOrderItem = () => {
    setEditingOrder((current) => {
      if (!current) return current;
      const items = current.items || [];
      return {
        ...current,
        items: [...items, {
          title: '',
          color: '',
          size: '',
          quantity: 1,
          price_tjs: 0,
          variant_sku: '',
        }],
      };
    });
  };

  const removeOrderItem = (itemIndex: number) => {
    setEditingOrder((current) => {
      if (!current) return current;
      return { ...current, items: (current.items || []).filter((_, index) => index !== itemIndex) };
    });
  };

  const handleDeleteOrder = async (orderId: number, orderNum: string) => {
    if (!window.confirm(`Вы уверены, что хотите удалить заказ ${orderNum}?`)) return;
    try {
      const res = await adminFetch(`/api/admin/orders/${orderId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setOrders((prev) => prev.filter((o) => o.id !== orderId));
        showNotice(`✓ Заказ ${orderNum} удален`);
      }
    } catch (e) {
      showNotice('Ошибка удаления заказа');
    }
  };

  const [isRecalculatingPrices, setIsRecalculatingPrices] = useState(false);
  const handleRecalculatePrices = async () => {
    if (!confirm('Пересчитать цены всех товаров? Ранее указанные вручную цены продажи будут заменены расчетными.')) return;
    setIsRecalculatingPrices(true);
    try {
      const res = await adminFetch('/api/admin/recalculate-prices', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        showNotice(`✓ ${data.message || 'Цены пересчитаны'}`);
        loadAdminData();
        onRefreshCatalog();
      } else {
        const data = await res.json().catch(() => ({}));
        showNotice(data.error || 'Не удалось пересчитать цены');
      }
    } catch (e) {
      showNotice('Ошибка пересчета цен');
    } finally {
      setIsRecalculatingPrices(false);
    }
  };

  const saveSiteContent = async () => {
    setContentSaving(true);
    setContentMessage('');
    try {
      const response = await adminFetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ site_content: siteContent }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Не удалось сохранить контент');
      setContentMessage('Изменения сохранены. История версий обновлена.');
      const refreshed = await adminFetch('/api/admin/settings');
      if (refreshed.ok) {
        const stored = await refreshed.json();
        setSiteContent(stored.site_content);
        setSiteContentHistory(stored.site_content_history || []);
      }
    } catch (error) {
      setContentMessage(error instanceof Error ? error.message : 'Не удалось сохранить контент');
    } finally {
      setContentSaving(false);
    }
  };


  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) return;

    try {
      const res = await adminFetch('/api/admin/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(settings),
      });
      if (res.ok) {
        setSettingsSaved(true);
        setTimeout(() => setSettingsSaved(false), 2500);
      } else {
        const data = await res.json().catch(() => ({}));
        showNotice(data.error || 'Не удалось сохранить настройки');
      }
    } catch (err) {
      console.error('Ошибка сохранения настроек:', err);
    }
  };

  const loadInstagramStatus = async () => {
    try {
      const response = await adminFetch('/api/admin/instagram', { cache: 'no-store' });
      if (!response.ok) return;
      const data = await response.json();
      setInstagramConfigured(data.configured === true);
      setInstagramSettings((current) => ({ ...current, user_id: data.user_id || '', auto_publish: data.auto_publish === true }));
      setInstagramJobs(Array.isArray(data.jobs) ? data.jobs : []);
    } catch {
      setInstagramMessage('Не удалось загрузить статус Instagram.');
    }
  };

  const saveInstagramSettings = async () => {
    setInstagramSaving(true);
    setInstagramMessage('');
    try {
      const response = await adminFetch('/api/admin/instagram/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(instagramSettings),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Не удалось сохранить Instagram настройки.');
      setInstagramSettings((current) => ({ ...current, access_token: '' }));
      setInstagramConfigured(true);
      setInstagramMessage('Настройки Instagram сохранены. Новые активные товары будут публиковаться автоматически.');
      await loadInstagramStatus();
    } catch (error) {
      setInstagramMessage(error instanceof Error ? error.message : 'Не удалось сохранить Instagram настройки.');
    } finally {
      setInstagramSaving(false);
    }
  };

  const testInstagramConnection = async () => {
    setInstagramSaving(true);
    setInstagramMessage('Проверка подключения Instagram…');
    try {
      const response = await adminFetch('/api/admin/instagram/test', { method: 'POST' });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Instagram недоступен.');
      setInstagramMessage(`Подключение работает: @${data.username || data.id}.`);
    } catch (error) {
      setInstagramMessage(error instanceof Error ? error.message : 'Instagram недоступен.');
    } finally {
      setInstagramSaving(false);
    }
  };

  const applySomonQuickConfig = async () => {
    let parsedAttributes: unknown;
    try { parsedAttributes = JSON.parse(somonQuickAttributes); } catch { setSomonFeedStatus('Атрибуты должны быть корректным JSON.'); return; }
    if (!parsedAttributes || typeof parsedAttributes !== 'object' || Array.isArray(parsedAttributes)) {
      setSomonFeedStatus('Атрибуты должны быть JSON-объектом.');
      return;
    }
    const categoryEntries = categories.flatMap((category) => {
      const flatten = (item: typeof category): typeof category[] => [item, ...(item.subcategories || []).flatMap(flatten)];
      return flatten(category);
    }).filter((category) => category.parent_id !== null && category.rubric_id);
    const nextConfig: Record<string, { rubric_id: string; attributes_json: string }> = {};
    categoryEntries.forEach((category) => {
      nextConfig[String(category.id)] = { rubric_id: String(category.rubric_id), attributes_json: JSON.stringify(parsedAttributes) };
    });
    const nextSettings = { ...settings, somon_category_config: nextConfig };
    setSettings(nextSettings);
    try {
      const response = await adminFetch('/api/admin/settings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(nextSettings) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Не удалось сохранить настройки Somon.');
      setSettingsSaved(true);
      setSomonFeedStatus(`Готово: настройки применены к ${categoryEntries.length} категориям. Проверьте ленту.`);
    } catch (error) {
      setSomonFeedStatus(error instanceof Error ? error.message : 'Не удалось сохранить настройки Somon.');
    }
  };

  const checkSomonFeed = async () => {
    try {
      const [reportResponse, feedResponse] = await Promise.all([
        adminFetch('/api/admin/somon/feed-report', { cache: 'no-store' }),
        apiFetch(`/somon-feed.xml?check=${Date.now()}`, { cache: 'no-store' }),
      ]);
      if (!feedResponse.ok) {
        setSomonFeedStatus(`\u041b\u0435\u043d\u0442\u0430 \u0432\u0435\u0440\u043d\u0443\u043b\u0430 HTTP ${feedResponse.status}.`);
        return;
      }
      const xml = await feedResponse.text();
      const count = (xml.match(/<list-item>\s*<last_update>/g) || []).length;
      if (reportResponse.ok) {
        const report = await reportResponse.json() as { skipped?: number; reasons?: Record<string, number> };
        const skipped = Number(report.skipped || 0);
        const details = Object.entries(report.reasons || {})
          .filter(([, value]) => Number(value) > 0)
          .map(([key, value]) => `${key}: ${value}`).join(', ');
        setSomonFeedStatus(`\u0412 XML ${count} \u0442\u043e\u0432\u0430\u0440\u043e\u0432; \u043f\u0440\u043e\u043f\u0443\u0449\u0435\u043d\u043e \u043f\u0440\u043e\u0432\u0435\u0440\u043a\u043e\u0439: ${skipped}.${details ? ` \u041f\u0440\u0438\u0447\u0438\u043d\u044b: ${details}.` : ''}`);
      } else {
        setSomonFeedStatus(`\u0412 XML \u0441\u0435\u0439\u0447\u0430\u0441 ${count} \u0442\u043e\u0432\u0430\u0440\u043e\u0432.`);
      }
    } catch {
      setSomonFeedStatus('\u041d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u043f\u0440\u043e\u0432\u0435\u0440\u0438\u0442\u044c XML-\u043b\u0435\u043d\u0442\u0443.');
    }
  };

  const [newImageUrl, setNewImageUrl] = useState('');
  const [newVideoUrl, setNewVideoUrl] = useState('');
  const [dragImageIndex, setDragImageIndex] = useState<number | null>(null);
  const [dragVideoIndex, setDragVideoIndex] = useState<number | null>(null);
  const [isSavingProduct, setIsSavingProduct] = useState(false);
  const [productSaveError, setProductSaveError] = useState('');

  // Открытие модала создания нового товара
  const handleOpenCreateModal = () => {
    setProductSaveError('');
    setNewImageUrl('');
    setEditingProduct({
      id: 0,
      base_sku: 'НОВЫЙ',
      title: '',
      brand: '',
      manufacturer: '',
      gtin: '',
      mpn: '',
      description: '',
      original_link: '',
      delivery_type: 'order',
      status: 'active',
      category_id: null,
      category_name: 'Категория будет определена автоматически через Gemini',
      main_image: '',
      images: [],
      video_url: '',
      video_urls: [],
      youtube_url: '',
      specifications: [
        { name: 'Материал', value: '100% натуральный хлопок' },
        { name: 'Сезонность', value: 'Всесезонный' },
        { name: 'Страна производства', value: 'Фабричный Китай (Контроль M.Savdo)' },
        { name: 'Комплектация', value: 'Фирменная упаковка, товар' },
      ],
      variants: [
        {
          color: 'Основной цвет',
          size: 'Стандарт',
          price_tjs: 120,
          price_cny: 0,
          stock: 15,
          quantity_discount_min: 0,
          quantity_discount_percent: 0,
          weight_kg: 0.5,
          image_url: '',
        },
      ],
    });
  };

  const openProductForEdit = async (p: any) => {
    setProductSaveError('');
    setNewImageUrl('');
    try {
      const response = await adminFetch(`/api/admin/products/${p.id}`, { cache: 'no-store' });
      const isJson = (response.headers.get('content-type') || '').includes('application/json');
      const details = isJson ? await response.json() : null;
      if (response.status === 401) {
        handleLogout();
        throw new Error('Сессия администратора истекла. Войдите снова.');
      }
      if (!response.ok) {
        const message = typeof details?.error === 'string' ? details.error : 'Не удалось загрузить товар.';
        throw new Error(`${message} (HTTP ${response.status})`);
      }
      if (!isJson) throw new Error(`Сервер вернул неверный формат данных (HTTP ${response.status}).`);
      handleOpenEditModal({ ...p, ...details });
    } catch (error) {
      showNotice(error instanceof Error ? error.message : 'Не удалось загрузить товар для редактирования.');
    }
  };

  const handleOpenEditModal = (p: any) => {
    setProductSaveError('');
    setNewImageUrl('');
    let imgList: string[] = [];
    if (Array.isArray(p.images)) {
      imgList = p.images;
    } else if (typeof p.images === 'string' && p.images.trim()) {
      imgList = p.images.split(',').map((s: string) => s.trim()).filter(Boolean);
    } else if (p.main_image) {
      imgList = [p.main_image];
    }

    const varList = (p.variants || []).map((v: any) => ({
      id: v.id,
      color: v.color || 'Основной цвет',
      size: v.size || 'Стандарт',
      price_tjs: v.price_tjs || 0,
      price_cny: v.price_cny || 0,
      markup_percent: v.markup_percent ?? '',
      stock: v.stock !== undefined ? v.stock : 10,
      quantity_discount_min: v.quantity_discount_min || 0,
      quantity_discount_percent: v.quantity_discount_percent || 0,
      weight_kg: v.weight_kg || 0.5,
      volume_m3: v.volume_m3 || 0,
      variant_sku: v.variant_sku || '',
      image_url: v.image_url || '',
    }));

    // Парсинг спецификаций товара
    let specList: Array<{ name: string; value: string }> = [];
    if (Array.isArray(p.specifications)) {
      specList = p.specifications;
    } else if (typeof p.specifications === 'string' && p.specifications.trim()) {
      try {
        const parsed = JSON.parse(p.specifications);
        if (Array.isArray(parsed)) specList = parsed;
        else if (typeof parsed === 'object' && parsed !== null) {
          specList = Object.entries(parsed).map(([k, v]) => ({ name: k, value: String(v) }));
        }
      } catch (_) {
        specList = p.specifications.split('\n').map((l: string) => {
          const parts = l.split(/[:：]/);
          return { name: (parts[0] || '').trim(), value: parts.slice(1).join(':').trim() };
        }).filter((s: any) => s.name && s.value);
      }
    }
    if (specList.length === 0) {
      specList = [
        { name: 'Материал', value: 'Высококачественные фабричные материалы' },
        { name: 'Сезонность', value: 'Всесезонный' },
        { name: 'Страна производства', value: 'Фабричный Китай (Контроль M.Savdo)' }
      ];
    }

    setEditingProduct({
      id: p.id,
      base_sku: p.base_sku,
      title: p.title,
      brand: p.brand || '',
      manufacturer: p.manufacturer || '',
      gtin: p.gtin || '',
      mpn: p.mpn || '',
      description: p.description || '',
      original_link: p.original_link || '',
      delivery_type: p.delivery_type || 'order',
      status: p.status || 'active',
      category_id: p.category_id,
      category_name: p.category_name || 'Мужские футболки, майки и поло',
      main_image: p.main_image || imgList[0] || '',
      images: imgList,
      video_url: p.video_url || '',
      video_urls: Array.isArray(p.video_urls)
        ? p.video_urls
        : (p.video_url ? [p.video_url] : []),
      youtube_url: p.youtube_url || p.video_url || '',
      video_first: Boolean(p.video_first),
      somon_publish: p.somon_publish === undefined || p.somon_publish === null ? true : Boolean(Number(p.somon_publish)),
      default_weight_kg: varList[0]?.weight_kg || 0.5,
      specifications: specList,
      variants: varList,
    });
  };

  // 1. Добавление фото по URL
  const handleAddGalleryImage = () => {
    if (!newImageUrl.trim() || !editingProduct) return;
    const cleanUrl = newImageUrl.trim();
    const curImgs = editingProduct.images || [];
    if (!curImgs.includes(cleanUrl)) {
      const updated = [...curImgs, cleanUrl];
      setEditingProduct({
        ...editingProduct,
        images: updated,
        main_image: editingProduct.main_image || cleanUrl,
      });
    }
    setNewImageUrl('');
    showNotice('Фото по ссылке успешно добавлено!');
  };

  // Keep each image upload below common reverse-proxy request limits.
  const readImageFile = (file: Blob): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(reader.error);
      reader.onload = () => {
        const original = String(reader.result || '');
        if (!/^data:image\/(png|jpe?g|webp)/i.test(original)) {
          resolve(original);
          return;
        }
        const img = new Image();
        img.onerror = () => resolve(original);
        img.onload = () => {
          let scale = Math.min(1, 1280 / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(original);
            return;
          }
          for (let attempt = 0; attempt < 12; attempt++) {
            canvas.width = Math.max(1, Math.round(img.width * scale));
            canvas.height = Math.max(1, Math.round(img.height * scale));
            ctx.fillStyle = '#fff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            const quality = [0.78, 0.68, 0.58, 0.48][attempt % 4];
            const compressed = canvas.toDataURL('image/jpeg', quality);
            if (compressed.length <= 700 * 1024) {
              resolve(original.length <= 700 * 1024 && original.length < compressed.length ? original : compressed);
              return;
            }
            if (attempt % 4 === 3) scale *= 0.8;
          }
          resolve(original);
        };
        img.src = original;
      };
      reader.readAsDataURL(file);
    });

  // 2. Загрузка фото из файлов на компьютере
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0 || !editingProduct) return;

    Array.from(files).forEach((file) => {
      if (!file.type.startsWith('image/')) return;
      readImageFile(file).then((dataUrl) => {
        if (dataUrl) {
          setEditingProduct((prev: any) => {
            if (!prev) return prev;
            const curImgs = prev.images || [];
            if (!curImgs.includes(dataUrl)) {
              return {
                ...prev,
                images: [...curImgs, dataUrl],
                main_image: prev.main_image || dataUrl,
              };
            }
            return prev;
          });
        }
      });
    });

    if (fileInputRef.current) fileInputRef.current.value = '';
    showNotice('Изображения успешно загружены из файлов!');
  };

  // 3. Вставка фото из буфера обмена (Ctrl+V)
  useEffect(() => {
    if (!editingProduct) return;

    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          const blob = items[i].getAsFile();
          if (blob) {
            e.preventDefault();
            readImageFile(blob).then((dataUrl) => {
              if (dataUrl) {
                setEditingProduct((prev: any) => {
                  if (!prev) return prev;
                  const curImgs = prev.images || [];
                  return {
                    ...prev,
                    images: [...curImgs, dataUrl],
                    main_image: prev.main_image || dataUrl,
                  };
                });
                showNotice('📸 Фото из буфера обмена вставлено в галерею!');
              }
            });
            break;
          }
        }
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [editingProduct]);

  // Перестановка фото: первое фото всегда главное
  const moveGalleryImage = (from: number, to: number) => {
    if (!editingProduct) return;
    const curImgs = [...(editingProduct.images || [])];
    if (from === to || from < 0 || to < 0 || from >= curImgs.length || to >= curImgs.length) return;
    const [moved] = curImgs.splice(from, 1);
    curImgs.splice(to, 0, moved);
    setEditingProduct({ ...editingProduct, images: curImgs, main_image: curImgs[0] || '' });
  };

  const getEditingVideos = (): string[] => (
    Array.isArray(editingProduct?.video_urls) ? editingProduct.video_urls : []
  );

  const setEditingVideos = (videos: string[]) => {
    if (!editingProduct) return;
    setEditingProduct({
      ...editingProduct,
      video_urls: videos,
      video_url: videos[0] || '',
      youtube_url: videos[0] || '',
      video_first: videos.length > 0 ? editingProduct.video_first : false,
    });
  };

  const moveVideo = (from: number, to: number) => {
    const videos = [...getEditingVideos()];
    if (from === to || to < 0 || to >= videos.length) return;
    const [moved] = videos.splice(from, 1);
    videos.splice(to, 0, moved);
    setEditingVideos(videos);
  };

  // Удаление фото из галереи
  const handleRemoveGalleryImage = (index: number) => {
    if (!editingProduct) return;
    const curImgs = [...(editingProduct.images || [])];
    const removed = curImgs.splice(index, 1)[0];
    let newMain = editingProduct.main_image;
    if (newMain === removed) {
      newMain = curImgs[0] || '';
    }
    setEditingProduct({
      ...editingProduct,
      images: curImgs,
      main_image: newMain,
    });
  };

  // Управление характеристиками (спецификациями)
  const handleAddSpecification = () => {
    if (!editingProduct) return;
    const curSpecs = [...(editingProduct.specifications || [])];
    curSpecs.push({ name: '', value: '' });
    setEditingProduct({ ...editingProduct, specifications: curSpecs });
  };

  const handleUpdateSpecification = (index: number, field: 'name' | 'value', val: string) => {
    if (!editingProduct) return;
    const curSpecs = [...(editingProduct.specifications || [])];
    curSpecs[index] = { ...curSpecs[index], [field]: val };
    setEditingProduct({ ...editingProduct, specifications: curSpecs });
  };

  const handleUpdateColorImage = (color: string, imageUrl: string) => {
    if (!editingProduct) return;
    const specifications = [...(editingProduct.specifications || [])];
    const name = `${COLOR_IMAGE_SPEC_PREFIX}${color}`;
    const existingIndex = specifications.findIndex((spec) => spec.name === name);
    if (imageUrl && existingIndex >= 0) {
      specifications[existingIndex] = { ...specifications[existingIndex], value: imageUrl };
    } else if (imageUrl) {
      specifications.push({ name, value: imageUrl });
    } else if (existingIndex >= 0) {
      specifications.splice(existingIndex, 1);
    }
    setEditingProduct({ ...editingProduct, specifications });
  };

  const handleRemoveColorOption = (color: string) => {
    if (!editingProduct) return;
    const { specifications, description } = removeProductColor(
      editingProduct.specifications || [],
      String(editingProduct.description || ''),
      color,
    );

    setEditingProduct((current: any) => {
      if (!current) return current;
      const currentVariants = (current.variants || []).flatMap((variant: ProductVariant) => {
        const remainingColors = String(variant.color || '')
          .split(/[,，、;；|\n/]+/)
          .map((value) => value.trim())
          .filter((value) => value && normalizeProductColor(value) !== normalizeProductColor(color));
        if (!remainingColors.length) return [];
        return [remainingColors.length === 1 ? { ...variant, color: remainingColors[0] } : variant];
      });
      return {
        ...current,
        description,
        specifications,
        variants: currentVariants,
      };
    });
  };

  const handleRemoveSpecification = (index: number) => {
    if (!editingProduct) return;
    const curSpecs = [...(editingProduct.specifications || [])];
    curSpecs.splice(index, 1);
    setEditingProduct({ ...editingProduct, specifications: curSpecs });
  };

  const handleApplySpecsPreset = (presetType: 'shoes' | 'clothes' | 'gadgets' | 'ink') => {
    if (!editingProduct) return;
    let newSpecs: Array<{ name: string; value: string }> = [];

    if (presetType === 'shoes') {
      newSpecs = [
        { name: 'Материал верха', value: 'Дышащая сетка Mesh + полимерные вставки' },
        { name: 'Материал подошвы', value: 'Облегченная амортизирующая EVA' },
        { name: 'Сезонность', value: 'Демисезон / Весна-Лето-Осень' },
        { name: 'Тип застежки', value: 'Шнуровка' },
        { name: 'Стелька', value: 'Анатомическая съемная с поддержкой свода' },
        { name: 'Страна производства', value: 'Фабричный Китай (Контроль M.Savdo)' },
      ];
    } else if (presetType === 'clothes') {
      newSpecs = [
        { name: 'Материал', value: '100% натуральный органический хлопок' },
        { name: 'Плотность ткани', value: '450 г/м² (Heavy Cotton)' },
        { name: 'Фасон / Крой', value: 'Свободный силуэт (Oversize)' },
        { name: 'Сезонность', value: 'Всесезонный / Прохладная погода' },
        { name: 'Уход за вещью', value: 'Стирка до 30°C, бережный отжим' },
        { name: 'Страна производства', value: 'Фабричный Китай' },
      ];
    } else if (presetType === 'gadgets') {
      newSpecs = [
        { name: 'Беспроводная связь', value: 'Bluetooth 5.3 (стабильный сигнал до 15м)' },
        { name: 'Время автономной работы', value: 'До 8 часов (до 32ч с зарядным футляром)' },
        { name: 'Разъем питания', value: 'USB Type-C с быстрой зарядкой' },
        { name: 'Защита от влаги', value: 'Класс IPX5 (защита от пота и брызг)' },
        { name: 'Комплектация', value: 'Устройство, провод Type-C, инструкция' },
      ];
    } else if (presetType === 'ink') {
      newSpecs = [
        { name: 'Совместимость', value: 'Epson L3108 / L3115 / L3118 / L3158 / L3168' },
        { name: 'Тип красителя', value: 'Водорастворимый (Dye) / Пигментный' },
        { name: 'Объем емкости', value: '70 мл / 127 мл' },
        { name: 'Срок годности', value: '36 месяцев в заводской упаковке' },
        { name: 'Цветопередача', value: 'Стойкая к выцветанию, точные полутона' },
      ];
    }

    setEditingProduct({ ...editingProduct, specifications: newSpecs });
    showNotice('Шаблон характеристик успешно применен!');
  };

  // Управление вариантами (цвета и размеры)
  const handleAddVariantRow = () => {
    if (!editingProduct) return;
    const curVars = [...(editingProduct.variants || [])];
    curVars.push({
      color: '',
      size: 'Стандарт',
      price_tjs: 120,
      price_cny: 0,
      markup_percent: '',
      stock: 15,
      quantity_discount_min: 0,
      quantity_discount_percent: 0,
      weight_kg: 0.5,
      volume_m3: 0,
      image_url: editingProduct.main_image || '',
    });
    setEditingProduct({ ...editingProduct, variants: curVars });
  };

  const handleRemoveVariantRow = (index: number) => {
    setEditingProduct((current: any) => {
      if (!current) return current;
      const curVars = [...(current.variants || [])];
      curVars.splice(index, 1);
      return { ...current, variants: curVars };
    });
  };

  const handleUpdateVariantField = (index: number, field: string, val: any) => {
    if (!editingProduct) return;
    const curVars = [...(editingProduct.variants || [])];
    const variant = { ...curVars[index], [field]: val };
    if (field === 'price_cny' || field === 'weight_kg' || field === 'markup_percent') {
      const calculation = getVariantPriceCalculation(variant);
      if (calculation) variant.price_tjs = calculation.priceTjs;
    }
    curVars[index] = variant;
    setEditingProduct({ ...editingProduct, variants: curVars });
  };

  const getVariantPriceCalculation = (variant: { price_cny?: number | string; weight_kg?: number | string; markup_percent?: number | string | null }) => {
    const markup = variant.markup_percent === '' || variant.markup_percent == null ? null : Number(variant.markup_percent);
    return calculateManualVariantPrice(Number(variant.price_cny), Number(variant.weight_kg), markup);
  };

  const handleRecalculateVariant = (index: number) => {
    const calculation = getVariantPriceCalculation(editingProduct.variants[index]);
    if (calculation) handleUpdateVariantField(index, 'price_tjs', calculation.priceTjs);
  };

  // Загрузка фото варианта из файла
  const handleVariantFileUpload = async (vIdx: number, file: File) => {
    if (!editingProduct || !file) return;
    const dataUrl = await readImageFile(file);
    if (dataUrl) {
      handleUpdateVariantField(vIdx, 'image_url', dataUrl);
      showNotice('📸 Фото варианта загружено из файла!');
    }
  };

  // Вставка фото варианта из буфера обмена (картинка или ссылка)
  const handlePasteVariantImage = async (vIdx: number) => {
    try {
      if (navigator.clipboard && navigator.clipboard.read) {
        const items = await navigator.clipboard.read();
        for (const item of items) {
          const imageType = item.types.find((t) => t.startsWith('image/'));
          if (imageType) {
            const blob = await item.getType(imageType);
            const dataUrl = await readImageFile(blob);
            if (dataUrl) {
              handleUpdateVariantField(vIdx, 'image_url', dataUrl);
              showNotice('📸 Фото из буфера обмена добавлено в вариант!');
            }
            return;
          }
        }
      }

      const text = await navigator.clipboard.readText();
      if (text && (text.startsWith('http://') || text.startsWith('https://') || text.startsWith('data:image'))) {
        handleUpdateVariantField(vIdx, 'image_url', text.trim());
        showNotice('🔗 Ссылка на фото вставлена в вариант!');
        return;
      }

      showNotice('Буфер обмена не содержит изображение или URL');
    } catch {
      const manualUrl = prompt('Вставьте прямую ссылку на фото варианта:');
      if (manualUrl && manualUrl.trim()) {
        handleUpdateVariantField(vIdx, 'image_url', manualUrl.trim());
      }
    }
  };

  const handleProductSuggestion = async (action: 'title' | 'category' | 'description' | 'description-proofread') => {
    if (!editingProduct || !editingProduct.title.trim()) {
      setProductSaveError('Сначала укажите название товара');
      return;
    }
    const snapshot = editingProduct;
    const productTitle = typeof snapshot.title === 'string' ? snapshot.title.trim() : '';
    if (!productTitle) {
      setProductSaveError('Сначала укажите название товара');
      return;
    }
    setProductSuggestionInProgress(action);
    setProductSuggestionStage('');
    setProductSaveError('');
    const snapshotChanged = (current: any) => !current || current.id !== snapshot.id || current.title !== snapshot.title ||
      current.description !== snapshot.description || current.specifications !== snapshot.specifications ||
      (action === 'category' && current.category_id !== snapshot.category_id);
    try {
      const normalizedSpecifications: Array<{ name: string; value: string }> = (Array.isArray(snapshot.specifications)
        ? snapshot.specifications
        : typeof snapshot.specifications === 'string'
          ? (() => { try { const parsed = JSON.parse(snapshot.specifications); return Array.isArray(parsed) ? parsed : []; } catch { return []; } })()
          : [])
        .filter((item: any) => item && typeof item.name === 'string' && typeof item.value === 'string');
      const localProduct = { title: productTitle, description: snapshot.description || '', specifications: normalizedSpecifications };
      const requestServer = async (extra: Record<string, unknown> = {}) => {
        const response = await adminFetch('/api/admin/product-suggestions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action,
            title: productTitle,
            description: snapshot.description || '',
            specifications: action === 'description-proofread' ? [] : normalizedSpecifications,
            delivery_type: snapshot.delivery_type === 'stock' ? 'stock' : 'order',
            ...extra,
          }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Не удалось получить рекомендацию');
        return data;
      };

      let result: { title?: string; description?: string; category_id?: number; category_name?: string } = {};
      let sourceLabel = '';
      let localAiNote = '';
      let proofreadStats: { changed: number; total: number } | null = null;
      let extraNote = '';
      // Local AI (Ollama on this computer) first; the server/TokenPlan is the fallback.
      const localStatus = action === 'description' ? { available: false, error: '' } : await checkLocalAi();

      if (action === 'title') {
        if (localStatus.available) {
          try {
            setProductSuggestionStage('Локальный ИИ…');
            result = { title: await suggestTitleLocally(localProduct) };
            sourceLabel = 'локальный ИИ';
          } catch (error) {
            localAiNote = error instanceof Error ? error.message : 'Локальный ИИ не ответил.';
          }
        } else {
          localAiNote = localStatus.error;
        }
        if (!sourceLabel) {
          setProductSuggestionStage('TokenPlan…');
          const data = await requestServer();
          if (typeof data.title !== 'string' || !data.title.trim()) throw new Error('Сервер вернул пустой результат');
          result = { title: data.title };
          sourceLabel = 'TokenPlan';
        }
      } else if (action === 'description-proofread') {
        // Block-by-block correction keeps the description structure. The local
        // model fixes Russian text and specification lines; Tajik text goes to
        // TokenPlan, which writes Tajik far more reliably.
        let description = localProduct.description;
        const stats = { changed: 0, total: 0 };
        const sources: string[] = [];
        if (localStatus.available) {
          try {
            setProductSuggestionStage('Локальный ИИ…');
            const proofread = await proofreadDescriptionLocally(description);
            description = proofread.description;
            stats.changed += proofread.changed;
            stats.total += proofread.total;
            sources.push('локальный ИИ');
          } catch (error) {
            localAiNote = error instanceof Error ? error.message : 'Локальный ИИ не ответил.';
          }
        } else {
          localAiNote = localStatus.error;
        }
        const serverLanguages = sources.length ? ['tg'] : ['ru', 'tg'];
        if (!sources.length || countProofreadSegments(description, 'tg') > 0) {
          try {
            setProductSuggestionStage('TokenPlan…');
            const data = await requestServer({ description, languages: serverLanguages });
            if (typeof data.description !== 'string' || !data.description.trim()) throw new Error('Сервер вернул пустой результат');
            description = data.description;
            stats.changed += Number(data.changed) || 0;
            stats.total += Number(data.total) || 0;
            sources.push('TokenPlan');
          } catch (error) {
            if (!sources.length) throw error;
            const reason = error instanceof Error ? error.message : 'TokenPlan не ответил.';
            extraNote = ` Таджикский блок оставлен без изменений: ${reason}`;
            stats.total += countProofreadSegments(description, 'tg');
          }
        }
        result = { description };
        proofreadStats = stats;
        sourceLabel = sources.join(' + ');
      } else if (action === 'category') {
        // The first click applies the best category chosen from all product data;
        // every next click for the same data applies another similar option.
        const rotationKey = categoryRotationKey({ id: snapshot.id, title: productTitle, description: snapshot.description || '', specifications: normalizedSpecifications });
        const cached = categoryRotationRef.current;
        if (cached && cached.key === rotationKey && cached.options.length > 1) {
          const next = nextCategoryOption(cached, snapshot.category_id);
          if (next) {
            categoryRotationRef.current = { ...cached, position: next.position };
            result = { category_id: next.option.id, category_name: next.option.name };
            sourceLabel = `вариант ${next.position + 1} из ${cached.options.length}, ${next.option.source}`;
          }
        }
        if (!sourceLabel) {
          const byRubric = new Map<number, any>(selectableCategories.map((category: any) => [Number(category.rubric_id), category]));
          const byPath = new Map<string, any>(selectableCategories.map((category: any) => [String(category.path || category.name), category]));
          const byId = (id: unknown) => selectableCategories.find((category: any) => category.id === Number(id));
          setProductSuggestionStage('Правила…');
          // With local AI available the server only runs its rule classifier (no TokenPlan call).
          const rules = await requestServer(localStatus.available ? { rules_only: true } : {});
          const serverLabel = rules.source === 'rules' ? (rules.precise ? 'точное правило' : 'правила классификатора') : 'TokenPlan';
          const serverMatch = Number.isSafeInteger(rules.category_id) ? byId(rules.category_id) : null;
          let serverOptions: CategoryOption[] = serverMatch ? [toCategoryOption(serverMatch, serverLabel)] : [];
          const candidatePaths: string[] = Array.isArray(rules.candidates) ? rules.candidates.filter((item: unknown) => typeof item === 'string') : [];
          const candidateOptions = candidatePaths
            .map((path) => byPath.get(path))
            .filter(Boolean)
            .map((category) => toCategoryOption(category, 'кандидат классификатора'));
          let aiOptions: CategoryOption[] = [];
          if (localStatus.available) {
            try {
              setProductSuggestionStage('Локальный ИИ…');
              const ranking = await rankCategoriesLocally(
                localProduct,
                selectableCategories.map((category: any) => ({ path: String(category.path || category.name), rubric_id: Number(category.rubric_id) })),
                candidatePaths,
              );
              const aiLabel = ranking.item ? `локальный ИИ: «${ranking.item}»` : 'локальный ИИ';
              aiOptions = ranking.ranked
                .map((choice) => byRubric.get(choice.rubric_id))
                .filter(Boolean)
                .map((category) => toCategoryOption(category, aiLabel));
              if (!aiOptions.length) localAiNote = 'Локальный ИИ не нашёл подходящую категорию.';
            } catch (error) {
              localAiNote = error instanceof Error ? error.message : 'Локальный ИИ не ответил.';
            }
            if (!aiOptions.length && !serverOptions.length) {
              setProductSuggestionStage('TokenPlan…');
              const data = await requestServer();
              const match = Number.isSafeInteger(data.category_id) ? byId(data.category_id) : null;
              if (match) serverOptions = [toCategoryOption(match, data.source === 'rules' ? 'правила классификатора' : 'TokenPlan')];
            }
          } else {
            localAiNote = localStatus.error;
          }
          // A precise rule (exact product signal) wins; otherwise the AI ranking, which sees all product data, leads.
          const ranked = mergeCategoryOptions(rules.precise === true
            ? [serverOptions, aiOptions, candidateOptions]
            : [aiOptions, serverOptions, candidateOptions]);
          if (!ranked.length) throw new Error(localAiNote || 'Не удалось подобрать категорию. Выберите её вручную.');
          let options = mergeCategoryOptions([ranked, similarCategoryOptions(ranked[0], selectableCategories, 8, productTitle)]);
          if (options.length < 3) options = mergeCategoryOptions([options, similarCategoryOptions(ranked[0], selectableCategories, 4, productTitle, true)]);
          categoryRotationRef.current = { key: rotationKey, options, position: 0 };
          result = { category_id: options[0].id, category_name: options[0].name };
          sourceLabel = options.length > 1 ? `${options[0].source}, вариант 1 из ${options.length}` : options[0].source;
          if (options.length > 1) extraNote = ' Нажмите «Подобрать категорию» ещё раз, чтобы получить другую похожую категорию.';
        }
      } else {
        const data = await requestServer();
        if (typeof data.description !== 'string' || !data.description.trim()) throw new Error('Сервер вернул пустой результат');
        result = { description: data.description };
        sourceLabel = 'шаблон';
      }

      if (snapshotChanged(editingProductRef.current)) {
        setProductSaveError('Данные товара изменились во время запроса. Повторите запрос, чтобы сохранить ваши правки.');
        return;
      }
      setEditingProduct((current: any) => {
        if (snapshotChanged(current)) return current;
        if (action === 'category') return { ...current, category_id: result.category_id, category_name: result.category_name };
        return action === 'title' ? { ...current, title: result.title } : { ...current, description: result.description };
      });
      const unchanged = (action === 'title' && result.title === snapshot.title)
        || ((action === 'description-proofread' || action === 'description') && result.description === snapshot.description)
        || (action === 'category' && result.category_id === snapshot.category_id);
      if (proofreadStats && proofreadStats.total === 0) {
        showNotice('В описании нет текста для исправления: шаблонные абзацы (доставка, призыв к заказу) ИИ не меняет.');
        return;
      }
      const statsNote = proofreadStats && proofreadStats.changed ? ` Исправлено блоков: ${proofreadStats.changed} из ${proofreadStats.total}, структура сохранена.` : '';
      showNotice(`${unchanged ? 'Изменений не требуется' : 'Рекомендация получена'} (${sourceLabel}).${statsNote} Проверьте её перед сохранением товара.${extraNote}${localAiNote ? ` Локальный ИИ не использован: ${localAiNote}` : ''}`);
    } catch (error) {
      console.error('[Product Suggestion]', error);
      setProductSaveError(error instanceof Error ? error.message : 'Не удалось получить рекомендацию');
    } finally {
      setProductSuggestionInProgress(null);
      setProductSuggestionStage('');
    }
  };

  const saveTokenPlanKey = async () => {
    if (!tokenPlanKey.trim() || /\s/.test(tokenPlanKey.trim())) {
      setTokenPlanKeyMessage('Введите ключ TokenPlan без пробелов.');
      return;
    }
    setTokenPlanKeySaving(true);
    setTokenPlanKeyMessage('');
    try {
      const response = await adminFetch('/api/admin/tokenplan-key', {
        method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: tokenPlanKey.trim() }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Не удалось сохранить ключ.');
      setTokenPlanKey('');
      setTokenPlanKeyConfigured(true);
      setTokenPlanKeyMessage(data.message || 'Ключ TokenPlan сохранён.');
    } catch (error) {
      setTokenPlanKeyMessage(error instanceof Error ? error.message : 'Не удалось сохранить ключ.');
    } finally {
      setTokenPlanKeySaving(false);
    }
  };

  const testTokenPlanKey = async () => {
    setTokenPlanKeySaving(true);
    setTokenPlanKeyMessage('Проверка TokenPlan…');
    try {
      const response = await adminFetch('/api/admin/test-tokenplan', { method: 'POST', cache: 'no-store' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Не удалось проверить TokenPlan.');
      setTokenPlanKeyMessage(data.message || 'TokenPlan отвечает, ключ работает.');
    } catch (error) {
      setTokenPlanKeyMessage(error instanceof Error ? error.message : 'Не удалось проверить TokenPlan.');
    } finally {
      setTokenPlanKeySaving(false);
    }
  };

  const manageExtensionKey = async (revoke: boolean) => {
    setExtensionKeySaving(true);
    setExtensionImportKey('');
    setExtensionKeyMessage('');
    try {
      const response = await adminFetch('/api/admin/extension-import-key', {
        method: revoke ? 'DELETE' : 'POST', cache: 'no-store',
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Не удалось изменить ключ привязки.');
      if (!revoke && (typeof data.key !== 'string' || !/^[a-f0-9]{64}$/.test(data.key))) {
        throw new Error('Сервер не вернул ключ привязки. Создайте новый ключ.');
      }
      if (!revoke) setExtensionImportKey(data.key);
      setExtensionKeyMessage(revoke ? 'Ключ отозван, расширения отключены.' : 'Скопируйте ключ в расширение. Он показывается только сейчас.');
    } catch (error) {
      setExtensionKeyMessage(error instanceof Error ? error.message : 'Не удалось изменить ключ привязки.');
    } finally {
      setExtensionKeySaving(false);
    }
  };

  // Сохранение товара в базу
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated || !editingProduct) return;
    if (!editingProduct.title.trim()) {
      setProductSaveError('Укажите название товара');
      return;
    }

    setIsSavingProduct(true);
    setProductSaveError('');

    try {
      const payload = {
        title: editingProduct.title.trim(),
        brand: editingProduct.brand || '',
        manufacturer: editingProduct.manufacturer || '',
        gtin: editingProduct.gtin || '',
        mpn: editingProduct.mpn || '',
        category_id: editingProduct.category_id || null,
        description: editingProduct.description || '',
        original_link: editingProduct.original_link || '',
        delivery_type: editingProduct.delivery_type || 'order',
        status: editingProduct.status || 'active',
        main_image: editingProduct.main_image || (editingProduct.images?.[0] || ''),
        images: editingProduct.images || [],
        video_urls: Array.isArray(editingProduct.video_urls)
          ? editingProduct.video_urls
          : String(editingProduct.video_urls || '').split(/\r?\n/).map((url: string) => url.trim()).filter(Boolean),
        video_url: (Array.isArray(editingProduct.video_urls) ? editingProduct.video_urls[0] : '') || '',
        youtube_url: (Array.isArray(editingProduct.video_urls) ? editingProduct.video_urls[0] : '') || '',
        video_first: Boolean(editingProduct.video_first),
        somon_publish: editingProduct.somon_publish !== false,
        default_weight_kg: editingProduct.default_weight_kg || 0.5,
        specifications: (editingProduct.specifications || []).filter((s: any) => s.name.trim() && s.value.trim()),
        variants: (editingProduct.variants || []).map((variant: any) => ({
          ...variant,
          price_cny: variant.price_cny === '' ? 0 : Number(variant.price_cny),
          weight_kg: Number(variant.weight_kg),
          markup_percent: variant.markup_percent === '' || variant.markup_percent == null ? null : Number(variant.markup_percent),
          price_tjs: variant.price_tjs === '' ? 0 : Number(variant.price_tjs),
          quantity_discount_min: variant.quantity_discount_min === '' ? 0 : Number(variant.quantity_discount_min) || 0,
          quantity_discount_percent: variant.quantity_discount_percent === '' ? 0 : Number(variant.quantity_discount_percent) || 0,
        })),
      };
      const uploadedImages = new Map<string, Promise<string>>();
      const toStoredImage = (image: string): Promise<string> => {
        if (!image.startsWith('data:image/')) return Promise.resolve(image);
        let uploaded = uploadedImages.get(image);
        if (!uploaded) {
          uploaded = (async () => {
            let imageToUpload = image;
            if (imageToUpload.length > 700 * 1024) {
              const blob = await fetch(imageToUpload).then((response) => response.blob());
              imageToUpload = await readImageFile(blob);
            }
            if (imageToUpload.length > 700 * 1024) {
              throw new Error('Не удалось уменьшить размер фото. Загрузите изображение меньшего размера или добавьте его по ссылке.');
            }

            const response = await adminFetch('/api/admin/upload-image', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ image: imageToUpload }),
            });
            if (response.status === 413) {
              throw new Error('Фото слишком большое для загрузки даже после сжатия. Добавьте его по ссылке или выберите другое изображение.');
            }
            const result = await response.json();
            if (!response.ok || typeof result.url !== 'string') {
              throw new Error(result.error || `Не удалось загрузить фото (ошибка ${response.status})`);
            }
            return result.url;
          })();
          uploadedImages.set(image, uploaded);
        }
        return uploaded;
      };
      const storedImages = await Promise.all(payload.images.map(toStoredImage));
      const storedMainImage = await toStoredImage(payload.main_image);
      const storedVariants = await Promise.all(payload.variants.map(async (variant: any) => ({
        ...variant,
        image_url: typeof variant.image_url === 'string'
          ? await toStoredImage(variant.image_url)
          : variant.image_url,
      })));
      payload.images = storedImages;
      payload.main_image = storedMainImage;
      payload.variants = storedVariants;
      const requestBody = JSON.stringify(payload);

      const url = editingProduct.id === 0 ? '/api/admin/products' : `/api/admin/products/${editingProduct.id}`;
      const method = editingProduct.id === 0 ? 'POST' : 'PUT';

      const res = await adminFetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: requestBody,
      });

      const raw = await res.text();
      let data: any = {};
      try {
        data = raw ? JSON.parse(raw) : {};
      } catch {
        data = {};
      }
      if (!res.ok) {
        if (res.status === 413) {
          throw new Error('Слишком большой запрос. Удалите часть текста или ссылок в описании товара и повторите сохранение.');
        }
        throw new Error(data.error || `Сервер вернул ошибку ${res.status}. Повторите попытку`);
      }

      if (editingProduct.id === 0) {
        const created = data.product;
        if (created?.id) {
          setAdminProducts((previous) => [{
            ...created,
            variant_count: Array.isArray(created.variants) ? created.variants.length : 0,
            min_price_tjs: Array.isArray(created.variants) ? Math.min(...created.variants.map((v: any) => Number(v.price_tjs) || 0)) : 0,
            max_price_tjs: Array.isArray(created.variants) ? Math.max(...created.variants.map((v: any) => Number(v.price_tjs) || 0)) : 0,
            specification_count: Array.isArray(created.specifications) ? created.specifications.length : 0,
          }, ...previous]);
          setAdminProductsTotal((total) => total + 1);
        }
      } else {
        setAdminProducts((previous) => previous.map((product) => (
          product.id === editingProduct.id
            ? { ...product, title: editingProduct.title, category_id: editingProduct.category_id, delivery_type: editingProduct.delivery_type, status: editingProduct.status, main_image: editingProduct.main_image, category_name: editingProduct.category_name }
            : product
        )));
      }
      onRefreshCatalog();
      showNotice(editingProduct.id === 0 ? '✓ Новый товар успешно создан!' : '✓ Товар и характеристики обновлены!');
    } catch (err: any) {
      console.error('Ошибка сохранения товара:', err);
      setProductSaveError(err.message || 'Ошибка сети');
    } finally {
      setIsSavingProduct(false);
    }
  };

  const openCategoryEditor = (product: any) => {
    setCategoryEditorProduct(product);
    setCategoryDraftId(product.category_id ? String(product.category_id) : '');
  };

  const handleSaveProductCategory = async () => {
    if (!categoryEditorProduct || !categoryDraftId) return;
    setIsSavingCategory(true);
    try {
      const response = await adminFetch(`/api/admin/products/${categoryEditorProduct.id}/category`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category_id: Number(categoryDraftId) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Не удалось изменить категорию');
      setAdminProducts((previous) => previous.map((product) => (
        product.id === categoryEditorProduct.id
          ? { ...product, category_id: data.category_id, category_name: data.category_name }
          : product
      )));
      setCategoryEditorProduct(null);
      onRefreshCatalog();
      showNotice(`Категория товара обновлена: ${data.category_name}`);
    } catch (error: any) {
      console.error('Ошибка смены категории товара:', error);
      showNotice(error.message || 'Не удалось изменить категорию товара');
    } finally {
      setIsSavingCategory(false);
    }
  };

  // Удаление товара
  const handleDeleteProduct = async (id: number) => {
    if (!isAuthenticated) return;
    if (!confirm('Удалить товар из каталога? Его можно будет восстановить из списка последних удалённых товаров.')) return;
    try {
      const res = await adminFetch(`/api/admin/products/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error((await res.json()).error || `HTTP ${res.status}`);
      setAdminProducts((previous) => previous.filter((product) => product.id !== id));
      setAdminProductsTotal((total) => Math.max(0, total - 1));
      setDeletedProductsLoaded(false);
      void loadAdminProducts();
      onRefreshCatalog();
      showNotice('Товар удалён. Его можно восстановить в разделе «Недавно удалённые».');
    } catch (err) {
      console.error('Ошибка удаления:', err);
      showNotice(err instanceof Error ? err.message : 'Не удалось удалить товар');
    }
  };

  const handleRestoreProduct = async (id: number) => {
    setRestoringProductId(id);
    try {
      const response = await adminFetch(`/api/admin/products/${id}/restore`, { method: 'POST' });
      if (!response.ok) throw new Error((await response.json()).error || `HTTP ${response.status}`);
      await loadAdminData();
      setDeletedProductsLoaded(false);
      if (deletedProductsOpen) void loadDeletedProducts();
      onRefreshCatalog();
      showNotice('Товар восстановлен как черновик. Проверьте его и опубликуйте.');
    } catch (error) {
      console.error('Ошибка восстановления товара:', error);
      showNotice(error instanceof Error ? error.message : 'Не удалось восстановить товар');
    } finally {
      setRestoringProductId(null);
    }
  };

  // Быстрое переключение статуса (active / draft) прямо из списка
  const handleQuickToggleStatus = async (p: any, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAuthenticated) return;
    const newStatus = p.status === 'active' ? 'draft' : 'active';
    try {
      const res = await adminFetch(`/api/admin/products/${p.id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setAdminProducts((prev) =>
          prev.map((item) => (item.id === p.id ? { ...item, status: newStatus } : item))
        );
        onRefreshCatalog();
        showNotice(`Статус товара ${p.base_sku}: ${newStatus === 'active' ? 'Активен на витрине' : 'Перенесен в черновики'}`);
      } else {
        const data = await res.json();
        showNotice(data.error || 'Не удалось изменить статус товара');
      }
    } catch (err) {
      console.error('Ошибка смены статуса:', err);
    }
  };

  // Быстрое переключение типа доставки (В наличии / Под заказ)
  const handleQuickToggleDelivery = async (p: any, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAuthenticated) return;
    const newDelivery = p.delivery_type === 'stock' ? 'order' : 'stock';
    try {
      const res = await adminFetch(`/api/admin/products/${p.id}/delivery`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ delivery_type: newDelivery }),
      });
      if (res.ok) {
        setAdminProducts((prev) =>
          prev.map((item) => (item.id === p.id ? { ...item, delivery_type: newDelivery } : item))
        );
        onRefreshCatalog();
        showNotice(`Доставка для ${p.base_sku}: ${newDelivery === 'stock' ? 'В наличии' : 'Доставка 12–35 дней'}`);
      }
    } catch (err) {
      console.error('Ошибка смены доставки:', err);
    }
  };

  // Быстрая правка цены с телефона: загружаем варианты товара и меняем только розничную цену.
  const openQuickPrice = async (p: any) => {
    setQuickPrice({ product: p, variants: [], drafts: {}, all: '', loading: true, saving: false, error: '' });
    try {
      const response = await adminFetch(`/api/admin/products/${p.id}`, { cache: 'no-store' });
      if (response.status === 401) {
        handleLogout();
        throw new Error('Сессия администратора истекла. Войдите снова.');
      }
      const details = await response.json().catch(() => null);
      if (!response.ok || !details) throw new Error(details?.error || `Не удалось загрузить варианты (HTTP ${response.status})`);
      const variants: any[] = Array.isArray(details.variants) ? details.variants : [];
      setQuickPrice((current) => current && current.product.id === p.id ? {
        ...current,
        variants,
        drafts: Object.fromEntries(variants.map((variant) => [variant.id, String(Number(variant.price_tjs) || '')])),
        loading: false,
      } : current);
    } catch (error) {
      setQuickPrice((current) => current && current.product.id === p.id ? {
        ...current,
        loading: false,
        error: error instanceof Error ? error.message : 'Не удалось загрузить варианты',
      } : current);
    }
  };

  const saveQuickPrice = async () => {
    if (!quickPrice || quickPrice.saving) return;
    const changed = quickPrice.variants.filter((variant) => {
      const draft = quickPrice.drafts[variant.id] ?? '';
      return draft !== '' && Number(draft) !== Number(variant.price_tjs);
    });
    const invalid = changed.find((variant) => !/^\d+$/.test(quickPrice.drafts[variant.id] ?? ''));
    if (invalid) {
      setQuickPrice({ ...quickPrice, error: 'Цена должна быть целым числом без копеек.' });
      return;
    }
    if (changed.length === 0) {
      setQuickPrice(null);
      return;
    }
    setQuickPrice({ ...quickPrice, saving: true, error: '' });
    try {
      for (const variant of changed) {
        const response = await adminFetch(`/api/admin/variants/${variant.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            color: variant.color,
            size: variant.size,
            price_cny: variant.price_cny,
            price_tjs: Number(quickPrice.drafts[variant.id]),
            weight_kg: variant.weight_kg,
            volume_m3: variant.volume_m3,
            stock: variant.stock,
            image_url: variant.image_url || '',
          }),
        });
        if (!response.ok) {
          const data = await response.json().catch(() => null) as { error?: string } | null;
          throw new Error(data?.error || `Не удалось сохранить цену (HTTP ${response.status})`);
        }
      }
      const prices = quickPrice.variants
        .map((variant) => Number(quickPrice.drafts[variant.id] ?? variant.price_tjs) || 0)
        .filter((price) => price > 0);
      const productId = quickPrice.product.id;
      setAdminProducts((prev) => prev.map((item) => item.id === productId ? {
        ...item,
        min_price_tjs: prices.length ? Math.min(...prices) : 0,
        max_price_tjs: prices.length ? Math.max(...prices) : 0,
      } : item));
      onRefreshCatalog();
      showNotice(`Цена ${quickPrice.product.base_sku} сохранена`);
      setQuickPrice(null);
    } catch (error) {
      setQuickPrice((current) => current && { ...current, saving: false, error: error instanceof Error ? error.message : 'Не удалось сохранить цену' });
    }
  };

  // Копирование артикула SKU
  const handleCopySku =(sku: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(sku).then(() => {
      showNotice(`Артикул ${sku} скопирован в буфер!`);
    });
  };

  // Тестирование Gemini
  const handleTestGemini = async () => {
    if (!isAuthenticated || !geminiTestInput.trim()) return;
    setIsGeminiTesting(true);
    setGeminiResult(null);

    try {
      const res = await adminFetch('/api/admin/test-gemini', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title: geminiTestInput }),
      });
      const data = await res.json();
      setGeminiResult(data.result);
    } catch (err: any) {
      setGeminiResult({ error: err.message });
    } finally {
      setIsGeminiTesting(false);
    }
  };

  // ==========================================
  // ФИЛЬТРАЦИЯ И СОРТИРОВКА В НАВИГАТОРЕ ТОВАРОВ
  // ==========================================
  const filteredAdminProducts = useMemo(() => {
    return adminProducts
      .filter((p) => {
        // Поиск по ключевому слову
        if (navSearch.trim()) {
          const q = navSearch.toLowerCase().trim();
          const titleMatch = (p.title || '').toLowerCase().includes(q);
          const skuMatch = (p.base_sku || '').toLowerCase().includes(q);
          const descMatch = (p.description || '').toLowerCase().includes(q);
          const specsMatch = (p.specifications || []).some(
            (s: any) => (s.name || '').toLowerCase().includes(q) || (s.value || '').toLowerCase().includes(q)
          );
          const variantMatch = false;

          if (!titleMatch && !skuMatch && !descMatch && !specsMatch && !variantMatch) {
            return false;
          }
        }

        // Фильтр по категории
        if (navCategory !== 'all') {
          if (p.category_name !== navCategory) return false;
        }

        // Фильтр по доставке
        if (navDelivery === 'stock' && p.delivery_type !== 'stock') return false;
        if (navDelivery === 'order' && p.delivery_type === 'stock') return false;

        // Фильтр по статусу
        if (navStatus === 'active' && p.status !== 'active') return false;
        if (navStatus === 'draft' && p.status !== 'draft') return false;

        return true;
      })
      .sort((a, b) => {
        if (navSort === 'newest') return b.id - a.id;
        if (navSort === 'title') return a.title.localeCompare(b.title);
        if (navSort === 'variants') return (b.variant_count || 0) - (a.variant_count || 0);
        if (navSort === 'popular') return (b.views_count || 0) - (a.views_count || 0);

        if (navSort === 'price_asc') return (a.min_price_tjs || 0) - (b.min_price_tjs || 0);
        if (navSort === 'price_desc') return (b.min_price_tjs || 0) - (a.min_price_tjs || 0);
        return 0;
      });
  }, [adminProducts, navSearch, navCategory, navDelivery, navStatus, navSort]);

  useEffect(() => {
    setAdminProductWindowStart(0);
  }, [navSearch, navCategory, navDelivery, navStatus, navSort, navViewMode]);

  const availableCategoryNames = useMemo(() => {
    const set = new Set<string>();
    adminProducts.forEach((p) => {
      if (p.category_name) set.add(p.category_name);
    });
    return Array.from(set);
  }, [adminProducts]);

  const visibleAdminProducts = useMemo(
    () => filteredAdminProducts.slice(adminProductWindowStart, adminProductWindowStart + 100),
    [filteredAdminProducts, adminProductWindowStart],
  );

  // ==========================================
  // ЭКРАН ВХОДА (ЕСЛИ НЕ АВТОРИЗОВАН)
  // ==========================================
  if (!isAuthenticated) {
    return (
      <div className="mx-auto flex min-h-[50vh] max-w-md items-center justify-center px-4">
        <div className="w-full space-y-4">
          {loginError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs font-semibold text-red-700 text-center">
              {loginError}
            </div>
          )}
          <button
            type="button"
            onClick={openTelegramLogin}
            disabled={isLoggingIn || !isTelegramLoginReady}
            className="w-full rounded-xl bg-[#229ed9] py-4 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#168ac2] disabled:opacity-50"
          >
            {isLoggingIn ? t('telegramChecking') : isTelegramLoginReady ? t('telegramLogin') : t('telegramLoading')}
          </button>
        </div>
      </div>
    );
  }

  // ==========================================
  // ЭКРАН АДМИНИСТРАТОРА
  // ==========================================
  type AdminTabId = typeof activeTab;
  const openOrdersTab = () => { setActiveTab('orders'); loadOrders(); };
  const adminNavGroups: Array<{ title: string; tabs: Array<{ id: AdminTabId; label: string; icon: React.ReactNode; action: () => void; badge?: number }> }> = [
    {
      title: 'Продажи',
      tabs: [
        { id: 'products', label: `${t('adminCatalog')} (${adminProducts.length})`, icon: <Layers className="h-4 w-4 text-emerald-400" />, action: () => setActiveTab('products') },
        { id: 'orders', label: t('adminOrders'), icon: <Package className="h-4 w-4 text-amber-400" />, action: openOrdersTab, badge: orders.length || undefined },
        { id: 'chats', label: 'Чаты', icon: <MessageSquare className="h-4 w-4 text-emerald-400" />, action: () => setActiveTab('chats'), badge: chatUnread || undefined },
        { id: 'discounts', label: 'Скидки', icon: <Percent className="h-4 w-4 text-amber-500" />, action: () => setActiveTab('discounts') },
        { id: 'promotions', label: 'Акции', icon: <Sparkles className="h-4 w-4 text-purple-400" />, action: () => setActiveTab('promotions') },
        { id: 'instagram_reels', label: 'Reels и TikTok', icon: <Instagram className="h-4 w-4 text-pink-500" />, action: () => setActiveTab('instagram_reels') },
      ],
    },
    {
      title: 'Аналитика и обратная связь',
      tabs: [
        { id: 'visitors', label: 'Посещения', icon: <Eye className="h-4 w-4 text-sky-500" />, action: () => { setActiveTab('visitors'); void loadVisitAnalytics(); } },
        { id: 'searches', label: 'Поиски', icon: <Search className="h-4 w-4 text-amber-500" />, action: () => { setActiveTab('searches'); void loadSearchAnalytics(); } },
        { id: 'feedback', label: 'Предложения', icon: <MessageSquare className="h-4 w-4 text-emerald-500" />, action: () => { setActiveTab('feedback'); void loadFeedback(); } },
        { id: 'reviews', label: 'Отзывы', icon: <Star className="h-4 w-4 text-amber-500" />, action: () => setActiveTab('reviews') },
      ],
    },
    {
      title: 'Инструменты',
      tabs: [
        { id: 'gemini_ai', label: t('adminAi'), icon: <Sparkles className="h-4 w-4 text-purple-400" />, action: () => setActiveTab('gemini_ai') },
        { id: 'settings', label: t('adminSettings'), icon: <Settings className="h-4 w-4 text-blue-400" />, action: () => setActiveTab('settings') },
        { id: 'content', label: 'Контент сайта', icon: <FileCode className="h-4 w-4 text-emerald-500" />, action: () => setActiveTab('content') },
      ],
    },
  ];
  const activeTabLabel = adminNavGroups.flatMap((group) => group.tabs).find((tab) => tab.id === activeTab)?.label || '';
  const newOrdersCount = orders.filter((order) => order.status === 'new').length;
  const isMoreTabActive = activeTab !== 'products' && activeTab !== 'orders';

  return (
    <div className="admin-shell mx-auto w-full min-w-0 max-w-7xl space-y-3 py-2">

      {/* Toast Notification */}
      {feedbackNotice && (
        <div role="status" className="fixed inset-x-3 top-3 z-[90] flex items-center gap-2 rounded-2xl border border-amber-400/40 bg-black px-4 py-3 text-xs font-bold text-amber-400 shadow-2xl sm:inset-x-auto sm:right-5 sm:top-5 sm:animate-bounce">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span className="min-w-0 break-words">{feedbackNotice}</span>
        </div>
      )}

      {/* Верхняя шапка */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-2">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onBack}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-900 sm:h-9 sm:w-9 sm:rounded-lg"
            title={t('adminBack')}
            aria-label={t('adminBack')}
          >
            <ArrowLeft className="h-5 w-5 sm:h-4 sm:w-4" />
          </button>

          <img
            src="/assets/aistudio/photo_2026-06-11_22-16-50_6464a600.jpg"
            alt="M.Savdo"
            className="h-10 w-10 shrink-0 rounded-xl border-2 border-amber-400 object-cover shadow-xs"
          />
          <div className="min-w-0">
            <h1 className="font-heading text-base font-extrabold text-slate-900">MSAVDO</h1>
            <p className="truncate text-[11px] font-semibold text-slate-500 md:hidden">{activeTabLabel}</p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setIsExportModalOpen(true)}
            className="hidden items-center gap-1 rounded-lg border border-amber-400/40 bg-black px-2.5 py-1.5 text-[11px] font-bold text-amber-400 transition-colors hover:bg-zinc-800 md:inline-flex"
            title="Получить готовые файлы Chrome-расширения"
          >
            <FileCode className="h-3.5 w-3.5" />
            <span>{t('chromeExtension')}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsImportModalOpen(true)}
            className="hidden items-center gap-1 rounded-lg bg-amber-400 px-2.5 py-1.5 text-[11px] font-black text-black transition-all hover:bg-amber-300 md:inline-flex"
            title="Вставить исходный HTML-код страницы или window.context для строгого ИИ-анализа"
          >
            <Code2 className="h-4 w-4" />
            <span>⚡ {t('pastePageCode')}</span>
          </button>

          <button
            type="button"
            onClick={loadAdminData}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 md:h-9 md:w-9 md:rounded-lg"
            title="Обновить данные"
            aria-label="Обновить данные"
          >
            <RefreshCw className={`h-5 w-5 md:h-4 md:w-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="hidden items-center gap-1 rounded-lg bg-red-50 px-2.5 py-1.5 text-[11px] font-semibold text-red-700 transition-colors hover:bg-red-100 md:inline-flex"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>{t('logout')}</span>
          </button>
        </div>
      </div>

      {/* Вкладки админки (планшет и компьютер; на телефоне — нижняя панель) */}
      <nav className="hidden gap-3 border-b border-slate-200 pb-3 text-[11px] font-bold md:grid md:grid-cols-2 xl:grid-cols-3" aria-label="Разделы панели администратора">
        {adminNavGroups.map((group) => (
          <section key={group.title} className="min-w-0 border-b border-slate-200 py-2">
            <button type="button" aria-expanded={contentGroupsOpen[group.title] || group.title === 'Продажи'} onClick={() => setContentGroupsOpen((current) => ({ ...current, [group.title]: !current[group.title] }))}
              className="flex w-full items-center justify-between px-1 text-left text-[10px] font-extrabold uppercase text-slate-500">
              <span>{group.title}</span><ChevronDown className={`h-3.5 w-3.5 transition-transform ${contentGroupsOpen[group.title] || group.title === 'Продажи' ? 'rotate-180' : ''}`} />
            </button>
            {(contentGroupsOpen[group.title] || group.title === 'Продажи') && <div className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-3 xl:grid-cols-4">
              {group.tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={tab.action}
                  aria-current={activeTab === tab.id ? 'page' : undefined}
                  className={`flex min-h-10 min-w-0 items-center gap-1.5 rounded-lg px-2 py-2 text-left transition-colors ${
                    activeTab === tab.id ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-white hover:text-slate-900'
                  }`}
                >
                  {tab.icon}<span className="truncate">{tab.label}</span>
                  {tab.badge && <span className="ml-auto rounded-full bg-amber-400 px-1.5 py-0.5 text-[9px] font-black text-black">{tab.badge}</span>}
                </button>
              ))}
            </div>}
          </section>
        ))}
      </nav>

      {/* Нижняя панель разделов на телефоне: под большим пальцем */}
      <nav
        aria-label="Разделы панели администратора"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] shadow-[0_-8px_24px_rgba(15,23,42,0.08)] backdrop-blur md:hidden"
      >
        {[
          { key: 'products', label: 'Товары', icon: <Layers className="h-5 w-5" />, active: activeTab === 'products', onClick: () => { setIsMoreMenuOpen(false); setActiveTab('products'); } },
          { key: 'orders', label: 'Заказы', icon: <Package className="h-5 w-5" />, active: activeTab === 'orders', onClick: () => { setIsMoreMenuOpen(false); openOrdersTab(); }, badge: newOrdersCount },
          { key: 'import', label: 'Импорт', icon: <Code2 className="h-5 w-5" />, active: false, onClick: () => { setIsMoreMenuOpen(false); setIsImportModalOpen(true); }, accent: true },
          { key: 'more', label: 'Ещё', icon: <MoreHorizontal className="h-5 w-5" />, active: isMoreTabActive || isMoreMenuOpen, onClick: () => setIsMoreMenuOpen((open) => !open) },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={item.onClick}
            aria-current={item.active && item.key !== 'more' ? 'page' : undefined}
            aria-expanded={item.key === 'more' ? isMoreMenuOpen : undefined}
            className={`relative flex min-h-[60px] flex-col items-center justify-center gap-0.5 text-[11px] font-bold transition-colors ${
              item.accent ? 'text-black' : item.active ? 'text-slate-950' : 'text-slate-500'
            }`}
          >
            <span className={`flex h-8 w-12 items-center justify-center rounded-full ${
              item.accent ? 'bg-amber-400 shadow-sm' : item.active ? 'bg-slate-900 text-amber-400' : ''
            }`}>
              {item.icon}
            </span>
            <span>{item.label}</span>
            {Boolean(item.badge) && (
              <span className="absolute right-[calc(50%-1.75rem)] top-1 min-w-5 rounded-full bg-red-600 px-1 text-center text-[10px] font-black leading-5 text-white">{item.badge}</span>
            )}
          </button>
        ))}
      </nav>

      {/* Лист «Ещё»: остальные разделы, расширение и выход */}
      {isMoreMenuOpen && (
        <div className="fixed inset-0 z-[35] md:hidden" role="presentation" onClick={() => setIsMoreMenuOpen(false)}>
          <div className="absolute inset-0 bg-slate-950/40" />
          <section
            role="dialog"
            aria-modal="true"
            aria-label="Все разделы админки"
            onClick={(event) => event.stopPropagation()}
            className="absolute inset-x-0 bottom-0 max-h-[80dvh] overflow-y-auto rounded-t-3xl bg-white px-4 pt-3 pb-[calc(76px+env(safe-area-inset-bottom))] shadow-2xl"
          >
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-200" aria-hidden="true" />
            {adminNavGroups.map((group) => (
              <div key={group.title} className="mb-3">
                <h2 className="mb-1.5 px-1 text-[11px] font-extrabold uppercase text-slate-400">{group.title}</h2>
                <div className="grid grid-cols-2 gap-2">
                  {group.tabs.filter((tab) => tab.id !== 'products' && tab.id !== 'orders').map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => { tab.action(); setIsMoreMenuOpen(false); window.scrollTo({ top: 0 }); }}
                      aria-current={activeTab === tab.id ? 'page' : undefined}
                      className={`flex min-h-12 min-w-0 items-center gap-2 rounded-2xl border px-3 text-left text-sm font-bold ${
                        activeTab === tab.id ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-slate-50 text-slate-700'
                      }`}
                    >
                      {tab.icon}<span className="truncate">{tab.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => { setIsMoreMenuOpen(false); setIsExportModalOpen(true); }}
                className="flex min-h-12 items-center gap-2 rounded-2xl border border-amber-400/40 bg-black px-3 text-sm font-bold text-amber-400"
              >
                <FileCode className="h-4 w-4" /><span className="truncate">{t('chromeExtension')}</span>
              </button>
              <button
                type="button"
                onClick={() => { setIsMoreMenuOpen(false); handleLogout(); }}
                className="flex min-h-12 items-center gap-2 rounded-2xl bg-red-50 px-3 text-sm font-bold text-red-700"
              >
                <LogOut className="h-4 w-4" /><span>{t('logout')}</span>
              </button>
            </div>
          </section>
        </div>
      )}

      {/* ========================================== */}
      {/* ВКЛАДКА 1: НАВИГАТОР ТОВАРОВ И КАТАЛОГА */}
      {/* ========================================== */}
      {activeTab === 'promotions' && <PromotionsAdmin products={adminProducts} categories={categories} />}
      {activeTab === 'discounts' && <ProductDiscountsAdmin products={adminProducts} onSaved={() => { void loadAdminData(); }} />}
      {activeTab === 'feedback' && (
        <section className="space-y-3 py-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-bold text-slate-900">Пожелания клиентов</h2>
            <button type="button" disabled={feedbackLoading} onClick={() => void loadFeedback()}
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold disabled:opacity-50">
              Обновить
            </button>
          </div>
          {feedbackError && <p role="alert" className="text-sm text-red-700">{feedbackError}</p>}
          {feedbackLoading && customerFeedback.length === 0 && <p className="text-sm text-slate-500">Загрузка…</p>}
          {!feedbackLoading && !feedbackError && customerFeedback.length === 0 && (
            <p className="text-sm text-slate-500">Предложений пока нет.</p>
          )}
          {customerFeedback.map((item) => (
            <article key={item.id} className="space-y-2 rounded-xl border border-slate-200 bg-white p-3">
              <time dateTime={item.created_at} className="block text-xs text-slate-500">
                {new Date(item.created_at).toLocaleString('ru-RU', { timeZone: 'Asia/Dushanbe' })}
              </time>
              {item.product_wish && <div><h3 className="text-xs font-bold text-slate-700">Желаемые товары</h3>
                <p className="whitespace-pre-wrap break-words text-sm text-slate-900">{item.product_wish}</p></div>}
              {item.suggestion && <div><h3 className="text-xs font-bold text-slate-700">Улучшение сервиса</h3>
                <p className="whitespace-pre-wrap break-words text-sm text-slate-900">{item.suggestion}</p></div>}
              {item.error_report && <div><h3 className="text-xs font-bold text-red-700">Ошибка</h3>
                <p className="whitespace-pre-wrap break-words text-sm text-slate-900">{item.error_report}</p></div>}
            </article>
          ))}
          {feedbackHasMore && <button type="button" disabled={feedbackLoading}
            onClick={() => void loadFeedback(customerFeedback[customerFeedback.length - 1]?.id)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold disabled:opacity-50">
            {feedbackLoading ? 'Загрузка…' : 'Показать ещё'}
          </button>}
        </section>
      )}
      {activeTab === 'reviews' && <ProductReviewsAdmin />}
      {activeTab === 'chats' && <ChatDispatcher onUnreadChange={setChatUnread} />}
      {activeTab === 'instagram_reels' && <InstagramReelsAdmin onOpenSettings={() => setActiveTab('settings')} />}
      {activeTab === 'content' && (
        <section className="space-y-4 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><h2 className="text-lg font-bold text-slate-900">Контент сайта</h2><p className="text-xs text-slate-500">Публичные FAQ, правила, версии изменений и ссылки на соцсети.</p></div>
            <button type="button" disabled={contentSaving} onClick={() => void saveSiteContent()} className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white disabled:opacity-50"><Save className="h-4 w-4" />{contentSaving ? 'Сохранение…' : 'Сохранить публикацию'}</button>
          </div>
          {contentMessage && <p role="status" className="rounded-lg bg-slate-100 p-3 text-xs font-semibold text-slate-700">{contentMessage}</p>}
          <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between"><h3 className="font-bold text-slate-900">Частые вопросы</h3><button type="button" onClick={() => setSiteContent((current: any) => ({ ...current, faq: [...current.faq, { question: '', answer: '' }] }))} className="rounded-lg border border-emerald-300 px-3 py-1.5 text-xs font-bold text-emerald-700">Добавить вопрос</button></div>
            {siteContent.faq.map((item: { question: string; answer: string }, index: number) => <div key={index} className="grid gap-2 rounded-xl border border-slate-200 p-3 md:grid-cols-[1fr_1.5fr_auto]"><input value={item.question} maxLength={300} placeholder="Вопрос" onChange={(event) => setSiteContent((current: any) => ({ ...current, faq: current.faq.map((entry: any, itemIndex: number) => itemIndex === index ? { ...entry, question: event.target.value } : entry) }))} className="rounded-lg border border-slate-300 p-2 text-sm" /><textarea value={item.answer} maxLength={3000} placeholder="Ответ" rows={2} onChange={(event) => setSiteContent((current: any) => ({ ...current, faq: current.faq.map((entry: any, itemIndex: number) => itemIndex === index ? { ...entry, answer: event.target.value } : entry) }))} className="rounded-lg border border-slate-300 p-2 text-sm" /><button type="button" onClick={() => setSiteContent((current: any) => ({ ...current, faq: current.faq.filter((_: any, itemIndex: number) => itemIndex !== index) }))} className="self-start rounded-lg border border-red-300 px-3 py-2 text-xs font-bold text-red-700">Удалить</button></div>)}
          </section>
          <section className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 md:grid-cols-2">
            <h3 className="md:col-span-2 font-bold text-slate-900">Правила и версия</h3>
            {(['title', 'version', 'updatedAt', 'changeNote'] as const).map((field) => <label key={field} className="text-xs font-bold text-slate-700">{field === 'title' ? 'Заголовок' : field === 'version' ? 'Версия' : field === 'updatedAt' ? 'Дата редакции' : 'Что изменилось'}<input value={siteContent.rules[field]} maxLength={field === 'changeNote' ? 1000 : 200} onChange={(event) => setSiteContent((current: any) => ({ ...current, rules: { ...current.rules, [field]: event.target.value } }))} className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm font-normal" /></label>)}
            <label className="md:col-span-2 text-xs font-bold text-slate-700">Текст правил<textarea value={siteContent.rules.body} maxLength={30000} rows={10} onChange={(event) => setSiteContent((current: any) => ({ ...current, rules: { ...current.rules, body: event.target.value } }))} className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm font-normal" /></label>
          </section>
          <section className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 md:grid-cols-3"><h3 className="md:col-span-3 font-bold text-slate-900">Социальные сети</h3>{(['telegram', 'instagram', 'youtube'] as const).map((network) => <label key={network} className="text-xs font-bold capitalize text-slate-700">{network}<input type="url" value={siteContent.social[network]} onChange={(event) => setSiteContent((current: any) => ({ ...current, social: { ...current.social, [network]: event.target.value } }))} className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm font-normal" /></label>)}</section>
          <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4"><h3 className="mb-2 font-bold text-slate-900">История публикаций</h3>{siteContentHistory.length === 0 ? <p className="text-xs text-slate-500">История появится после первого сохранения.</p> : <div className="space-y-2">{siteContentHistory.map((entry, index) => <div key={`${entry.savedAt}-${index}`} className="rounded-lg border border-slate-200 bg-white p-3 text-xs"><strong>Версия {entry.version}</strong> · {entry.updatedAt} · сохранено {new Date(entry.savedAt).toLocaleString('ru-RU')}<p className="mt-1 text-slate-600">{entry.changeNote}</p></div>)}</div>}</section>
        </section>
      )}
      {activeTab === 'products' && (
        <div className="space-y-4">
          {adminProductsError && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
              {adminProductsError} Показанный список может быть устаревшим. Нажмите «Обновить данные».
            </div>
          )}
          
          {/* Сводные KPI метрики каталога */}
          <div className="-mx-1 flex snap-x gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:grid sm:grid-cols-5 sm:gap-3 sm:overflow-visible sm:p-0">
            <div className="min-w-[8.5rem] shrink-0 snap-start bg-white p-3 sm:min-w-0 sm:p-3.5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[11px] text-slate-500 font-medium block">Всего товаров:</span>
              <span className="text-xl font-extrabold text-slate-900 font-mono mt-0.5 block">{adminProductsTotal}</span>
            </div>
            <div className="min-w-[8.5rem] shrink-0 snap-start bg-white p-3 sm:min-w-0 sm:p-3.5 rounded-2xl border border-emerald-200 bg-emerald-50/30 shadow-xs">
              <span className="text-[11px] text-emerald-700 font-medium block flex items-center gap-1">
                <Truck className="w-3 h-3" />
                <span>В наличии (Душанбе):</span>
              </span>
              <span className="text-xl font-extrabold text-emerald-900 font-mono mt-0.5 block">
                {adminStockCount}
              </span>
            </div>
            <div className="min-w-[8.5rem] shrink-0 snap-start bg-white p-3 sm:min-w-0 sm:p-3.5 rounded-2xl border border-amber-200 bg-amber-50/30 shadow-xs">
              <span className="text-[11px] text-amber-700 font-medium block flex items-center gap-1">
                <Clock className="w-3 h-3" />
                <span>Доставка 12–35 дней:</span>
              </span>
              <span className="text-xl font-extrabold text-amber-900 font-mono mt-0.5 block">
                {adminProductsTotal - adminStockCount}
              </span>
            </div>
            <div className="min-w-[8.5rem] shrink-0 snap-start bg-white p-3 sm:min-w-0 sm:p-3.5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[11px] text-slate-500 font-medium block">Черновики (скрытые):</span>
              <span className="text-xl font-extrabold text-slate-600 font-mono mt-0.5 block">
                {adminDraftCount}
              </span>
            </div>
            <div className="min-w-[8.5rem] shrink-0 snap-start bg-white p-3 sm:min-w-0 sm:p-3.5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[11px] text-slate-500 font-medium block">Всего SKU опций:</span>
              <span className="text-xl font-extrabold text-purple-700 font-mono mt-0.5 block">
                {adminVariantCount}
              </span>
            </div>
          </div>

          {/* Поиск: на телефоне прилипает к верху экрана, рядом — создание товара и переключатель вида */}
          <div className="sticky top-0 z-20 -mx-1.5 border-b border-slate-200 bg-white/95 px-1.5 py-2 backdrop-blur md:static md:mx-0 md:rounded-3xl md:border md:p-4 md:shadow-xs">
            <div className="flex items-center gap-2">
              <div className="relative min-w-0 flex-1 md:max-w-xl">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  inputMode="search"
                  enterKeyHint="search"
                  autoComplete="off"
                  value={navSearch}
                  onChange={(e) => setNavSearch(e.target.value)}
                  aria-label="Поиск товаров"
                  placeholder="Название, артикул MS-…, цвет"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-11 text-xs font-semibold transition-all focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400 [&::-webkit-search-cancel-button]:hidden"
                />
                {navSearch && (
                  <button
                    type="button"
                    onClick={() => setNavSearch('')}
                    aria-label="Очистить поиск"
                    className="absolute right-0 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-slate-400 hover:text-slate-600 md:h-9 md:w-9"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsImportModalOpen(true)}
                  className="hidden items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2.5 text-xs font-black text-black shadow-xs transition-colors hover:bg-amber-300 md:inline-flex"
                  title="Вставить HTML-код страницы или window.context"
                >
                  <Code2 className="h-3.5 w-3.5" />
                  <span>Вставить код страницы</span>
                </button>

                <button
                  type="button"
                  onClick={handleOpenCreateModal}
                  aria-label="Создать товар вручную"
                  className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 text-xs font-bold text-white shadow-xs transition-colors hover:bg-emerald-700 md:h-auto md:px-3.5 md:py-2.5"
                >
                  <Plus className="h-4 w-4 md:h-3.5 md:w-3.5" />
                  <span className="hidden md:inline">+ Создать вручную</span>
                </button>

                {/* Переключатель вида — только на широком экране, на телефоне всегда карточки */}
                <div className="hidden rounded-xl border border-slate-200 bg-slate-100 p-1 md:flex">
                  <button
                    type="button"
                    onClick={() => setNavViewMode('table')}
                    className={`p-1.5 rounded-lg transition-colors ${
                      navViewMode === 'table' ? 'bg-white text-black shadow-xs font-bold' : 'text-slate-500 hover:text-slate-800'
                    }`}
                    title="Табличный вид"
                  >
                    <List className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setNavViewMode('cards')}
                    className={`p-1.5 rounded-lg transition-colors ${
                      navViewMode === 'cards' ? 'bg-white text-black shadow-xs font-bold' : 'text-slate-500 hover:text-slate-800'
                    }`}
                    title="Карточный вид"
                  >
                    <LayoutGrid className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* ИНТЕРАКТИВНЫЙ НАВИГАТОР: КАТАЛОГ И ФИЛЬТРЫ */}
          <div className="bg-white border border-slate-200 rounded-2xl p-2.5 sm:rounded-3xl sm:p-5 shadow-xs space-y-2.5 sm:space-y-4">
            
            {/* Каталог категорий (Навигатор) */}
            <div className="-mx-1 flex items-center gap-1.5 overflow-x-auto px-1 pb-1 scrollbar-none text-xs">
              <span className="hidden text-[11px] font-bold text-slate-400 uppercase tracking-wider mr-1 shrink-0 md:inline">
                Каталог:
              </span>
              <button
                onClick={() => setNavCategory('all')}
                className={`px-3 py-1.5 rounded-xl transition-all shrink-0 font-bold ${
                  navCategory === 'all'
                    ? 'bg-black text-amber-400 shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Все категории ({adminProductsTotal})
              </button>
              {availableCategoryNames.map((catName) => {
                const count = adminProducts.filter((p) => p.category_name === catName).length;
                const isSelected = navCategory === catName;
                return (
                  <button
                    key={catName}
                    onClick={() => setNavCategory(catName)}
                    className={`px-3 py-1.5 rounded-xl transition-all shrink-0 font-semibold ${
                      isSelected
                        ? 'bg-black text-amber-400 shadow-xs font-bold'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {catName} ({count})
                  </button>
                );
              })}
            </div>

            {/* Фильтры и сортировка */}
            <div className="flex flex-col gap-2 border-t border-slate-100 pt-2 text-xs md:flex-row md:flex-wrap md:items-center md:justify-between md:gap-3">
              <div className="-mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-1 scrollbar-none md:mx-0 md:flex-wrap md:overflow-visible md:p-0">
                {/* Фильтр доставки */}
                <div className="flex shrink-0 items-center gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200">
                  <button
                    onClick={() => setNavDelivery('all')}
                    className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
                      navDelivery === 'all' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-500'
                    }`}
                  >
                    Все типы
                  </button>
                  <button
                    onClick={() => setNavDelivery('stock')}
                    className={`px-2.5 py-1 rounded-lg font-medium transition-colors flex items-center gap-1 ${
                      navDelivery === 'stock' ? 'bg-emerald-600 text-white shadow-xs font-bold' : 'text-slate-600'
                    }`}
                  >
                    <span>В наличии</span>
                  </button>
                  <button
                    onClick={() => setNavDelivery('order')}
                    className={`px-2.5 py-1 rounded-lg font-medium transition-colors flex items-center gap-1 ${
                      navDelivery === 'order' ? 'bg-amber-400 text-black shadow-xs font-bold' : 'text-slate-600'
                    }`}
                  >
                    <span>Под заказ</span>
                  </button>
                </div>

                {/* Фильтр статуса */}
                <div className="flex shrink-0 items-center gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200">
                  <button
                    onClick={() => setNavStatus('all')}
                    className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
                      navStatus === 'all' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-500'
                    }`}
                  >
                    {t('allStatuses')}
                  </button>
                  <button
                    onClick={() => setNavStatus('active')}
                    className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
                      navStatus === 'active' ? 'bg-emerald-100 text-emerald-800 font-bold' : 'text-slate-600'
                    }`}
                  >
                    {t('active')}
                  </button>
                  <button
                    onClick={() => setNavStatus('draft')}
                    className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
                      navStatus === 'draft' ? 'bg-amber-100 text-amber-800 font-bold' : 'text-slate-600'
                    }`}
                  >
                    {t('drafts')}
                  </button>
                </div>
              </div>

              {/* Сортировка */}
              <div className="flex items-center gap-2">
                <span className="shrink-0 text-slate-400 font-medium">{t('sortBy')}</span>
                <select
                  value={navSort}
                  onChange={(e: any) => setNavSort(e.target.value)}
                  className="min-w-0 flex-1 p-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none md:flex-none"
                >
                  <option value="newest">{t('newestAdmin')}</option>
                  <option value="title">{t('titleAscending')}</option>
                  <option value="price_asc">{t('priceAscending')}</option>
                  <option value="price_desc">{t('priceDescending')}</option>
                  <option value="variants">{t('variantCount')}</option>
                  <option value="popular">{t('adminPopularity')}</option>
                </select>
              </div>
            </div>

          </div>

          {/* СПИСОК ТОВАРОВ В НАВИГАТОРЕ */}
          {filteredAdminProducts.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-3xl p-12 text-center space-y-3 shadow-xs">
              <Search className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="text-base font-bold text-slate-900">Товары не найдены</h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Попробуйте изменить поисковый запрос, сбросить фильтры категорий или создать новый товар.
              </p>
              <button
                onClick={() => {
                  setNavSearch('');
                  setNavCategory('all');
                  setNavDelivery('all');
                  setNavStatus('all');
                }}
                className="px-4 py-2 bg-black text-amber-400 rounded-xl text-xs font-bold"
              >
                Сбросить все фильтры
              </button>
            </div>
          ) : (
            <>
            {/* ТЕЛЕФОН: компактные карточки с действиями в один тап */}
            <ul className="space-y-2 md:hidden" aria-label="Товары">
              {visibleAdminProducts.map((p) => {
                const minPrice = Number(p.min_price_tjs) || 0;
                const maxPrice = Number(p.max_price_tjs) || 0;
                const isActive = p.status === 'active';
                const isStock = p.delivery_type === 'stock';
                return (
                  <li key={p.id} className="rounded-2xl border border-slate-200 bg-white p-2.5 shadow-xs">
                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => void openProductForEdit(p)}
                        aria-label={`Открыть товар ${p.title}`}
                        className="admin-tap-exempt shrink-0"
                      >
                        <img
                          src={p.main_image || 'https://placehold.co/100x100?text=M.Savdo'}
                          alt=""
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="h-[5.5rem] w-[4.5rem] rounded-xl border border-slate-200 object-cover"
                        />
                      </button>
                      <div className="min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => void openProductForEdit(p)}
                          className="admin-tap-exempt block w-full text-left"
                        >
                          <span className="line-clamp-2 text-[13px] font-bold leading-snug text-slate-900">{p.title}</span>
                        </button>
                        <div className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-slate-500">
                          <span className="font-mono font-bold text-slate-700">{p.base_sku}</span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate text-amber-700">{p.category_name || 'Без категории'}</span>
                          <span aria-hidden="true">·</span>
                          <Eye className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>{p.views_count || 0}</span>
                        </div>
                        <div className="mt-1.5 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => void openQuickPrice(p)}
                            aria-label={`Изменить цену товара ${p.base_sku}`}
                            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 font-mono text-sm font-black text-slate-900 active:bg-amber-100"
                          >
                            {minPrice === maxPrice || maxPrice === 0 ? `${minPrice} TJS` : `${minPrice}–${maxPrice} TJS`}
                            <Edit3 className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                          </button>
                          <span className="text-[10px] text-slate-400">{p.variant_count || 0} вар.</span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-2 grid grid-cols-[1fr_1fr_44px_44px_44px] gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => void handleQuickToggleStatus(p, e)}
                        aria-pressed={isActive}
                        className={`whitespace-nowrap rounded-xl border px-1 text-[11px] font-bold ${isActive ? 'border-emerald-300 bg-emerald-50 text-emerald-800' : 'border-slate-300 bg-slate-100 text-slate-600'}`}
                      >
                        <span className={`mr-1 inline-block h-2 w-2 rounded-full align-middle ${isActive ? 'bg-emerald-500' : 'bg-amber-400'}`} aria-hidden="true" />
                        {isActive ? 'На витрине' : 'Черновик'}
                      </button>
                      <button
                        type="button"
                        onClick={(e) => void handleQuickToggleDelivery(p, e)}
                        className={`inline-flex items-center justify-center gap-1 rounded-xl border px-1 text-[11px] font-bold ${isStock ? 'border-emerald-500 bg-emerald-600 text-white' : 'border-amber-300 bg-amber-100 text-amber-900'}`}
                      >
                        {isStock ? <Truck className="h-3.5 w-3.5" aria-hidden="true" /> : <Clock className="h-3.5 w-3.5" aria-hidden="true" />}
                        {isStock ? 'В наличии' : 'Под заказ'}
                      </button>
                      <button
                        type="button"
                        onClick={() => void openProductForEdit(p)}
                        title="Редактировать товар"
                        aria-label={`Редактировать товар ${p.title}`}
                        className="flex items-center justify-center rounded-xl bg-slate-900 text-amber-400"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openCategoryEditor(p)}
                        aria-label={`Изменить категорию товара ${p.title}`}
                        className="flex items-center justify-center rounded-xl border border-slate-200 text-slate-600"
                      >
                        <Layers className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteProduct(p.id)}
                        aria-label={`Удалить товар ${p.title}`}
                        className="flex items-center justify-center rounded-xl border border-slate-200 text-slate-400 active:bg-red-50 active:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
            {navViewMode === 'table' ? (
            /* ======================================================== */
            /* РЕЖИМ 1: ТАБЛИЧНЫЙ НАВИГАТОР */
            /* ======================================================== */
            <div className="hidden bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-xs md:block">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-600 divide-y divide-slate-100">
                  <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                    <tr>
                      <th className="p-3.5">Фото</th>
                      <th className="p-3.5">Артикул SKU</th>
                      <th className="p-3.5">Название и Категория</th>
                      <th className="p-3.5">Доставка</th>
                      <th className="p-3.5">Статус</th>
                      <th className="p-3.5">Варианты и цены</th>
                      <th className="p-3.5">Характеристики</th>
                      <th className="p-3.5 text-right">Действия</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {visibleAdminProducts.map((p) => {
                      const minPrice = Number(p.min_price_tjs) || 0;
                      const maxPrice = Number(p.max_price_tjs) || 0;
                      const specs = Array.isArray(p.specifications) ? p.specifications : [];
                      const isSpecsOpen = expandedSpecsId === p.id;

                      return (
                        <React.Fragment key={p.id}>
                          <tr className="hover:bg-slate-50/70 transition-colors">
                            {/* Фото */}
                            <td className="p-3.5">
                              <img
                                src={p.main_image || 'https://placehold.co/100x100?text=M.Savdo'}
                                alt=""
                                referrerPolicy="no-referrer"
                                className="w-12 h-14 rounded-xl object-cover border border-slate-200 shrink-0"
                              />
                            </td>

                            {/* Артикул */}
                            <td className="p-3.5 font-mono text-xs font-bold text-slate-900 whitespace-nowrap">
                              <div className="flex items-center gap-1.5">
                                <span>{p.base_sku}</span>
                                <button
                                  onClick={(e) => handleCopySku(p.base_sku, e)}
                                  className="text-slate-400 hover:text-slate-700 p-1 rounded"
                                  title="Скопировать артикул"
                                >
                                  <Copy className="w-3 h-3" />
                                </button>
                              </div>
                            </td>

                            {/* Название и категория */}
                            <td className="p-3.5 max-w-xs">
                              <div className="font-bold text-slate-900 leading-snug line-clamp-2">
                                {p.title}
                              </div>
                              <div className="text-[11px] text-amber-700 font-semibold mt-0.5">
                                {p.category_name || 'Без категории'}
                              </div>
                              <div className="mt-1 inline-flex items-center gap-1 text-[10px] font-medium text-slate-500" title="Просмотры товара">
                                <Eye className="h-3 w-3" />
                                <span>{p.views_count || 0}</span>
                              </div>
                              {p.original_link && (
                                <a
                                  href={p.original_link}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-[10px] text-emerald-700 hover:underline mt-1"
                                >
                                  <span>Ссылка на фабрику</span>
                                  <ExternalLink className="w-2.5 h-2.5" />
                                </a>
                              )}
                            </td>

                            {/* Тип доставки с переключателем в 1 клик */}
                            <td className="p-3.5 whitespace-nowrap">
                              <button
                                onClick={(e) => handleQuickToggleDelivery(p, e)}
                                className={`px-2.5 py-1 rounded-xl text-[10px] font-bold transition-all border flex items-center gap-1 shadow-xs ${
                                  p.delivery_type === 'stock'
                                    ? 'bg-emerald-600 text-white border-emerald-500 hover:bg-emerald-700'
                                    : 'bg-amber-100 text-amber-900 border-amber-300 hover:bg-amber-200'
                                }`}
                                title="Нажмите для переключения доставки"
                              >
                                {p.delivery_type === 'stock' ? (
                                  <>
                                    <Truck className="w-3 h-3" />
                                    <span>В наличии (1 дн)</span>
                                  </>
                                ) : (
                                  <>
                                    <Clock className="w-3 h-3 text-amber-700" />
                                    <span>Доставка 12–35 дней</span>
                                  </>
                                )}
                              </button>
                            </td>

                            {/* Статус с переключателем в 1 клик */}
                            <td className="p-3.5 whitespace-nowrap">
                              <button
                                onClick={(e) => handleQuickToggleStatus(p, e)}
                                className={`px-2.5 py-1 rounded-xl text-[10px] font-bold transition-all border ${
                                  p.status === 'active'
                                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                                    : 'bg-slate-100 text-slate-600 border-slate-300 hover:bg-slate-200'
                                }`}
                                title="Нажмите для смены статуса (активен/черновик)"
                              >
                                {p.status === 'active' ? '🟢 active' : '🟡 draft'}
                              </button>
                            </td>

                            {/* Цены и варианты */}
                            <td className="p-3.5 whitespace-nowrap">
                              <div className="font-extrabold text-slate-900 font-mono text-sm">
                                {minPrice === maxPrice || maxPrice === 0 ? `${minPrice} TJS` : `${minPrice} - ${maxPrice} TJS`}
                              </div>
                              <div className="text-[10px] text-slate-400 font-medium">
                                {p.variant_count || 0} модификаций SKU
                              </div>
                            </td>

                            {/* Характеристики (кнопка раскрытия) */}
                            <td className="p-3.5">
                              <button
                                onClick={() => setExpandedSpecsId(isSpecsOpen ? null : p.id)}
                                className="inline-flex items-center gap-1 px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[10px] font-bold transition-colors"
                              >
                                <Sliders className="w-3 h-3 text-emerald-600" />
                                <span>{p.specification_count || 0} свойств</span>
                                {isSpecsOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                              </button>
                            </td>

                            {/* Действия */}
                            <td className="p-3.5 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  onClick={() => openCategoryEditor(p)}
                                  className="p-1.5 rounded-lg text-slate-600 transition-colors hover:bg-amber-50 hover:text-amber-700"
                                  title="Изменить категорию товара"
                                  aria-label={`Изменить категорию товара ${p.title}`}
                                >
                                  <Layers className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  onClick={() => void openProductForEdit(p)}
                                  className="p-1.5 bg-slate-900 hover:bg-emerald-700 text-white rounded-lg transition-colors shadow-xs"
                                  title="Редактировать товар"
                                >
                                  <Edit3 className="w-3.5 h-3.5 text-amber-400" />
                                </button>
                                <button
                                  onClick={() => handleDeleteProduct(p.id)}
                                  className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                  title="Удалить товар"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>

                          {/* Раскрывающийся блок характеристик */}
                          {isSpecsOpen && (
                            <tr className="bg-slate-50/90">
                              <td colSpan={8} className="p-4 border-y border-slate-200">
                                <div className="space-y-2">
                                  <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                                    <span className="flex items-center gap-1.5">
                                      <Sliders className="w-3.5 h-3.5 text-emerald-600" />
                                      <span>Все характеристики товара {p.base_sku}:</span>
                                    </span>
                                    <button
                                      onClick={() => void openProductForEdit(p)}
                                      className="text-amber-700 hover:underline text-[11px]"
                                    >
                                      Изменить характеристики в редакторе
                                    </button>
                                  </div>
                                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 text-[11px]">
                                    {specs.map((s: any, idx: number) => (
                                      <div key={idx} className="bg-white p-2 rounded-xl border border-slate-200">
                                        <div className="text-slate-400 text-[10px] font-medium">{s.name}</div>
                                        <div className="text-slate-900 font-bold truncate mt-0.5">{s.value}</div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            /* ======================================================== */
            /* РЕЖИМ 2: СЕТКА КАРТОЧЕК */
            /* ======================================================== */
            <div className="hidden gap-4 md:grid md:grid-cols-3">
              {visibleAdminProducts.map((p) => {
                const minPrice = Number(p.min_price_tjs) || 0;
                const maxPrice = Number(p.max_price_tjs) || 0;
                const specs: any[] = [];

                return (
                  <div
                    key={p.id}
                    className="bg-white border border-slate-200 hover:border-amber-400 rounded-3xl p-4 transition-all shadow-xs hover:shadow-md flex flex-col justify-between space-y-3"
                  >
                    <div>
                      {/* Верхняя строка карточки */}
                      <div className="relative aspect-video rounded-2xl overflow-hidden bg-slate-100 mb-3 border border-slate-200">
                        <img
                          src={p.main_image || 'https://placehold.co/300x200?text=M.Savdo'}
                          alt={p.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-2 left-2 bg-black/85 text-amber-400 font-mono text-[10px] font-bold px-2 py-0.5 rounded shadow-xs">
                          {p.base_sku}
                        </div>
                        <div className="absolute top-2 right-2 flex items-center gap-1">
                          <button
                            onClick={(e) => handleQuickToggleStatus(p, e)}
                            className={`px-2 py-0.5 rounded-full text-[9px] font-bold shadow-xs ${
                              p.status === 'active' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300'
                            }`}
                          >
                            {p.status}
                          </button>
                        </div>
                        <div className="absolute bottom-2 left-2">
                          <button
                            onClick={(e) => handleQuickToggleDelivery(p, e)}
                            className={`px-2 py-0.5 rounded-md text-[9px] font-bold shadow-xs ${
                              p.delivery_type === 'stock' ? 'bg-emerald-600 text-white' : 'bg-amber-400 text-black'
                            }`}
                          >
                            {p.delivery_type === 'stock' ? 'В наличии' : 'Доставка 12–35 дней'}
                          </button>
                        </div>
                      </div>

                      <div className="text-[10px] font-bold text-amber-700 uppercase tracking-wider mb-1">
                        {p.category_name}
                      </div>
                      <div className="mb-1 inline-flex items-center gap-1 text-[10px] font-medium text-slate-500" title="Просмотры товара">
                        <Eye className="h-3 w-3" />
                        <span>{p.views_count || 0}</span>
                      </div>
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900 leading-snug line-clamp-2">
                        {p.title}
                      </h4>

                      {/* Характеристики превью */}
                      {specs.length > 0 && (
                        <div className="mt-2.5 p-2 bg-slate-50 rounded-xl border border-slate-100 space-y-1 text-[10px]">
                          <div className="font-bold text-slate-500 uppercase tracking-wider text-[9px] flex items-center gap-1">
                            <Sliders className="w-2.5 h-2.5 text-emerald-600" />
                            <span>Характеристики ({specs.length}):</span>
                          </div>
                          <div className="grid grid-cols-2 gap-1 text-slate-700">
                            {specs.slice(0, 4).map((s: any, idx: number) => (
                              <div key={idx} className="truncate">
                                <span className="text-slate-400">{s.name}: </span>
                                <span className="font-semibold">{s.value}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <div className="text-[10px] text-slate-400">Розничная цена:</div>
                        <div className="text-sm font-black text-slate-900 font-mono">
                          {minPrice === maxPrice || maxPrice === 0 ? `${minPrice} TJS` : `${minPrice} - ${maxPrice} TJS`}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => openCategoryEditor(p)}
                          className="p-1.5 text-slate-600 hover:bg-amber-50 hover:text-amber-700 rounded-lg"
                          title="Изменить категорию товара"
                          aria-label={`Изменить категорию товара ${p.title}`}
                        >
                          <Layers className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => void openProductForEdit(p)}
                          className="px-3 py-1.5 bg-slate-900 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors shadow-xs flex items-center gap-1"
                        >
                          <Edit3 className="w-3 h-3 text-amber-400" />
                          <span>Правка</span>
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(p.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            )}
            </>
          )}

          <div className="flex flex-wrap items-center justify-center gap-2 py-3">
            <button
              type="button"
              disabled={adminProductWindowStart === 0}
              onClick={() => setAdminProductWindowStart((start) => Math.max(0, start - 100))}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 disabled:opacity-40"
            >
              Предыдущие 100
            </button>
            <span className="px-2 text-[11px] text-slate-500">
              {filteredAdminProducts.length === 0 ? 0 : adminProductWindowStart + 1}–{Math.min(adminProductWindowStart + visibleAdminProducts.length, filteredAdminProducts.length)} из {filteredAdminProducts.length} найденных · загружено {adminProducts.length} из {adminProductsTotal}
            </span>
            <button
              type="button"
              disabled={adminProductWindowStart + 100 >= filteredAdminProducts.length}
              onClick={() => setAdminProductWindowStart((start) => start + 100)}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 disabled:opacity-40"
            >
              Следующие 100
            </button>
            {adminProductsHasMore && (
              <button
                type="button"
                disabled={isLoadingMoreProducts}
                onClick={() => void loadAdminProducts(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 shadow-xs hover:border-amber-400 disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isLoadingMoreProducts ? 'animate-spin' : ''}`} />
                {isLoadingMoreProducts ? 'Загрузка…' : 'Загрузить ещё'}
              </button>
            )}
          </div>


          {deletedProducts.length > 0 || !deletedProductsLoaded ? (
            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <button type="button" aria-expanded={deletedProductsOpen} onClick={() => {
                const open = !deletedProductsOpen;
                setDeletedProductsOpen(open);
                if (open && !deletedProductsLoaded && !deletedProductsLoading) void loadDeletedProducts();
              }} className="flex w-full items-center justify-between gap-3 text-left">
                <span className="text-sm font-bold text-slate-900">Недавно удалённые товары{deletedProducts.length ? ` (${deletedProducts.length})` : ''}</span>
                {deletedProductsOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </button>
              {deletedProductsOpen && <>
                <p className="mt-1 text-xs text-slate-500">Последние 10 удалений. Товар восстанавливается как черновик вместе с вариантами и ценами.</p>
                {deletedProductsLoading && <p className="mt-3 text-xs text-slate-500">Загрузка удалённых товаров…</p>}
                {deletedProductsError && <p role="alert" className="mt-3 text-xs text-red-600">Не удалось загрузить удалённые товары: {deletedProductsError}</p>}
                {deletedProductsLoaded && deletedProducts.length === 0 && <p className="mt-3 text-xs text-slate-500">Удалённых товаров нет.</p>}
                {deletedProducts.length > 0 && <ul className="mt-3 divide-y divide-slate-100">
                  {deletedProducts.map((product) => (
                    <li key={product.id} className="flex items-center justify-between gap-3 py-2">
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-900">{product.title}</div>
                        <div className="text-[10px] text-slate-500">{product.base_sku} · {product.deleted_at} UTC</div>
                      </div>
                      <button type="button" disabled={restoringProductId !== null}
                        onClick={() => void handleRestoreProduct(product.id)}
                        className="shrink-0 rounded-lg border border-emerald-300 px-3 py-2 text-xs font-bold text-emerald-700 disabled:opacity-50">
                        {restoringProductId === product.id ? 'Восстановление…' : 'Восстановить'}
                      </button>
                    </li>
                  ))}
                </ul>}
              </>}
            </section>
          ) : null}
        </div>
      )}

      {activeTab === 'visitors' && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">Посещения сайта</h3>
              <p className="mt-1 text-xs text-slate-500">
                Сохраняются обезличенный идентификатор IP и сведения об устройстве, которые передаёт браузер. Точная модель доступна не на всех устройствах.
              </p>
            </div>
            <button
              type="button"
              onClick={() => { void loadVisitAnalytics(); }}
              disabled={isLoadingVisits}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoadingVisits ? 'animate-spin' : ''}`} />
              Обновить
            </button>
          </div>

          {isLoadingVisits && !visitAnalytics ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">Загрузка посещений…</div>
          ) : visitAnalytics ? (
            <>
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {[
                  { label: 'Визиты сегодня', value: visitAnalytics.today.visits_count },
                  { label: 'Уникальные IP сегодня', value: visitAnalytics.today.unique_visitors_count },
                  { label: 'Визиты за всё время', value: visitAnalytics.all_time.visits_count },
                  { label: 'Уникальные IP за всё время', value: visitAnalytics.all_time.unique_visitors_count },
                ].map((metric) => (
                  <div key={metric.label} className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                    <p className="text-[11px] font-medium text-slate-500">{metric.label}</p>
                    <p className="mt-1 font-mono text-2xl font-extrabold text-slate-900">{metric.value.toLocaleString()}</p>
                  </div>
                ))}
              </div>

              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <h4 className="border-b border-slate-200 px-4 py-3 text-sm font-bold text-slate-900">
                  Недавние посещения (до 200 записей)
                </h4>
                {visitAnalytics.recent_visits.length === 0 ? (
                  <p className="p-5 text-sm text-slate-500">Посещений пока нет.</p>
                ) : (
                  <div className="max-h-[55vh] overflow-auto">
                    <table className="w-full min-w-[560px] text-left text-xs">
                      <thead className="sticky top-0 bg-slate-50 text-slate-500">
                        <tr>
                          <th className="px-4 py-2 font-semibold">Посетитель (анонимно)</th>
                          <th className="px-4 py-2 font-semibold">Модель / ОС / браузер</th>
                          <th className="px-4 py-2 font-semibold">Время</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {visitAnalytics.recent_visits.map((visit, index) => (
                          <tr key={`${visit.visitor_id}-${visit.visited_at}-${index}`}>
                            <td className="px-4 py-2.5 font-mono text-slate-700">#{visit.visitor_id}</td>
                            <td className="px-4 py-2.5 text-slate-700">{visit.device_info}</td>
                            <td className="px-4 py-2.5 text-slate-600">
                              {new Date(visit.visited_at).toLocaleString(
                                language === 'tg' ? 'tg-TJ' : language === 'en' ? 'en-GB' : 'ru-RU',
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          ) : null}
        </section>
      )}

      {activeTab === 'searches' && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">Поисковые запросы</h3>
              <p className="mt-1 text-xs text-slate-500">
                Счётчики по запросам за всё время; IP и данные посетителей с поисками не связываются.
              </p>
            </div>
            <button
              type="button"
              onClick={() => { void loadSearchAnalytics(); }}
              disabled={isLoadingSearches}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoadingSearches ? 'animate-spin' : ''}`} />
              Обновить
            </button>
          </div>

          {isLoadingSearches && !searchAnalytics ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">Загрузка поисков…</div>
          ) : searchAnalytics ? (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                  <p className="text-[11px] font-medium text-slate-500">Поисков всего</p>
                  <p className="mt-1 font-mono text-2xl font-extrabold text-slate-900">{searchAnalytics.total_searches.toLocaleString()}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                  <p className="text-[11px] font-medium text-slate-500">Разных запросов</p>
                  <p className="mt-1 font-mono text-2xl font-extrabold text-slate-900">{searchAnalytics.unique_queries.toLocaleString()}</p>
                </div>
              </div>

              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <h4 className="border-b border-slate-200 px-4 py-3 text-sm font-bold text-slate-900">Самые частые поиски</h4>
                {searchAnalytics.popular_queries.length ? (
                  <ol className="divide-y divide-slate-100">
                    {searchAnalytics.popular_queries.map((query, index) => (
                      <li key={`popular-${query.query_text}`} className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs">
                        <span className="min-w-0 truncate font-medium text-slate-700">
                          <span className="mr-2 text-slate-400">{index + 1}.</span>{query.query_text}
                        </span>
                        <span className="shrink-0 rounded-full bg-amber-50 px-2 py-1 font-mono font-bold text-amber-800">{query.searches_count}</span>
                      </li>
                    ))}
                  </ol>
                ) : <p className="p-4 text-sm text-slate-500">Поисковых запросов пока нет.</p>}
              </div>

              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <div className="space-y-3 border-b border-slate-200 p-4">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">Запросы поиска ({searchAnalytics.unique_queries})</h4>
                    <p className="mt-1 text-[11px] text-slate-500">Публичные подсказки: запросы от 3 поисков и вручную добавленные, максимум 10.</p>
                  </div>
                  <form
                    className="flex flex-col gap-2 sm:flex-row"
                    onSubmit={(event) => {
                      event.preventDefault();
                      if (newSearchQuery.trim()) void manageSearchQuery('POST', { query: newSearchQuery });
                    }}
                  >
                    <input
                      value={newSearchQuery}
                      onChange={(event) => setNewSearchQuery(event.target.value)}
                      maxLength={80}
                      placeholder="Добавить публичную подсказку"
                      className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-amber-400"
                    />
                    <button type="submit" disabled={!newSearchQuery.trim()} className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white disabled:opacity-50">
                      Добавить запрос
                    </button>
                  </form>
                </div>
                {searchAnalytics.queries.length ? (
                  <>
                    <div className="max-h-[55vh] overflow-auto">
                      <table className="w-full min-w-[760px] text-left text-xs">
                        <thead className="sticky top-0 bg-slate-50 text-slate-500">
                          <tr>
                            <th className="px-4 py-2 font-semibold">Запрос</th>
                            <th className="px-4 py-2 font-semibold">Поисков</th>
                            <th className="px-4 py-2 font-semibold">Последний поиск</th>
                            <th className="px-4 py-2 font-semibold">Публично</th>
                            <th className="px-4 py-2 font-semibold">Действия</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {searchAnalytics.queries.map((query) => (
                            <tr key={query.query_text}>
                              <td className="px-4 py-2.5 font-medium text-slate-700">
                                {query.query_text}{query.is_manual ? <span className="ml-2 rounded bg-sky-50 px-1.5 py-0.5 text-[9px] text-sky-700">вручную</span> : null}
                              </td>
                              <td className="px-4 py-2.5 font-mono text-slate-700">{query.searches_count.toLocaleString()}</td>
                              <td className="px-4 py-2.5 text-slate-600">
                                {query.searches_count ? new Date(query.last_searched_at).toLocaleString(
                                  language === 'tg' ? 'tg-TJ' : language === 'en' ? 'en-GB' : 'ru-RU',
                                ) : '—'}
                              </td>
                              <td className="px-4 py-2.5">
                                <button
                                  type="button"
                                  onClick={() => void manageSearchQuery('PUT', {
                                    normalized_query: query.query_text.normalize('NFKC').replace(/\s+/g, ' ').trim().toLocaleLowerCase('ru'),
                                    public_enabled: !query.public_enabled,
                                  })}
                                  className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${query.public_enabled ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}
                                >
                                  {query.public_enabled ? 'Скрыть' : 'Показывать'}
                                </button>
                              </td>
                              <td className="px-4 py-2.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (window.confirm(`Удалить поисковый запрос «${query.query_text}» и его статистику?`)) {
                                      void manageSearchQuery('DELETE', {
                                        normalized_query: query.query_text.normalize('NFKC').replace(/\s+/g, ' ').trim().toLocaleLowerCase('ru'),
                                      });
                                    }
                                  }}
                                  className="rounded-lg border border-red-200 px-2.5 py-1.5 text-[10px] font-semibold text-red-700 hover:bg-red-50"
                                >
                                  Удалить
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {searchAnalytics.has_more && (
                      <button
                        type="button"
                        onClick={() => { void loadSearchAnalytics(true); }}
                        disabled={isLoadingSearches}
                        className="w-full border-t border-slate-200 px-4 py-3 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                      >
                        {isLoadingSearches ? 'Загрузка…' : 'Показать ещё'}
                      </button>
                    )}
                  </>
                ) : <p className="p-4 text-sm text-slate-500">Поисковых запросов пока нет.</p>}
              </div>
            </>
          ) : null}
        </section>
      )}

      {/* ========================================== */}
      {/* ВКЛАДКА 2: ТЕСТИРОВАНИЕ ИИ GEMINI */}
      {/* ========================================== */}
      {activeTab === 'gemini_ai' && (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-600" />
              <span>Тестирование ИИ Gemini 3.8 Flash</span>
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Проверка генерации продающих заголовков, описаний и обязательных характеристик из китайского текста
            </p>
          </div>

          <div className="space-y-4 max-w-2xl text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Текст товара со страницы (1688 / Pinduoduo):
              </label>
              <textarea
                rows={4}
                value={geminiTestInput}
                onChange={(e) => setGeminiTestInput(e.target.value)}
                className="w-full p-3 border border-slate-300 rounded-xl text-sm font-sans"
              />
            </div>
            <button
              onClick={handleTestGemini}
              disabled={isGeminiTesting}
              className="px-6 py-3 bg-slate-900 hover:bg-purple-700 text-white font-bold rounded-xl text-xs transition-colors shadow-sm flex items-center gap-2 disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isGeminiTesting ? 'Анализируем через Gemini...' : 'Отправить в Gemini 3.8 Flash'}</span>
            </button>

            {geminiResult && (
              <div className="mt-4 p-5 bg-purple-50/70 border border-purple-200 rounded-2xl space-y-3">
                <div className="font-bold text-purple-950 text-sm">Результат генерации:</div>
                <div className="space-y-2 text-xs text-purple-900">
                  <div><strong>Заголовок:</strong> {geminiResult.title}</div>
                  <div><strong>Категория:</strong> <span className="bg-purple-200 px-2 py-0.5 rounded font-semibold">{geminiResult.category_name}</span></div>
                  <div><strong>Описание (с характеристиками):</strong> {geminiResult.description}</div>
                  {geminiResult.specifications && (
                    <div>
                      <strong>Характеристики:</strong>
                      <div className="mt-1 grid grid-cols-2 gap-1 bg-white p-2.5 rounded-xl border border-purple-200">
                        {geminiResult.specifications.map((s: any, idx: number) => (
                          <div key={idx}>
                            <span className="text-slate-500">{s.name}:</span> <strong>{s.value}</strong>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* ВКЛАДКА 3: НАСТРОЙКИ */}
      {/* ========================================== */}
      {activeTab === 'settings' && (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm max-w-2xl">
          <section className="space-y-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
            <h3 className="font-bold text-slate-800">Резервная копия</h3>
            <p className="text-xs text-slate-600">Скачайте архив с базой товаров, заказами, настройками и загруженными файлами. Фото, оставшиеся на внешних сайтах, в архив не входят. Храните копию в безопасном месте: она содержит данные клиентов и настройки.</p>
            <button type="button" disabled={backupDownloading} onClick={() => void downloadBackup()}
              className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white disabled:opacity-50">
              {backupDownloading ? 'Создание и скачивание…' : 'Скачать резервную копию'}
            </button>
            {backupError && <p role="alert" className="text-xs text-red-700">{backupError}</p>}
          </section>
          <section className="space-y-3 rounded-2xl border border-pink-200 bg-pink-50 p-4">
            <h3 className="flex items-center gap-2 font-bold text-slate-800"><Instagram className="h-4 w-4 text-pink-600" /> Автопубликация товаров в Instagram</h3>
            <p className="text-xs text-slate-600">Работает для Instagram Business или Creator через официальный Meta Graph API. После активации товара сервер автоматически создаёт публикацию с первым фото, ценой и ссылкой на товар.</p>
            <label className="block text-xs font-bold text-slate-700">Instagram professional account ID
              <input value={instagramSettings.user_id} onChange={(event) => setInstagramSettings({ ...instagramSettings, user_id: event.target.value })} inputMode="numeric" placeholder="Например: 17841400000000000" className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-3 text-sm font-normal" />
            </label>
            <label className="block text-xs font-bold text-slate-700">Долгоживущий access token
              <input type="password" autoComplete="off" value={instagramSettings.access_token} onChange={(event) => setInstagramSettings({ ...instagramSettings, access_token: event.target.value })} placeholder={instagramConfigured ? 'Оставьте пустым, чтобы сохранить текущий токен' : 'Вставьте токен Meta'} className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-3 text-sm font-normal" />
            </label>
            <label className="flex items-center gap-2 text-xs font-bold text-slate-700"><input type="checkbox" checked={instagramSettings.auto_publish} onChange={(event) => setInstagramSettings({ ...instagramSettings, auto_publish: event.target.checked })} /> Публиковать новые активные товары автоматически</label>
            <div className="flex flex-wrap gap-2"><button type="button" disabled={instagramSaving} onClick={() => void saveInstagramSettings()} className="rounded-xl bg-pink-600 px-4 py-2 text-xs font-bold text-white disabled:opacity-50">{instagramSaving ? 'Сохранение…' : 'Сохранить настройки'}</button><button type="button" disabled={instagramSaving || !instagramConfigured} onClick={() => void testInstagramConnection()} className="rounded-xl border border-pink-300 px-4 py-2 text-xs font-bold text-pink-800 disabled:opacity-50">Проверить подключение</button></div>
            {instagramMessage && <p role="status" className="text-xs text-slate-700">{instagramMessage}</p>}
            {instagramJobs.length > 0 && <div className="space-y-1 text-xs"><div className="font-bold text-slate-700">Последние публикации</div>{instagramJobs.slice(0, 8).map((job) => <div key={job.product_id} className="flex items-center justify-between gap-2 border-b border-pink-100 py-1"><span className="truncate">#{job.product_id} {job.title}</span><span className="shrink-0 font-semibold">{job.status === 'published' ? 'Опубликован' : job.status === 'failed' ? `Ошибка: ${job.error || 'проверить'}` : job.status === 'publishing' ? 'Проверить публикацию' : 'В очереди'}</span></div>)}</div>}
          </section>
          <section className="space-y-2 rounded-2xl border border-purple-200 bg-purple-50 p-4">
            <label htmlFor="tokenplan-key" className="block font-bold text-slate-800">Ключ TokenPlan для редактора товара</label>
            <p className="text-xs text-slate-600">Ключ хранится на сервере в зашифрованном виде и не отображается повторно. При запросе название, описание и характеристики отправляются в TokenPlan; расходуются токены.</p>
            <p className="text-xs text-slate-600">{tokenPlanKeyConfigured ? 'Ключ сохранён; его работоспособность не подтверждена.' : 'Ключ ещё не задан.'}</p>
            <input id="tokenplan-key" type="password" autoComplete="off" maxLength={512} value={tokenPlanKey}
              onChange={(event) => setTokenPlanKey(event.target.value)} placeholder="Вставьте новый ключ TokenPlan"
              className="w-full rounded-xl border border-slate-300 p-3 text-sm" />
            <div className="flex flex-wrap gap-2">
              <button type="button" disabled={tokenPlanKeySaving} onClick={() => void saveTokenPlanKey()}
                className="rounded-xl bg-purple-700 px-4 py-2 text-xs font-bold text-white disabled:opacity-50">
                {tokenPlanKeySaving ? 'Проверка…' : 'Сохранить и проверить'}
              </button>
              <button type="button" disabled={tokenPlanKeySaving || !tokenPlanKeyConfigured} onClick={() => void testTokenPlanKey()}
                className="rounded-xl border border-purple-300 px-4 py-2 text-xs font-bold text-purple-800 disabled:opacity-50">
                Проверить сохранённый ключ
              </button>
            </div>
            {tokenPlanKeyMessage && <p role="status" className="text-xs text-slate-700">{tokenPlanKeyMessage}</p>}
          </section>
          <section className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <h3 className="font-bold text-slate-800">Привязка расширения и автоматический ИИ</h3>
            <p className="text-xs text-slate-600">Создайте отдельный ключ и один раз вставьте его в расширение. Новый ключ отключит все предыдущие привязки. Не передавайте его посторонним.</p>
            <p className="text-xs text-slate-600">После импорта через расширение TokenPlan подбирает категорию по сохранённому названию и описанию. Лимит: 60 импортов в час на IP-адрес в одном процессе сервера, счётчик сбрасывается при перезапуске. Запросы расходуют токены.</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" disabled={extensionKeySaving} onClick={() => void manageExtensionKey(false)} className="rounded-xl bg-slate-800 px-4 py-2 text-xs font-bold text-white disabled:opacity-50">Создать или заменить ключ</button>
              <button type="button" disabled={extensionKeySaving} onClick={() => void manageExtensionKey(true)} className="rounded-xl border border-red-300 px-4 py-2 text-xs font-bold text-red-700 disabled:opacity-50">Отозвать ключ</button>
            </div>
            {extensionImportKey && <input aria-label="Ключ привязки расширения" readOnly value={extensionImportKey} onFocus={(event) => event.currentTarget.select()} className="w-full rounded-xl border border-slate-300 p-3 text-xs" />}
            {extensionKeyMessage && <p role="status" className="text-xs text-slate-700">{extensionKeyMessage}</p>}
          </section>
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Scale className="w-5 h-5 text-emerald-600" />
              <span>Финансовые и логистические параметры</span>
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Фиксированная формула розничной цены и контакты для заказов
            </p>
          </div>

          <form onSubmit={handleSaveSettings} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Курс юаня (фиксировано: 1 CNY = 1.45 TJS)
              </label>
              <input
                type="number"
                step="0.01"
                required
                readOnly
                value={settings.cny_tjs_rate}
                className="w-full p-3 border border-slate-300 rounded-xl text-sm font-mono font-bold bg-slate-100"
              />
              <span className="text-[10px] text-slate-400">
                Стоимость товара переводится в сомони без дополнительной наценки.
              </span>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Доставка за килограмм (фиксировано: 30 TJS)
              </label>
              <input
                type="number"
                step="1"
                required
                readOnly
                value={settings.delivery_per_kg_tjs}
                className="w-full p-3 border border-slate-300 rounded-xl text-sm font-mono font-bold bg-slate-100"
              />
              <span className="text-[10px] text-slate-400">
                Применяется только при отсутствии габаритов.
              </span>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Доставка за кубометр (фиксировано: 2 000 TJS)
              </label>
              <input
                type="number"
                step="1"
                readOnly
                value="2000"
                className="w-full p-3 border border-slate-300 rounded-xl text-sm font-mono font-bold bg-slate-100"
              />
              <span className="text-[10px] text-slate-400">
                Если размеры товара известны, стоимость доставки считается по объёму в м³ вместо веса.
              </span>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Номер телефона WhatsApp для заказов
              </label>
              <input
                type="text"
                required
                value={settings.whatsapp_phone}
                onChange={(e) => setSettings({ ...settings, whatsapp_phone: e.target.value })}
                className="w-full p-3 border border-slate-300 rounded-xl text-sm font-mono font-bold"
              />
              <span className="text-[10px] text-slate-400">
                Международный формат Таджикистана без плюса (например: 992444431).
              </span>
            </div>

            <section className="rounded-2xl border border-sky-200 bg-sky-50/70 p-4 space-y-3">
              <div>
                <h4 className="font-bold text-sky-950">Публикация товаров в Somon.tj</h4>
                <p className="mt-1 text-[10px] leading-relaxed text-sky-900/80">
                  XML-ленту нужно добавить в кабинете продавца Somon. В ленту попадут только опубликованные товары с настроенными рубрикой и обязательными атрибутами; Somon проверяет её по своему расписанию и может отправить объявления на модерацию.
                </p>
              </div>
              <div>
                <label className="mb-1 block font-bold text-slate-700">Город публикации Somon</label>
                <select
                  value="513"
                  onChange={() => setSettings({
                    ...settings,
                    somon_city_id: '513',
                    somon_district_id: '',
                  })}
                  className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm font-semibold"
                >
                  <option value="513">Бохтар (Курган-Тюбе)</option>
                </select>
                <span className="text-[10px] text-slate-500">Город публикации: Бохтар (ID 513 из справочника Somon).</span>
              </div>
              <div>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <label className="font-bold text-slate-700">ID рубрик Somon для категорий магазина</label>
                  <a
                    href="/business-xml-guide/"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[10px] font-semibold text-sky-700 underline"
                  >
                    Официальный справочник рубрик
                  </a>
                </div>
                <div className="mb-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 space-y-2">
                  <div className="font-bold text-emerald-900">Быстрая публикация всех товаров</div>
                  <p className="text-[10px] leading-relaxed text-emerald-900/80">ID конечных категорий подставляются автоматически из официального справочника Somon. Кнопка синхронизирует официальный mapping и атрибуты.</p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-[160px_1fr]">
                    <p className="text-xs text-emerald-900 sm:col-span-2">Официальный rubric ID каждой категории берётся автоматически из справочника Somon. Здесь задаются только общие атрибуты XML.</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => void applySomonQuickConfig()} className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-bold text-white">Заполнить официальные ID Somon</button>
                    <button type="button" onClick={() => void checkSomonFeed()} className="rounded-lg border border-emerald-300 bg-white px-3 py-2 text-xs font-bold text-emerald-800">Проверить XML-ленту</button>
                  </div>
                  {somonFeedStatus && <p role="status" className="text-[11px] font-semibold text-emerald-900">{somonFeedStatus}</p>}
                </div>
                <div className="space-y-2">
                  {categories.flatMap((category) => {
                    const flatten = (item: Category): Category[] => [item, ...(item.subcategories || []).flatMap(flatten)];
                    return flatten(category);
                  }).filter((category) => category.parent_id !== null && category.rubric_id).map((category) => (
                    <div key={category.id} className="rounded-xl border border-sky-100 bg-white p-3 space-y-2">
                      <label className="grid grid-cols-1 items-center gap-1 sm:grid-cols-[1fr_150px] sm:gap-3">
                        <span className="text-[10px] text-slate-700">{category.path || category.name}</span>
                        <input type="text" readOnly value={`ID ${category.rubric_id}`} className="w-full rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-xs font-mono font-bold" />
                      </label>
                      <textarea
                        rows={2}
                        value={settings.somon_category_config[String(category.id)]?.attributes_json || '{}'}
                        onChange={(e) => setSettings({
                          ...settings,
                          somon_category_config: {
                            ...settings.somon_category_config,
                            [String(category.id)]: {
                              rubric_id: String(category.rubric_id),
                              attributes_json: e.target.value,
                            },
                          },
                        })}
                        aria-label={`Атрибуты Somon для ${category.name}`}
                        className="w-full rounded-lg border border-slate-300 bg-white p-2 font-mono text-[10px]"
                      />
                    </div>
                  ))}
                </div>
                <p className="mt-2 text-[10px] leading-relaxed text-slate-500">
                  В JSON задайте все обязательные поля рубрики. Значение `spec:Цвет` берётся из характеристики товара «Цвет», `const:2` передаёт постоянное значение. `condition` выгружается отдельным полем Somon. Пример: {'{"brand":"spec:Бренд","condition":"const:2"}'}.
                </p>
              </div>
              <p className="text-[10px] text-slate-600">
                Активных товаров с рубрикой и настроенными атрибутами: {adminProducts.filter((product) =>
                  product.status === 'active' &&
                  hasSomonCategoryConfig(product.category_id)
                ).length}
                {' · '}без полной настройки: {adminProducts.filter((product) =>
                  product.status === 'active' &&
                  !hasSomonCategoryConfig(product.category_id)
                ).length}
              </p>
              <div className="rounded-xl bg-white/80 p-3">
                <div className="mb-1 text-[10px] font-bold text-slate-700">Адрес XML-ленты</div>
                <a
                  href={apiUrl('/somon-feed.xml')}
                  target="_blank"
                  rel="noreferrer"
                  className="break-all text-[11px] font-semibold text-sky-700 underline"
                >
                  {apiUrl('/somon-feed.xml')}
                </a>
              </div>
            </section>

            {/* Автоматический расчёт цены */}
            <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-2xl space-y-2">
              <h3 className="font-bold text-amber-950 text-xs">Формула цены продажи</h3>
              <p className="text-[11px] text-amber-900/80 leading-relaxed">
                Цена = цена в CNY × 1,45 + доставка. Если импортированы габариты, доставка считается по объёму (м³ × 2 000 TJS); иначе — по весу (кг × 30 TJS).
              </p>
              <p className="text-[10px] text-slate-600">
                Пример автомобиля: 5 000 CNY × 1,45 = 7 250 TJS; 4,2 × 1,51 × 1,92 = 12,17664 м³; доставка ≈ 24 353 TJS; цена ≈ <strong>31 603 TJS</strong>.
              </p>
            </div>

            <div className="pt-3 flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition-colors shadow-sm flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                <span>{settingsSaved ? '✓ Настройки сохранены' : 'Сохранить настройки'}</span>
              </button>

              <button
                type="button"
                onClick={handleRecalculatePrices}
                disabled={isRecalculatingPrices}
                className="px-5 py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-xl text-xs transition-colors shadow-sm flex items-center gap-2 disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${isRecalculatingPrices ? 'animate-spin' : ''}`} />
                <span>{isRecalculatingPrices ? 'Пересчет цен...' : 'Пересчитать все розничные цены'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ======================================================== */}
      {/* ВКЛАДКА 4: ЗАКАЗЫ КЛИЕНТОВ (ТРЕБОВАНИЕ 6) */}
      {/* ======================================================== */}
      {activeTab === 'orders' && (
        <div className="space-y-3 sm:space-y-5">
          {/* Верхняя карточка с метриками заказов */}
          <div className="-mx-1 flex snap-x gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:grid sm:grid-cols-4 sm:gap-3 sm:overflow-visible sm:p-0">
            <div className="min-w-[8.5rem] shrink-0 snap-start p-3 sm:min-w-0 sm:p-4 bg-white border border-slate-200 rounded-2xl shadow-xs">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Всего заказов
              </span>
              <span className="text-xl sm:text-2xl font-black text-slate-900 font-mono mt-0.5 block">
                {orders.length}
              </span>
            </div>
            <div className="min-w-[8.5rem] shrink-0 snap-start p-3 sm:min-w-0 sm:p-4 bg-amber-50 border border-amber-200 rounded-2xl shadow-xs">
              <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider block">
                Новые заказы
              </span>
              <span className="text-xl sm:text-2xl font-black text-amber-900 font-mono mt-0.5 block">
                {orders.filter((o) => o.status === 'new').length}
              </span>
            </div>
            <div className="min-w-[8.5rem] shrink-0 snap-start p-3 sm:min-w-0 sm:p-4 bg-blue-50 border border-blue-200 rounded-2xl shadow-xs">
              <span className="text-[10px] font-bold text-blue-800 uppercase tracking-wider block">
                В пути из Китая
              </span>
              <span className="text-xl sm:text-2xl font-black text-blue-900 font-mono mt-0.5 block">
                {orders.filter((o) => ['processing', 'ordered_china', 'in_transit'].includes(o.status)).length}
              </span>
            </div>
            <div className="min-w-[8.5rem] shrink-0 snap-start p-3 sm:min-w-0 sm:p-4 bg-emerald-50 border border-emerald-200 rounded-2xl shadow-xs">
              <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">
                Сумма заказов
              </span>
              <span className="text-lg sm:text-xl font-black text-emerald-950 font-mono mt-0.5 block">
                {orders.reduce((sum, o) => sum + (Number(o.total_amount_tjs ?? o.total_amount) || 0), 0)} TJS
              </span>
            </div>
          </div>

          {/* Панель фильтров заказов */}
          <div className="sticky top-0 z-20 -mx-1.5 space-y-2 border-b border-slate-200 bg-white/95 px-1.5 py-2 backdrop-blur md:static md:mx-0 md:space-y-3 md:rounded-2xl md:border md:bg-white md:p-4 md:shadow-xs">
            <div className="flex items-center justify-between gap-2 sm:gap-3">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  inputMode="search"
                  enterKeyHint="search"
                  autoComplete="off"
                  aria-label="Поиск заказов"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Номер MS-…, имя или телефон"
                  className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-amber-400 focus:outline-hidden"
                />
              </div>

              <button
                type="button"
                onClick={loadOrders}
                disabled={isLoadingOrders}
                aria-label="Обновить список заказов"
                className="px-3 sm:px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors shrink-0"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingOrders ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">Обновить список</span>
              </button>
            </div>

            {/* Фильтры по статусам */}
            <div className="-mx-1 flex items-center gap-1.5 overflow-x-auto px-1 pb-0.5 text-xs font-semibold scrollbar-none md:mx-0 md:flex-wrap md:overflow-visible md:p-0">
              <button
                type="button"
                onClick={() => setOrderStatusFilter('all')}
                className={`shrink-0 whitespace-nowrap px-3 py-1.5 rounded-xl transition-all ${
                  orderStatusFilter === 'all'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Все ({orders.length})
              </button>
              <button
                type="button"
                onClick={() => setOrderStatusFilter('new')}
                className={`shrink-0 whitespace-nowrap px-3 py-1.5 rounded-xl transition-all ${
                  orderStatusFilter === 'new'
                    ? 'bg-amber-500 text-black font-bold shadow-xs'
                    : 'bg-amber-50 text-amber-900 hover:bg-amber-100'
                }`}
              >
                🟡 Новые ({orders.filter((o) => o.status === 'new').length})
              </button>
              <button
                type="button"
                onClick={() => setOrderStatusFilter('processing')}
                className={`shrink-0 whitespace-nowrap px-3 py-1.5 rounded-xl transition-all ${
                  orderStatusFilter === 'processing'
                    ? 'bg-blue-600 text-white font-bold shadow-xs'
                    : 'bg-blue-50 text-blue-900 hover:bg-blue-100'
                }`}
              >
                🔵 В обработке ({orders.filter((o) => o.status === 'processing').length})
              </button>
              <button
                type="button"
                onClick={() => setOrderStatusFilter('ordered_china')}
                className={`shrink-0 whitespace-nowrap px-3 py-1.5 rounded-xl transition-all ${
                  orderStatusFilter === 'ordered_china'
                    ? 'bg-purple-600 text-white font-bold shadow-xs'
                    : 'bg-purple-50 text-purple-900 hover:bg-purple-100'
                }`}
              >
                🟣 Заказан в Китае ({orders.filter((o) => o.status === 'ordered_china').length})
              </button>
              <button
                type="button"
                onClick={() => setOrderStatusFilter('in_transit')}
                className={`shrink-0 whitespace-nowrap px-3 py-1.5 rounded-xl transition-all ${
                  orderStatusFilter === 'in_transit'
                    ? 'bg-indigo-600 text-white font-bold shadow-xs'
                    : 'bg-indigo-50 text-indigo-900 hover:bg-indigo-100'
                }`}
              >
                🚚 В пути ({orders.filter((o) => o.status === 'in_transit').length})
              </button>
              <button
                type="button"
                onClick={() => setOrderStatusFilter('delivered')}
                className={`shrink-0 whitespace-nowrap px-3 py-1.5 rounded-xl transition-all ${
                  orderStatusFilter === 'delivered'
                    ? 'bg-emerald-600 text-white font-bold shadow-xs'
                    : 'bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
                }`}
              >
                🟢 Выдан / Доставлен ({orders.filter((o) => o.status === 'delivered').length})
              </button>
              <button
                type="button"
                onClick={() => setOrderStatusFilter('cancelled')}
                className={`shrink-0 whitespace-nowrap px-3 py-1.5 rounded-xl transition-all ${
                  orderStatusFilter === 'cancelled'
                    ? 'bg-red-600 text-white font-bold shadow-xs'
                    : 'bg-red-50 text-red-900 hover:bg-red-100'
                }`}
              >
                🔴 Отменен ({orders.filter((o) => o.status === 'cancelled').length})
              </button>
            </div>
          </div>

          {/* Список карточек заказов */}
          {isLoadingOrders ? (
            <div className="p-12 text-center text-slate-400">
              <RefreshCw className="w-8 h-8 animate-spin mx-auto text-amber-500 mb-2" />
              <span>Загрузка заказов из базы...</span>
            </div>
          ) : orders.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-3xl p-12 text-center space-y-3 shadow-xs max-w-md mx-auto">
              <Package className="w-12 h-12 text-amber-400 mx-auto" />
              <h4 className="text-base font-bold text-slate-900">Заказов пока нет</h4>
              <p className="text-xs text-slate-500">
                Когда покупатель оформит заказ на витрине с переходом в WhatsApp, заказ мгновенно отобразится здесь с номером и полным перечнем товаров.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders
                .filter((o) => {
                  if (orderStatusFilter !== 'all' && o.status !== orderStatusFilter) return false;
                  if (orderSearch.trim()) {
                    const q = orderSearch.toLowerCase().trim();
                    const numMatch = (o.order_number || '').toLowerCase().includes(q);
                    const nameMatch = (o.customer_name || '').toLowerCase().includes(q);
                    const phoneQuery = q.replace(/\D/g, '');
                    const phoneMatch = phoneQuery.length > 0
                      && (o.customer_phone || '').replace(/\D/g, '').includes(phoneQuery);
                    if (!numMatch && !nameMatch && !phoneMatch) return false;
                  }
                  return true;
                })
                .map((order) => {
                  const statusColors: Record<string, { bg: string; text: string; label: string }> = {
                    new: { bg: 'bg-amber-100 border-amber-300', text: 'text-amber-900', label: '🟡 Новый заказ' },
                    processing: { bg: 'bg-blue-100 border-blue-300', text: 'text-blue-900', label: '🔵 В обработке' },
                    ordered_china: { bg: 'bg-purple-100 border-purple-300', text: 'text-purple-900', label: '🟣 Заказан на 1688' },
                    in_transit: { bg: 'bg-indigo-100 border-indigo-300', text: 'text-indigo-900', label: '🚚 В пути в Душанбе' },
                    delivered: { bg: 'bg-emerald-100 border-emerald-300', text: 'text-emerald-900', label: '🟢 Выдан покупателю' },
                    cancelled: { bg: 'bg-red-100 border-red-300', text: 'text-red-900', label: '🔴 Отменен' },
                  };

                  const currentSt = statusColors[order.status] || statusColors.new;
                  const cleanPhone = (order.customer_phone || '').replace(/[^0-9]/g, '');

                  return (
                    <div
                      key={order.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => openOrderEditor(order)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          openOrderEditor(order);
                        }
                      }}
                      className="bg-white border border-slate-200 rounded-2xl p-3 sm:rounded-3xl sm:p-5 shadow-xs space-y-3 sm:space-y-4 hover:border-emerald-300 transition-colors cursor-pointer"
                    >
                      {/* Хедер карточки заказа */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-sm sm:text-base font-black text-slate-900 px-2.5 py-1 bg-slate-100 rounded-xl border border-slate-200">
                            {order.order_number}
                          </span>

                          <span className={`text-[11px] font-bold px-2.5 py-1 rounded-xl border ${currentSt.bg} ${currentSt.text}`}>
                            {currentSt.label}
                          </span>

                          {order.delivery_type === 'order' ? (
                            <span className="text-[10px] font-bold px-2.5 py-1 rounded-xl bg-amber-50 text-amber-900 border border-amber-200 flex items-center gap-1">
                              <Clock className="w-3 h-3 text-amber-600" />
                              <span>Доставка 12–35 дней</span>
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold px-2.5 py-1 rounded-xl bg-emerald-50 text-emerald-900 border border-emerald-200 flex items-center gap-1">
                              <Truck className="w-3 h-3 text-emerald-600" />
                              <span>В наличии на складе</span>
                            </span>
                          )}

                          <span className="text-[11px] text-slate-400 font-medium">
                            {order.created_at ? new Date(order.created_at).toLocaleString('ru-RU') : ''}
                          </span>
                        </div>

                        {/* Управление статусом заказа: на телефоне — крупная кнопка следующего шага */}
                        <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
                          {ORDER_NEXT_STATUS[order.status] && (
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                void handleUpdateOrderStatus(order.id, ORDER_NEXT_STATUS[order.status]!.status);
                              }}
                              className="order-first inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-black px-3 text-xs font-black text-amber-400 sm:order-none sm:min-h-0 sm:w-auto sm:py-1.5"
                            >
                              <ChevronRight className="h-4 w-4" aria-hidden="true" />
                              {ORDER_NEXT_STATUS[order.status]!.action}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              openOrderEditor(order);
                            }}
                            className="inline-flex shrink-0 items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 hover:bg-emerald-100 text-xs font-bold"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            Изменить
                          </button>
                          <select
                            value={order.status}
                            onClick={(event) => event.stopPropagation()}
                            onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                            aria-label={`Статус заказа ${order.order_number}`}
                            className="min-w-0 flex-1 sm:flex-none text-xs font-bold px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl focus:border-amber-400 focus:outline-hidden"
                          >
                            <option value="new">🟡 Новый</option>
                            <option value="processing">🔵 В обработке</option>
                            <option value="ordered_china">🟣 Заказан в Китае</option>
                            <option value="in_transit">🚚 В пути в Таджикистан</option>
                            <option value="delivered">🟢 Выдан / Доставлен</option>
                            <option value="cancelled">🔴 Отменен</option>
                          </select>

                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              handleDeleteOrder(order.id, order.order_number);
                            }}
                            className="flex shrink-0 items-center justify-center p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                            title="Удалить заказ"
                            aria-label={`Удалить заказ ${order.order_number}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Клиент и связь */}
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-3 sm:p-3.5 bg-slate-50/80 rounded-2xl border border-slate-100 text-xs">
                        <div>
                          <span className="text-[10px] font-bold text-slate-400 block mb-0.5">ИМЯ ПОКУПАТЕЛЯ:</span>
                          <span className="font-bold text-slate-900">{order.customer_name || 'Клиент WhatsApp'}</span>
                        </div>

                        <div className="order-last col-span-2 sm:order-none sm:col-span-1">
                          <span className="text-[10px] font-bold text-slate-400 block mb-0.5">ТЕЛЕФОН:</span>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono font-bold text-slate-900">{order.customer_phone || 'Не указан'}</span>
                            {cleanPhone && (
                              <a
                                href={`tel:${(order.customer_phone || '').replace(/[^\d+]/g, '')}`}
                                onClick={(event) => event.stopPropagation()}
                                className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 text-xs font-bold text-slate-800 sm:hidden"
                              >
                                <Phone className="h-4 w-4" aria-hidden="true" />
                                <span>Позвонить</span>
                              </a>
                            )}
                            {cleanPhone && (
                              <a
                                href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(`Здравствуйте, ${order.customer_name || ''}! По поводу вашего заказа ${order.order_number} в магазине M.Savdo:`)}`}
                                target="_blank"
                                rel="noreferrer"
                                onClick={(event) => event.stopPropagation()}
                                className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 text-xs font-bold text-white transition-colors hover:bg-emerald-700 sm:min-h-0 sm:flex-none sm:gap-1 sm:rounded-lg sm:px-2 sm:py-0.5 sm:text-[10px]"
                              >
                                <MessageSquare className="h-4 w-4 sm:h-3 sm:w-3" />
                                <span>WhatsApp</span>
                              </a>
                            )}
                          </div>
                        </div>

                        <div>
                          <span className="text-[10px] font-bold text-slate-400 block mb-0.5">СУММА К ОПЛАТЕ:</span>
                          <span className="text-sm font-black text-emerald-800 font-mono">{order.total_amount_tjs ?? order.total_amount} TJS</span>
                        </div>
                      </div>

                      {/* Список позиций в заказе */}
                      {Boolean(order.promotions?.length) && <div className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-900">
                        <strong>Скидки при оформлении:</strong>
                        {order.promotions?.map((promo) => <div key={promo.promotion_id}>{promo.title}{promo.code ? ` (${promo.code})` : ''}: −{promo.amount} TJS</div>)}
                        <div>При ручном изменении заказа история скидок не пересчитывается.</div>
                      </div>}
                      <div className="space-y-2">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                          Товары в заказе ({order.items?.length || 0}):
                        </span>
                        <div className="divide-y divide-slate-100 border border-slate-100 rounded-2xl overflow-hidden bg-white">
                          {(order.items || []).map((it, idx) => (
                            <div key={idx} className="p-2.5 sm:p-3 flex items-center justify-between gap-3 text-xs">
                              <div className="flex items-center gap-3 min-w-0">
                                {it.image && (
                                  <img
                                    src={it.image}
                                    alt=""
                                    referrerPolicy="no-referrer"
                                    className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0"
                                  />
                                )}
                                <div className="min-w-0">
                                  <div className="font-bold text-slate-900 truncate">
                                    {it.title}
                                  </div>
                                  <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5">
                                    <span>Цвет: <strong>{it.color || 'Стандарт'}</strong></span>
                                    <span>·</span>
                                    <span>Разм: <strong>{it.size || 'One Size'}</strong></span>
                                    <span>·</span>
                                    <span className="font-mono text-slate-400">{it.variant_sku}</span>
                                  </div>
                                </div>
                              </div>

                              <div className="text-right shrink-0">
                                <div className="font-mono font-bold text-slate-900">
                                  {it.quantity} шт. × {it.price_tjs} TJS
                                </div>
                                <div className="text-[11px] font-mono font-black text-emerald-700">
                                  {it.quantity * it.price_tjs} TJS
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      )}

      {editingOrder && (
        <div
          className="fixed inset-0 z-[60] flex items-stretch justify-center bg-slate-950/70 backdrop-blur-sm sm:items-center sm:p-3"
          onClick={() => setEditingOrder(null)}
        >
          <form
            onSubmit={saveEditedOrder}
            onClick={(event) => event.stopPropagation()}
            className="h-[100dvh] max-h-[100dvh] w-full max-w-4xl space-y-5 overflow-y-auto overscroll-contain bg-white p-4 shadow-2xl sm:h-auto sm:max-h-[94vh] sm:rounded-3xl sm:border sm:border-slate-200 sm:p-7"
          >
            <div className="sticky -top-4 z-20 -mx-4 -mt-4 flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 py-2 sm:static sm:m-0 sm:items-start sm:p-0 sm:pb-4">
              <div>
                <h2 className="text-lg font-black text-slate-900 sm:text-xl">Редактирование заказа</h2>
                <p className="mt-1 font-mono text-sm font-bold text-slate-500">{editingOrder.order_number}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingOrder(null)}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                aria-label="Закрыть"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex gap-3 rounded-2xl border-2 border-red-300 bg-red-50 p-4 text-sm text-red-900">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
              <div>
                <p className="font-extrabold">Финансовая безопасность платежей</p>
                <p className="mt-1 text-xs leading-relaxed">
                  Изменение суммы и состава заказа обновляет только данные заказа в магазине и не меняет уже проведённые платежи или транзакции. Сверяйте корректировки с платёжной системой отдельно.
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1 text-xs font-bold text-slate-700">
                ФИО клиента
                <input
                  required
                  value={editingOrder.customer_name || ''}
                  onChange={(event) => setEditingOrder({ ...editingOrder, customer_name: event.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-medium outline-none focus:border-emerald-500"
                />
              </label>
              <label className="space-y-1 text-xs font-bold text-slate-700">
                Телефон
                <input
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={editingOrder.customer_phone || ''}
                  onChange={(event) => setEditingOrder({ ...editingOrder, customer_phone: event.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-medium outline-none focus:border-emerald-500"
                />
              </label>
              <label className="space-y-1 text-xs font-bold text-slate-700 sm:col-span-2">
                Адрес доставки
                <textarea
                  rows={2}
                  value={editingOrder.customer_address || ''}
                  onChange={(event) => setEditingOrder({ ...editingOrder, customer_address: event.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-medium outline-none focus:border-emerald-500"
                />
              </label>
              <label className="space-y-1 text-xs font-bold text-slate-700">
                Статус заказа
                <select
                  value={editingOrder.status}
                  onChange={(event) => setEditingOrder({ ...editingOrder, status: event.target.value as Order['status'] })}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold outline-none focus:border-emerald-500"
                >
                  <option value="new">Новый</option>
                  <option value="processing">В обработке</option>
                  <option value="ordered_china">Заказан в Китае</option>
                  <option value="in_transit">В пути</option>
                  <option value="delivered">Выдан / доставлен</option>
                  <option value="cancelled">Отменён</option>
                </select>
              </label>
              <label className="space-y-1 text-xs font-bold text-slate-700">
                Итоговая сумма к оплате (TJS)
                <input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  required
                  value={editingOrder.total_amount_tjs ?? editingOrder.total_amount ?? 0}
                  onChange={(event) => setEditingOrder({
                    ...editingOrder,
                    total_amount_tjs: Number(event.target.value),
                    total_amount: Number(event.target.value),
                  })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold outline-none focus:border-emerald-500"
                />
              </label>
            </div>

            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-base font-extrabold text-slate-900">
                  Состав заказа ({editingOrder.items?.length || 0})
                </h3>
                <button
                  type="button"
                  onClick={addOrderItem}
                  className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                >
                  <Plus className="h-4 w-4" />
                  Добавить позицию
                </button>
              </div>

              {(editingOrder.items || []).map((item, index) => (
                <div key={item.id ?? `order-item-${index}`} className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-3 sm:p-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-extrabold text-slate-700">Позиция {index + 1}</span>
                    <button
                      type="button"
                      onClick={() => removeOrderItem(index)}
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Удалить
                    </button>
                  </div>
                  <label className="block space-y-1 text-[11px] font-bold text-slate-600">
                    Название товара
                    <input
                      required
                      value={item.title}
                      onChange={(event) => updateEditingOrderItem(index, 'title', event.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 outline-none focus:border-emerald-500"
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
                    <label className="space-y-1 text-[11px] font-bold text-slate-600">
                      Цвет
                      <input
                        value={item.color || ''}
                        onChange={(event) => updateEditingOrderItem(index, 'color', event.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 outline-none focus:border-emerald-500"
                      />
                    </label>
                    <label className="space-y-1 text-[11px] font-bold text-slate-600">
                      Размер
                      <input
                        value={item.size || ''}
                        onChange={(event) => updateEditingOrderItem(index, 'size', event.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 outline-none focus:border-emerald-500"
                      />
                    </label>
                    <label className="col-span-2 space-y-1 text-[11px] font-bold text-slate-600 lg:col-span-1">
                      Артикул / SKU
                      <input
                        value={item.variant_sku || ''}
                        onChange={(event) => updateEditingOrderItem(index, 'variant_sku', event.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm font-medium text-slate-900 outline-none focus:border-emerald-500"
                      />
                    </label>
                    <label className="space-y-1 text-[11px] font-bold text-slate-600">
                      Количество
                      <input
                        type="number"
                        inputMode="numeric"
                        min="1"
                        step="1"
                        required
                        value={item.quantity}
                        onChange={(event) => updateEditingOrderItem(index, 'quantity', Number(event.target.value))}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 outline-none focus:border-emerald-500"
                      />
                    </label>
                    <label className="space-y-1 text-[11px] font-bold text-slate-600">
                      Цена за штуку (TJS)
                      <input
                        type="number"
                        inputMode="decimal"
                        min="0"
                        step="0.01"
                        required
                        value={item.price_tjs}
                        onChange={(event) => updateEditingOrderItem(index, 'price_tjs', Number(event.target.value))}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 outline-none focus:border-emerald-500"
                      />
                    </label>
                  </div>
                </div>
              ))}
            </section>

            <div className="sticky -bottom-4 z-20 -mx-4 -mb-4 flex justify-end border-t border-slate-200 bg-white px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 sm:static sm:bottom-0 sm:m-0 sm:p-0 sm:pt-4 sm:sticky">
              <button
                type="submit"
                disabled={isSavingOrder}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-8 py-3 text-base font-black text-white shadow-lg transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {isSavingOrder ? <RefreshCw className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
                {isSavingOrder ? 'Сохранение...' : 'Сохранить изменения'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ======================================================== */}
      {/* МОДАЛЬНОЕ ОКНО СОЗДАНИЯ И РЕДАКТИРОВАНИЯ ТОВАРА */}
      {/* ======================================================== */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-stretch justify-center bg-slate-900/60 backdrop-blur-sm animate-fade-in sm:items-center sm:p-4">
          <div role="dialog" aria-modal="true" aria-label="Редактор товара" className="h-[100dvh] max-h-[100dvh] w-full max-w-4xl space-y-5 overflow-y-auto overscroll-contain bg-white p-4 text-xs shadow-2xl sm:h-auto sm:max-h-[94vh] sm:rounded-3xl sm:border sm:border-slate-200 sm:p-7">
            <div className="sticky -top-4 z-20 -mx-4 -mt-4 flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-2 sm:static sm:m-0 sm:items-start sm:p-0 sm:pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 font-heading">
                    {editingProduct.id === 0 ? 'Создание нового товара вручную' : `Редактирование: ${editingProduct.base_sku}`}
                  </h3>
                  <span className="font-mono text-[10px] font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                    {editingProduct.base_sku}
                  </span>
                </div>
                <p className="hidden text-[11px] text-slate-400 mt-0.5 sm:block">
                  Описание с характеристиками, фото вариантов из файлов/буфера и матрица SKU
                </p>
              </div>
              <button 
                type="button"
                onClick={() => setEditingProduct(null)}
                aria-label="Закрыть редактор"
                className="flex h-11 w-11 shrink-0 items-center justify-center text-base text-slate-400 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-colors sm:h-auto sm:w-auto sm:p-1.5"
              >
                ✕
              </button>
            </div>

            {productSaveError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs font-semibold text-red-700 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{productSaveError}</span>
              </div>
            )}
            <form onSubmit={handleSaveProduct} className="space-y-5">
              {/* НАЗВАНИЕ */}
              <div>
                <div className="flex items-center justify-between mb-1">
                <label className="block font-bold text-slate-800">
                  Название товара (для клиентской витрины) <span className="text-red-500">*</span>
                </label>
                <button type="button" disabled={productSuggestionInProgress !== null} onClick={() => void handleProductSuggestion('title')}
                  className="rounded-lg bg-purple-100 px-2 py-1 text-[10px] font-bold text-purple-700 disabled:opacity-50">
                  {productSuggestionInProgress === 'title' ? (productSuggestionStage || 'Улучшаем…') : 'Улучшить с ИИ'}
                </button>
                </div>
                <input
                  type="text"
                  required
                  value={editingProduct.title}
                  onChange={(e) => setEditingProduct({ ...editingProduct, title: e.target.value })}
                  placeholder="Например: Мужские легкие дышащие кроссовки Hyper-Breeze"
                  className="w-full p-2.5 border border-slate-300 rounded-xl text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              {/* ОПИСАНИЕ ТОВАРА */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-bold text-slate-800">
                    Описание товара (включая характеристики):
                  </label>
                  <div className="flex gap-1">
                    <button type="button" disabled={productSuggestionInProgress !== null} onClick={() => void handleProductSuggestion('description')}
                      className="rounded-lg bg-amber-100 px-2 py-1 text-[10px] font-bold text-amber-800 disabled:opacity-50">
                      {productSuggestionInProgress === 'description' ? 'Готовим…' : 'Описание RU + TJ (без ИИ)'}
                    </button>
                    <button type="button" disabled={productSuggestionInProgress !== null} onClick={() => void handleProductSuggestion('description-proofread')}
                      className="rounded-lg bg-purple-100 px-2 py-1 text-[10px] font-bold text-purple-700 disabled:opacity-50">
                      {productSuggestionInProgress === 'description-proofread' ? (productSuggestionStage || 'Исправляем…') : 'Исправить с ИИ'}
                    </button>
                  </div>
                </div>
                <textarea
                  rows={6}
                  value={editingProduct.description}
                  onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                  placeholder="Опишите ключевые достоинства товара, а также характеристики:&#10;• Материал: 100% хлопок&#10;• Размеры: 40-44&#10;• Вес: 450г"
                  className="w-full p-2.5 border border-slate-300 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-amber-500 outline-none leading-relaxed font-sans"
                />
              </div>

              <details className="rounded-2xl border border-sky-200 bg-sky-50/60 p-3.5 space-y-2">
                <summary className="cursor-pointer text-xs font-extrabold text-slate-900">Данные производителя для Google</summary>
                <div className="mt-2"><p className="text-[10px] text-slate-600">Перепишите данные с упаковки или страницы производителя. Не указывайте M.Savdo как бренд товара. GTIN/EAN проверяется по контрольной цифре.</p></div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[['brand','Бренд товара','Например, Xiaomi'],['gtin','Штрихкод GTIN / EAN','8, 12, 13 или 14 цифр'],['mpn','Номер модели производителя (MPN)','С упаковки или паспорта']].map(([key,label,placeholder]) => (
                    <label key={key} className="space-y-1 text-[11px] font-bold text-slate-700">{label}
                      <input value={editingProduct[key] || ''} onChange={(event) => setEditingProduct({ ...editingProduct, [key]: event.target.value })} maxLength={100} inputMode={key === 'gtin' ? 'numeric' : undefined} placeholder={placeholder} className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-sm font-normal text-slate-900 outline-none focus:ring-2 focus:ring-sky-500" />
                    </label>
                  ))}
                </div>
                <p className="text-[10px] text-slate-600">Производитель заполняется автоматически: с сайта-источника, из характеристик или описания, иначе по бренду{resolveManufacturer(editingProduct) ? ` — сейчас «${resolveManufacturer(editingProduct)}»` : ''}.</p>
              </details>

              {/* ТИП ДОСТАВКИ */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                <label className="block font-bold text-slate-800 text-xs">
                  Тип товара и условия получения:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <label className={`p-3 rounded-xl border-2 cursor-pointer flex items-start gap-2.5 transition-all ${
                    editingProduct.delivery_type === 'stock'
                      ? 'bg-emerald-50/80 border-emerald-500 text-emerald-950 font-bold shadow-xs'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100/60'
                  }`}>
                    <input
                      type="radio"
                      name="delivery_type"
                      value="stock"
                      checked={editingProduct.delivery_type === 'stock'}
                      onChange={() => setEditingProduct({ ...editingProduct, delivery_type: 'stock' })}
                      className="mt-1 text-emerald-600 focus:ring-emerald-500"
                    />
                    <div>
                      <div className="flex items-center gap-1.5 text-emerald-900 font-bold">
                        <Truck className="w-4 h-4 text-emerald-600" />
                        <span>В наличии (stock)</span>
                      </div>
                      <div className="text-[10px] text-slate-500 font-normal mt-0.5">
                        Товар уже растаможен и находится на складе в г. Душанбе.
                      </div>
                    </div>
                  </label>

                  <label className={`p-3 rounded-xl border-2 cursor-pointer flex items-start gap-2.5 transition-all ${
                    editingProduct.delivery_type === 'order'
                      ? 'bg-amber-50/80 border-amber-500 text-amber-950 font-bold shadow-xs'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100/60'
                  }`}>
                    <input
                      type="radio"
                      name="delivery_type"
                      value="order"
                      checked={editingProduct.delivery_type === 'order'}
                      onChange={() => setEditingProduct({ ...editingProduct, delivery_type: 'order' })}
                      className="mt-1 text-amber-600 focus:ring-amber-500"
                    />
                    <div>
                      <div className="flex items-center gap-1.5 text-amber-900 font-bold">
                        <Clock className="w-4 h-4 text-amber-600" />
                        <span>Под заказ (order)</span>
                      </div>
                      <div className="text-[10px] text-slate-500 font-normal mt-0.5">
                        Выкуп напрямую с фабрики 1688 / Pinduoduo по оптовой цене.
                      </div>
                    </div>
                  </label>
                </div>
              </div>

              {editingProduct.delivery_type === 'order' && (
                <div>
                  <label htmlFor="product-source-link" className="mb-1 block font-bold text-slate-800">
                    Ссылка на товар для заказа
                  </label>
                  <input
                    id="product-source-link"
                    type="url"
                    maxLength={2048}
                    value={editingProduct.original_link || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, original_link: e.target.value })}
                    placeholder="https://detail.1688.com/offer/..."
                    className="w-full rounded-xl border border-slate-300 p-2.5 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-amber-500"
                  />
                  <p className="mt-1 text-[10px] text-slate-500">
                    Ссылка сохраняется в карточке и доступна менеджеру для выкупа товара.
                  </p>
                </div>
              )}

              {/* КАТЕГОРИЯ И СТАТУС */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-slate-800 text-xs">Категория каталога</label>
                    <button type="button" disabled={productSuggestionInProgress !== null} onClick={() => void handleProductSuggestion('category')}
                      className="text-[10px] font-bold text-purple-700 bg-purple-100 border border-purple-200 px-2 py-0.5 rounded-full flex items-center gap-1 disabled:opacity-50">
                      <Sparkles className="w-2.5 h-2.5 text-purple-600" />
                      <span>{productSuggestionInProgress === 'category' ? (productSuggestionStage || 'Подбираем…') : 'Подобрать категорию'}</span>
                    </button>
                  </div>
                  <select
                    value={editingProduct.category_id ? String(editingProduct.category_id) : ''}
                    onChange={(event) => {
                      const selectedCategory = selectableCategories
                        .find((category) => String(category.id) === event.target.value);
                      setEditingProduct({
                        ...editingProduct,
                        category_id: selectedCategory?.id || null,
                        category_name: selectedCategory?.name || '',
                      });
                    }}
                    className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-amber-500 outline-none"
                  >
                    <option value="">
                      {editingProduct.id === 0 ? 'Выберите категорию или оставьте для ИИ' : 'Выберите подкатегорию'}
                    </option>
                    {selectableCategories.map((category) => (
                      <option key={category.id} value={category.id}>{category.name} (ID {category.rubric_id})</option>
                    ))}
                  </select>
                  <p className="text-[10px] text-slate-500">
                    {editingProduct.id === 0
                      ? 'Если оставить поле пустым, ИИ подберёт категорию по названию.'
                      : 'Выбранная подкатегория будет сохранена вместо автоматической классификации.'}
                  </p>
                </div>

                <div className="space-y-1">
                  <label className="block font-bold text-slate-800 text-xs">Статус на витрине</label>
                  <select
                    value={editingProduct.status}
                    onChange={(e) => setEditingProduct({ ...editingProduct, status: e.target.value })}
                    className="w-full p-2.5 border border-slate-300 rounded-xl text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500 outline-none"
                  >
                    <option value="active">active (Отображается на витрине)</option>
                    <option value="draft">draft (Скрыт в черновиках)</option>
                  </select>
                </div>
              </div>

              {/* Публикация в Somon.tj */}
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-sky-950">Публиковать в Somon.tj</p>
                  <p className="text-[10px] leading-snug text-sky-900/70">
                    {editingProduct.somon_publish === false
                      ? 'Выключено: товар не попадёт в XML-ленту Somon, а уже выложенное объявление снимется при следующей проверке ленты.'
                      : 'Включено: товар уходит в XML-ленту Somon вместе с фото и видео с анимацией M.Savdo.'}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={editingProduct.somon_publish !== false}
                  aria-label="Публиковать в Somon.tj"
                  onClick={() => setEditingProduct({ ...editingProduct, somon_publish: editingProduct.somon_publish === false })}
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-sky-400 ${editingProduct.somon_publish !== false ? 'bg-sky-600' : 'bg-slate-300'}`}
                >
                  <span className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${editingProduct.somon_publish !== false ? 'translate-x-5' : 'translate-x-0.5'}`} />
                </button>
              </div>

              {/* ВИДЕО: порядок и добавление */}
              <div className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between gap-2">
                  <label className="block font-bold text-slate-800 text-xs">
                    Видео ({getEditingVideos().length}) — порядок воспроизведения
                  </label>
                  {getEditingVideos().length > 0 && (
                    <label className="flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-slate-700">
                      <input
                        type="checkbox"
                        checked={Boolean(editingProduct.video_first)}
                        onChange={(e) => setEditingProduct({ ...editingProduct, video_first: e.target.checked })}
                        className="h-3.5 w-3.5 accent-amber-500"
                      />
                      Видео перед фото
                    </label>
                  )}
                </div>

                {getEditingVideos().map((url: string, idx: number, all: string[]) => (
                  <div
                    key={`${url}-${idx}`}
                    draggable
                    onDragStart={() => setDragVideoIndex(idx)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (dragVideoIndex !== null) moveVideo(dragVideoIndex, idx);
                      setDragVideoIndex(null);
                    }}
                    className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white p-1.5"
                  >
                    <span className="cursor-grab select-none px-1 text-slate-400" title="Перетащите">⋮⋮</span>
                    <span className="w-5 shrink-0 text-center text-[10px] font-black text-slate-500">{idx + 1}</span>
                    <span className="min-w-0 flex-1 truncate text-[11px] text-slate-800" title={url}>{url}</span>
                    {idx === 0 && <span className="shrink-0 rounded bg-amber-400 px-1.5 py-0.5 text-[9px] font-black text-black">★ Главное</span>}
                    <button type="button" onClick={() => moveVideo(idx, idx - 1)} disabled={idx === 0} className="h-6 w-6 shrink-0 rounded bg-slate-100 text-xs font-bold disabled:opacity-30" title="Выше">↑</button>
                    <button type="button" onClick={() => moveVideo(idx, idx + 1)} disabled={idx === all.length - 1} className="h-6 w-6 shrink-0 rounded bg-slate-100 text-xs font-bold disabled:opacity-30" title="Ниже">↓</button>
                    <button
                      type="button"
                      onClick={() => setEditingVideos(all.filter((_, i) => i !== idx))}
                      className="h-6 w-6 shrink-0 rounded bg-red-600 text-white"
                      title="Удалить видео"
                    >
                      <Trash2 className="mx-auto h-3 w-3" />
                    </button>
                  </div>
                ))}

                <div className="flex gap-2">
                  <input
                    type="url"
                    value={newVideoUrl}
                    onChange={(e) => setNewVideoUrl(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        (e.currentTarget.nextElementSibling as HTMLButtonElement | null)?.click();
                      }
                    }}
                    placeholder="Ссылка на видео (mp4 или YouTube)"
                    className="flex-1 rounded-xl border border-slate-300 bg-white p-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const url = newVideoUrl.trim();
                      if (!/^https?:\/\//i.test(url)) return;
                      const current = getEditingVideos();
                      if (!current.includes(url)) setEditingVideos([...current, url]);
                      setNewVideoUrl('');
                    }}
                    className="shrink-0 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:bg-slate-800"
                  >
                    + Видео
                  </button>
                </div>
                <p className="text-[10px] text-slate-500">Первое видео — главное. Видео воспроизводятся по внешней ссылке и не загружаются на сервер.</p>
              </div>

              {/* ======================================================== */}
              {/* ФОТОГАЛЕРЕЯ: ФАЙЛЫ + БУФЕР ОБМЕНА + ССЫЛКИ */}
              {/* ======================================================== */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-emerald-600" />
                    <label className="font-bold text-slate-900 text-xs">
                      Фотогалерея ({editingProduct.images?.length || 0} фото):
                    </label>
                  </div>
                  <span className="text-[10px] text-slate-500">Нажмите на фото для просмотра крупным планом</span>
                </div>

                {/* Скрытый инпут файлов */}
                <input
                  type="file"
                  ref={fileInputRef}
                  multiple
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />

                {/* Кнопки загрузки и вставки из буфера */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="p-3 bg-white border border-slate-300 hover:border-amber-400 hover:bg-amber-50/30 rounded-xl text-xs font-bold text-slate-800 flex items-center justify-center gap-2 transition-all shadow-xs"
                  >
                    <Upload className="w-4 h-4 text-amber-600" />
                    <span>📁 Загрузить фото из файлов</span>
                  </button>

                  <div className="p-3 bg-amber-50/80 border border-amber-200 rounded-xl text-xs flex items-center justify-center gap-2 text-amber-900 font-semibold text-center">
                    <Clipboard className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>Вставка из буфера обмена: нажмите <kbd className="px-1.5 py-0.5 bg-amber-200 text-black font-mono font-bold rounded text-[10px]">Ctrl+V</kbd></span>
                  </div>
                </div>

                {/* Добавление по URL */}
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={newImageUrl}
                    onChange={(e) => setNewImageUrl(e.target.value)}
                    inputMode="url"
                    placeholder="Или вставьте прямую ссылку на фото (https://...)"
                    className="min-w-0 flex-1 p-2 bg-white border border-slate-300 rounded-xl text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleAddGalleryImage}
                    className="px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-colors shrink-0"
                  >
                    + По ссылке
                  </button>
                </div>

                {/* Сетка фото в модале */}
                {editingProduct.images && editingProduct.images.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2.5 pt-2">
                    {editingProduct.images.map((img: string, idx: number) => {
                      const isMain = idx === 0;
                      return (
                        <div
                          key={`${img}-${idx}`}
                          draggable
                          onDragStart={() => setDragImageIndex(idx)}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={() => {
                            if (dragImageIndex !== null) moveGalleryImage(dragImageIndex, idx);
                            setDragImageIndex(null);
                          }}
                          className={`relative cursor-grab overflow-hidden rounded-xl border bg-slate-200 shadow-xs aspect-square ${isMain ? 'border-amber-400 ring-2 ring-amber-300' : 'border-slate-300'}`}
                        >
                          <button type="button" onClick={() => setZoomedGalleryImage(img)} className="block h-full w-full cursor-zoom-in" aria-label={`Посмотреть фото ${idx + 1} крупно`}>
                            <img src={img} alt="" draggable={false} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          </button>
                          <span className="absolute top-1 left-1 rounded bg-slate-900/80 px-1.5 py-0.5 text-[9px] font-black text-white">
                            {isMain ? '★ Главное' : idx + 1}
                          </span>
                          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-0.5 bg-black/70 p-0.5">
                            <button type="button" onClick={() => moveGalleryImage(idx, idx - 1)} disabled={idx === 0} className="admin-tap-exempt h-9 w-8 rounded bg-white/90 text-sm font-bold text-black disabled:opacity-30 sm:h-6 sm:w-6 sm:text-xs" title="Влево">←</button>
                            {!isMain && (
                              <button type="button" onClick={() => moveGalleryImage(idx, 0)} className="admin-tap-exempt h-9 rounded bg-amber-400 px-2 text-xs font-black text-black sm:h-6 sm:px-1.5 sm:text-[10px]" title="Сделать главным">★</button>
                            )}
                            <button type="button" onClick={() => handleRemoveGalleryImage(idx)} className="admin-tap-exempt h-9 w-8 rounded bg-red-600 text-white sm:h-6 sm:w-6" title="Удалить фото">
                              <Trash2 className="mx-auto h-3 w-3" />
                            </button>
                            <button type="button" onClick={() => moveGalleryImage(idx, idx + 1)} disabled={idx === editingProduct.images.length - 1} className="admin-tap-exempt h-9 w-8 rounded bg-white/90 text-sm font-bold text-black disabled:opacity-30 sm:h-6 sm:w-6 sm:text-xs" title="Вправо">→</button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {editingColorOptions.length > 0 && (
                <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
                  <div>
                    <label className="font-bold text-slate-800 text-xs">Фото для цветов</label>
                    <p className="mt-1 text-[10px] text-slate-500">
                      Назначьте фото каждому цвету. Оно появится рядом с названием цвета в карточке товара.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {editingColorOptions.map((color) => {
                      const colorImageSpec = (editingProduct.specifications || []).find(
                        (spec: { name: string; value: string }) => spec.name === `${COLOR_IMAGE_SPEC_PREFIX}${color}`,
                      );
                      const colorImageSelectId = `color-image-${editingProduct.id}-${editingColorOptions.indexOf(color)}`;
                      return (
                        <div key={color} className="flex min-w-0 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2">
                          {colorImageSpec?.value ? (
                            <img
                              src={colorImageSpec.value}
                              alt=""
                              className="h-10 w-10 shrink-0 rounded-lg border border-slate-200 object-cover"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <span className="h-10 w-10 shrink-0 rounded-lg bg-slate-200" />
                          )}
                          <label htmlFor={colorImageSelectId} className="min-w-0 flex-1 truncate text-xs font-semibold text-slate-800">{color}</label>
                          <button
                            type="button"
                            onClick={(event) => {
                              event.preventDefault();
                              event.stopPropagation();
                              handleRemoveColorOption(color);
                            }}
                            aria-label={`Удалить цвет ${color}`}
                            title="Удалить этот цвет из товара"
                            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                          >
                            <X className="h-4 w-4" />
                          </button>
                          <select
                            id={colorImageSelectId}
                            value={colorImageSpec?.value || ''}
                            onChange={(event) => handleUpdateColorImage(color, event.target.value)}
                            aria-label={`Фото для цвета ${color}`}
                            className="w-28 min-w-0 shrink rounded-lg border border-slate-300 bg-white p-2 text-[10px] sm:w-auto sm:max-w-36"
                          >
                            <option value="">Не назначено</option>
                            {(editingProduct.images || []).map((image: string, imageIndex: number) => (
                              <option key={`${imageIndex}-${image}`} value={image}>Фото {imageIndex + 1}</option>
                            ))}
                          </select>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* МАТРИЦА ВАРИАНТОВ SKU */}
              <div className="space-y-3 pt-2 border-t border-slate-200">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="font-bold text-slate-800 text-xs">Матрица вариантов SKU:</label>
                    <p className="text-[10px] text-slate-500">Введите цену в юанях и вес для мгновенного расчёта. Розничную цену можно изменить вручную. Скидка за количество: от 2 до 10 000 шт. и 1–90%, либо оба поля пустые.</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddVariantRow}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-black font-black text-xs rounded-xl transition-colors shadow-xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Добавить вариант</span>
                  </button>
                </div>

                <div className="space-y-2.5 max-h-[32rem] overflow-y-auto pr-1">
                  {editingProduct.variants?.length === 0 && (
                    <p className="rounded-xl border border-dashed border-slate-300 p-4 text-center text-xs text-slate-500">
                      Варианты удалены. Добавьте вариант, если он нужен товару.
                    </p>
                  )}
                  {editingProduct.variants?.map((v: any, vIdx: number) => {
                    const calculation = getVariantPriceCalculation(v);
                    return (
                    <div key={v.id ?? `new-variant-${vIdx}`} className="p-2 bg-slate-50 border border-slate-200 rounded-xl grid grid-cols-2 sm:grid-cols-12 gap-1.5 items-center text-[11px]">
                      <div className="sm:col-span-3">
                        <span className="block text-[10px] font-bold text-slate-500 mb-0.5">Цвет:</span>
                        <input
                          type="text"
                          required
                          value={v.color || ''}
                          onChange={(e) => handleUpdateVariantField(vIdx, 'color', e.target.value)}
                          placeholder="Черный"
                          className="w-full p-2 bg-white border border-slate-300 rounded-xl text-xs font-semibold focus:border-amber-400 outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <span className="block text-[10px] font-bold text-slate-500 mb-0.5">Размер:</span>
                        <input
                          type="text"
                          required
                          value={v.size || ''}
                          onChange={(e) => handleUpdateVariantField(vIdx, 'size', e.target.value)}
                          placeholder="42 / L"
                          className="w-full p-2 bg-white border border-slate-300 rounded-xl text-xs focus:border-amber-400 outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <span className="block text-[10px] font-bold text-slate-500 mb-0.5">Цена продажи (TJS):</span>
                        <input
                          type="text"
                          inputMode="numeric"
                          required
                          autoComplete="off"
                          value={v.price_tjs ?? 0}
                          onChange={(e) => handleUpdateVariantField(vIdx, 'price_tjs', e.target.value)}
                          className="w-full p-2 bg-white border border-slate-300 rounded-xl text-xs font-mono font-black text-slate-900 focus:border-amber-400 outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <span className="block text-[10px] font-bold text-slate-500 mb-0.5">Скидка от, шт.:</span>
                        <input
                          type="text"
                          inputMode="numeric"
                          autoComplete="off"
                          value={v.quantity_discount_min || ''}
                          onChange={(e) => handleUpdateVariantField(vIdx, 'quantity_discount_min', e.target.value)}
                          placeholder="Например, 2"
                          className="w-full p-2 bg-white border border-slate-300 rounded-xl text-xs font-mono focus:border-amber-400 outline-none"
                        />
                      </div>
                      <div className="sm:col-span-1">
                        <span className="block text-[10px] font-bold text-slate-500 mb-0.5">Скидка %:</span>
                        <input
                          type="text"
                          inputMode="numeric"
                          autoComplete="off"
                          value={v.quantity_discount_percent || ''}
                          onChange={(e) => handleUpdateVariantField(vIdx, 'quantity_discount_percent', e.target.value)}
                          placeholder="%"
                          className="w-full p-2 bg-white border border-slate-300 rounded-xl text-xs font-mono focus:border-amber-400 outline-none"
                        />
                      </div>
                      <div className="sm:col-span-1">
                        <span className="block text-[10px] font-bold text-slate-500 mb-0.5">Вес, кг:</span>
                        <input
                          type="number"
                          required
                          min="0.001"
                          step="any"
                          value={v.weight_kg ?? 0.5}
                          onChange={(e) => handleUpdateVariantField(vIdx, 'weight_kg', e.target.value)}
                          aria-label={`Вес варианта ${vIdx + 1}, кг`}
                          className="w-full p-2 bg-white border border-slate-300 rounded-xl text-xs font-mono focus:border-amber-400 outline-none"
                        />
                      </div>
                      <div className="sm:col-span-1 flex justify-end sm:pt-4">
                        <button
                          type="button"
                          onClick={() => handleRemoveVariantRow(vIdx)}
                          className="p-2 text-slate-400 hover:text-red-600 rounded-xl hover:bg-red-50 transition-colors"
                          title="Удалить вариант"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="col-span-2 sm:col-span-12 rounded-lg border border-emerald-200 bg-emerald-50 p-2">
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          <label className="font-bold text-slate-700">Цена закупки, CNY
                            <input type="number" min="0" step="any" value={v.price_cny ?? ''}
                              onChange={(e) => handleUpdateVariantField(vIdx, 'price_cny', e.target.value)}
                              aria-label={`Цена закупки варианта ${vIdx + 1}, CNY`}
                              className="mt-1 w-full p-2 bg-white border border-slate-300 rounded-xl text-xs font-mono" />
                          </label>
                          <label className="font-bold text-slate-700">Наценка, % (пусто — авто)
                            <input type="number" min="0" max="1000" step="any" value={v.markup_percent ?? ''}
                              onChange={(e) => handleUpdateVariantField(vIdx, 'markup_percent', e.target.value)}
                              aria-label={`Наценка варианта ${vIdx + 1}, %`}
                              placeholder="Авто"
                              className="mt-1 w-full p-2 bg-white border border-slate-300 rounded-xl text-xs font-mono" />
                          </label>
                          <div className="col-span-2 text-slate-700 self-end" aria-live="polite">
                            {calculation ? (
                              <>
                                <span>Расчёт: {calculation.priceTjs} TJS · наценка {calculation.markupPercent}% · доставка {calculation.shippingTjs} TJS (по весу).</span>{' '}
                                <button type="button" onClick={() => handleRecalculateVariant(vIdx)}
                                  className="font-bold text-emerald-800 underline">Применить расчёт</button>
                              </>
                            ) : 'Для расчёта укажите цену закупки больше нуля и вес. Текущая цена продажи сохраняется.'}
                          </div>
                        </div>
                        <p className="mt-1 text-slate-600">Курс 1,5; наценка только на товар. Авто: до 200 TJS — 30%, до 2000 — 20%, от 2000 — 10%. Доставка: вес варианта × 30 TJS/кг, независимо от габаритов.</p>
                      </div>
                      <div className="sm:col-span-3">
                        <span className="block text-[10px] font-bold text-slate-500 mb-0.5">Артикул варианта:</span>
                        <input
                          type="text"
                          value={v.variant_sku || ''}
                          onChange={(e) => handleUpdateVariantField(vIdx, 'variant_sku', e.target.value)}
                          placeholder="Автоматически при создании"
                          className="w-full p-2 bg-white border border-slate-300 rounded-xl text-xs font-mono focus:border-amber-400 outline-none"
                        />
                      </div>
                      <div className="sm:col-span-9">
                        <span className="block text-[10px] font-bold text-slate-500 mb-0.5">Фото варианта:</span>
                        <div className="flex items-center gap-1.5">
                          {v.image_url ? (
                            <div className="relative group shrink-0">
                              <img
                                src={v.image_url}
                                alt=""
                                className="w-8 h-8 rounded-lg object-cover border border-slate-300 shadow-xs"
                                referrerPolicy="no-referrer"
                              />
                              <button
                                type="button"
                                onClick={() => handleUpdateVariantField(vIdx, 'image_url', '')}
                                className="admin-tap-exempt absolute -top-1.5 -right-1.5 bg-red-600 text-white rounded-full w-5 h-5 sm:-top-1 sm:-right-1 sm:w-3.5 sm:h-3.5 flex items-center justify-center text-[10px] sm:text-[9px] shadow-xs hover:bg-red-700"
                                title="Очистить фото"
                              >
                                ✕
                              </button>
                            </div>
                          ) : (
                            <div className="w-8 h-8 rounded-lg border border-dashed border-slate-300 flex items-center justify-center text-slate-400 shrink-0 bg-white">
                              <ImageIcon className="w-4 h-4" />
                            </div>
                          )}

                          <select
                            value={(editingProduct.images || []).includes(v.image_url) ? v.image_url : ''}
                            onChange={(e) => {
                              if (e.target.value) handleUpdateVariantField(vIdx, 'image_url', e.target.value);
                            }}
                            className="max-w-40 p-1.5 bg-white border border-slate-300 rounded-xl text-[10px] focus:border-amber-400 outline-none"
                            aria-label={`Выбрать изображение для цвета ${v.color || ''}`}
                          >
                            <option value="">Выбрать из галереи</option>
                            {(editingProduct.images || []).map((image: string, imageIndex: number) => (
                              <option key={`${imageIndex}-${image}`} value={image}>
                                Фото {imageIndex + 1}{editingProduct.main_image === image ? ' (главное)' : ''}
                              </option>
                            ))}
                          </select>

                          <input
                            type="text"
                            value={v.image_url || ''}
                            onChange={(e) => handleUpdateVariantField(vIdx, 'image_url', e.target.value)}
                            placeholder="URL или фото..."
                            className="flex-1 min-w-0 p-1.5 bg-white border border-slate-300 rounded-xl text-[11px] focus:border-amber-400 outline-none"
                          />

                          <button
                            type="button"
                            onClick={() => handlePasteVariantImage(vIdx)}
                            className="p-2 bg-amber-100 hover:bg-amber-200 text-amber-900 rounded-xl text-[10px] font-bold shrink-0 transition-colors"
                            title="Вставить фото или ссылку из буфера обмена (Ctrl+V)"
                          >
                            <Clipboard className="w-3.5 h-3.5" />
                          </button>

                          <label
                            className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-[10px] font-bold cursor-pointer shrink-0 transition-colors"
                            title="Загрузить фото из файла"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) handleVariantFileUpload(vIdx, file);
                              }}
                            />
                          </label>
                        </div>
                      </div>
                    </div>
                    );
                  })}
                </div>
              </div>

              {/* Кнопки сохранения */}
              <div className="sticky -bottom-4 z-20 -mx-4 -mb-4 flex items-center justify-between gap-2 border-t border-slate-200 bg-white px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 sm:static sm:m-0 sm:p-0 sm:pt-4">
                <button
                  type="button"
                  disabled={isSavingProduct}
                  onClick={() => setEditingProduct(null)}
                  className="min-h-12 px-4 py-2 sm:min-h-0 border border-slate-300 rounded-xl text-slate-600 font-medium hover:bg-slate-50 transition-colors"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  disabled={isSavingProduct}
                  className="min-h-12 flex-1 justify-center px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-xl transition-colors shadow-sm disabled:opacity-50 flex items-center gap-2 sm:min-h-0 sm:flex-none sm:text-xs"
                >
                  {isSavingProduct ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Сохранение...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>{editingProduct.id === 0 ? 'Создать товар' : 'Сохранить изменения'}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {zoomedGalleryImage && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/90 p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label="Просмотр фотографии"
          onClick={() => setZoomedGalleryImage(null)}
        >
          <button
            type="button"
            onClick={() => setZoomedGalleryImage(null)}
            className="absolute right-4 top-4 z-10 rounded-xl bg-white/90 p-2 text-slate-900 shadow-lg hover:bg-white"
            aria-label="Закрыть просмотр фотографии"
            title="Закрыть"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={zoomedGalleryImage}
            alt="Увеличенный просмотр фотографии"
            className="max-h-full max-w-full rounded-xl object-contain shadow-2xl"
            referrerPolicy="no-referrer"
            onClick={(event) => event.stopPropagation()}
          />
        </div>
      )}

      {categoryEditorProduct && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center bg-slate-950/60 sm:items-center sm:p-4" role="presentation">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-category-dialog-title"
            className="w-full max-w-md space-y-4 rounded-t-3xl bg-white p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-2xl sm:rounded-2xl sm:p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="product-category-dialog-title" className="text-base font-bold text-slate-900">Изменить категорию</h2>
                <p className="mt-1 line-clamp-2 text-xs text-slate-500">{categoryEditorProduct.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setCategoryEditorProduct(null)}
                disabled={isSavingCategory}
                className="flex shrink-0 items-center justify-center rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Закрыть"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">Подкатегория каталога</span>
              <select
                value={categoryDraftId}
                onChange={(event) => setCategoryDraftId(event.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm text-slate-800 focus:ring-2 focus:ring-amber-500"
              >
                <option value="" disabled>Выберите подкатегорию</option>
                {selectableCategories.map((category) => (
                  <option key={category.id} value={category.id}>{category.name} (ID {category.rubric_id})</option>
                ))}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-2 sm:flex sm:justify-end">
              <button
                type="button"
                onClick={() => setCategoryEditorProduct(null)}
                disabled={isSavingCategory}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
              >
                Отмена
              </button>
              <button
                type="button"
                onClick={() => void handleSaveProductCategory()}
                disabled={isSavingCategory || !categoryDraftId}
                className="rounded-xl bg-amber-400 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-amber-500 disabled:opacity-50"
              >
                {isSavingCategory ? 'Сохранение…' : 'Сохранить'}
              </button>
            </div>
          </section>
        </div>
      )}

      {/* Модальное окно импорта */}
      <ImportProductModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onSuccess={() => {
          loadAdminData();
          onRefreshCatalog();
        }}
      />

      {/* Модальное окно экспорта кода Chrome-расширения */}
      <ExportCodeModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
      />

      {/* Быстрая правка цены: шторка снизу на телефоне, окно по центру на широком экране */}
      {quickPrice && (
        <div className="fixed inset-0 z-[75] flex items-end justify-center bg-black/50 md:items-center md:p-4" onClick={() => { if (!quickPrice.saving) setQuickPrice(null); }}>
          <form
            role="dialog"
            aria-modal="true"
            aria-labelledby="quick-price-title"
            onClick={(event) => event.stopPropagation()}
            onSubmit={(event) => { event.preventDefault(); void saveQuickPrice(); }}
            className="flex max-h-[88dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl md:max-w-md md:rounded-3xl"
          >
            <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3">
              <img src={quickPrice.product.main_image || 'https://placehold.co/100x100?text=M.Savdo'} alt="" referrerPolicy="no-referrer" className="h-12 w-10 shrink-0 rounded-lg border border-slate-200 object-cover" />
              <div className="min-w-0 flex-1">
                <h3 id="quick-price-title" className="text-sm font-black text-slate-900">Цена, TJS</h3>
                <p className="truncate text-[11px] text-slate-500"><span className="font-mono font-bold">{quickPrice.product.base_sku}</span> · {quickPrice.product.title}</p>
              </div>
              <button type="button" onClick={() => setQuickPrice(null)} disabled={quickPrice.saving} aria-label="Закрыть" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3">
              {quickPrice.loading && <p className="py-6 text-center text-xs text-slate-500">Загрузка вариантов…</p>}
              {!quickPrice.loading && quickPrice.variants.length === 0 && !quickPrice.error && (
                <p className="py-6 text-center text-xs text-slate-500">У товара нет вариантов. Откройте полный редактор.</p>
              )}
              {quickPrice.variants.length > 1 && (
                <label className="block rounded-2xl border border-amber-200 bg-amber-50 p-3">
                  <span className="text-[11px] font-bold text-amber-800">Одна цена для всех {quickPrice.variants.length} вариантов</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    enterKeyHint="done"
                    value={quickPrice.all}
                    placeholder="Например, 250"
                    onChange={(event) => {
                      const value = event.target.value.replace(/\D/g, '');
                      setQuickPrice((current) => current && {
                        ...current,
                        all: value,
                        drafts: value ? Object.fromEntries(current.variants.map((variant) => [variant.id, value])) : current.drafts,
                        error: '',
                      });
                    }}
                    className="mt-1.5 w-full rounded-xl border border-amber-300 bg-white px-3 py-2.5 font-mono text-base font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                </label>
              )}
              {quickPrice.variants.map((variant, index) => {
                const label = [variant.color, variant.size].filter(Boolean).join(' · ') || `Вариант ${index + 1}`;
                return (
                  <label key={variant.id} className="flex items-center gap-3">
                    {variant.image_url
                      ? <img src={variant.image_url} alt="" referrerPolicy="no-referrer" className="h-11 w-11 shrink-0 rounded-lg border border-slate-200 object-cover" />
                      : <span className="h-11 w-11 shrink-0 rounded-lg bg-slate-100" aria-hidden="true" />}
                    <span className="min-w-0 flex-1 text-xs font-semibold leading-snug text-slate-700 line-clamp-2">{label}</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      enterKeyHint="done"
                      aria-label={`Цена варианта ${label}`}
                      value={quickPrice.drafts[variant.id] ?? ''}
                      onChange={(event) => {
                        const value = event.target.value.replace(/\D/g, '');
                        setQuickPrice((current) => current && { ...current, all: '', drafts: { ...current.drafts, [variant.id]: value }, error: '' });
                      }}
                      className="w-28 shrink-0 rounded-xl border border-slate-300 px-3 py-2.5 text-right font-mono text-base font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
                    />
                  </label>
                );
              })}
              {quickPrice.error && <p role="alert" className="rounded-xl bg-red-50 p-2.5 text-xs font-semibold text-red-700">{quickPrice.error}</p>}
            </div>
            <div className="grid grid-cols-[1fr_2fr] gap-2 border-t border-slate-100 bg-white px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3">
              <button type="button" onClick={() => setQuickPrice(null)} disabled={quickPrice.saving} className="min-h-12 rounded-2xl border border-slate-300 text-sm font-bold text-slate-700">
                Отмена
              </button>
              <button type="submit" disabled={quickPrice.loading || quickPrice.saving || quickPrice.variants.length === 0} className="min-h-12 rounded-2xl bg-black text-sm font-black text-amber-400 disabled:opacity-50">
                {quickPrice.saving ? 'Сохранение…' : 'Сохранить цену'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Отступ под нижнюю навигацию админки на телефоне */}
      <div className="h-4 md:hidden" aria-hidden="true" />
    </div>
  );
};
