export interface ProductVariant {
  id?: number;
  product_id?: number;
  color: string;
  size: string;
  price_cny: number;
  price_tjs: number;
  original_price_tjs?: number;
  stock: number;
  quantity_discount_min?: number;
  quantity_discount_percent?: number;
  weight_kg: number;
  volume_m3?: number;
  variant_sku: string;
  image_url: string;
}

export interface Product {
  id: number;
  title: string;
  description: string;
  original_link?: string; // Только для админки
  category_id: number | null;
  category_name?: string;
  base_sku: string;
  brand?: string | null;
  manufacturer?: string | null;
  gtin?: string | null;
  mpn?: string | null;
  status: 'active' | 'draft';
  delivery_type?: 'stock' | 'order';
  /** Availability category: stock = in stock, order = on order. */
  availability?: 'stock' | 'order';
  main_image: string;
  images?: string;
  video_url?: string;
  video_urls?: string[];
  /** Copies in the M.Savdo video CDN, keyed by the original link. */
  video_cdn?: Record<string, string>;
  youtube_url?: string;
  video_first?: number | boolean;
  created_at?: string;
  views_count?: number;
  specifications?: Array<{ name: string; value: string }> | string;
  variants?: ProductVariant[];
  discount_percent?: number;
  quantity_discount_min?: number;
  quantity_discount_percent?: number;
  min_price_tjs?: number;
  max_price_tjs?: number;
}

export interface Category {
  id: number;
  name: string;
  parent_id: number | null;
  product_count?: number;
  rubric_id?: number | null;
  subcategories?: Category[];
  /** Official Somon path for this category node. */
  path?: string;
  /** Short name without the parent path ("Ноутбуки"). */
  label?: string;
}

export interface CartItem {
  id: string; // product_id + variant_sku
  product_id: number;
  variant_id?: number;
  base_sku: string;
  variant_sku: string;
  title: string;
  color: string;
  size: string;
  price_tjs: number;
  original_price_tjs?: number;
  image: string;
  quantity: number;
  stock: number;
  quantity_discount_min?: number;
  quantity_discount_percent?: number;
  delivery_type?: 'stock' | 'order';
  variants?: ProductVariant[];
}

export interface OrderItem {
  id?: number | string;
  product_id?: number;
  variant_id?: number;
  base_sku?: string;
  variant_sku?: string;
  title: string;
  color?: string;
  size?: string;
  price_tjs: number;
  image?: string;
  quantity: number;
  order_id?: number;
}

export interface Order {
  id: number;
  order_number: string;
  customer_name?: string;
  customer_phone?: string;
  customer_address?: string;
  customer_notes?: string;
  total_amount: number;
  total_amount_tjs?: number;
  status: 'new' | 'processing' | 'ordered_china' | 'in_transit' | 'delivered' | 'cancelled';
  delivery_type: string;
  items_json: string;
  items?: OrderItem[];
  promotions?: Array<{ promotion_id: number; title: string; code: string; amount: number }>;
  created_at: string;
}

export interface AdminUser {
  id: number;
  username: string;
}
