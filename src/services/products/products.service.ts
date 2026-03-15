import { apiClient, unwrapData } from '../http/api-client';
import { mapProduct, mapProducts } from '../mappers';

const PUBLIC_PRODUCTS_CACHE_KEY = 'public_products_cache_v1';
const PUBLIC_PRODUCTS_CACHE_TTL = 60_000;

interface CachedProductsPayload {
  timestamp: number;
  data: any[];
}

function readCachedProducts(): any[] | null {
  if (typeof sessionStorage === 'undefined') return null;

  const raw = sessionStorage.getItem(PUBLIC_PRODUCTS_CACHE_KEY);
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as CachedProductsPayload;
    if (Date.now() - parsed.timestamp > PUBLIC_PRODUCTS_CACHE_TTL) {
      sessionStorage.removeItem(PUBLIC_PRODUCTS_CACHE_KEY);
      return null;
    }
    return parsed.data;
  } catch {
    sessionStorage.removeItem(PUBLIC_PRODUCTS_CACHE_KEY);
    return null;
  }
}

function writeCachedProducts(data: any[]) {
  if (typeof sessionStorage === 'undefined') return;
  const payload: CachedProductsPayload = {
    timestamp: Date.now(),
    data,
  };
  sessionStorage.setItem(PUBLIC_PRODUCTS_CACHE_KEY, JSON.stringify(payload));
}

function clearCachedProducts() {
  if (typeof sessionStorage === 'undefined') return;
  sessionStorage.removeItem(PUBLIC_PRODUCTS_CACHE_KEY);
}

export interface CreateAdminProductPayload {
  name: string;
  description: string;
  price: number;
  durationDays: number;
  features: string[];
  availableStock: number;
  isActive?: boolean;
  slug?: string;
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export const productsService = {
  async listPublic(): Promise<any[]> {
    const cached = readCachedProducts();
    if (cached) {
      return cached;
    }

    const response = await apiClient.get<any>('/public/products');
    const data = mapProducts(unwrapData<any[]>(response));
    writeCachedProducts(data);
    return data;
  },

  async getPublicById(id: string | number): Promise<any | null> {
    const products = await this.listPublic();
    const found = products.find((item) => String(item.id) === String(id));
    return found || null;
  },

  async createAdmin(payload: CreateAdminProductPayload): Promise<any> {
    const response = await apiClient.post<any>(
      '/admin/products',
      {
        name: payload.name.trim(),
        slug: payload.slug || slugify(payload.name),
        description: payload.description.trim(),
        price: Number(payload.price),
        duration_days: Number(payload.durationDays),
        features: payload.features,
        available_stock: Number(payload.availableStock),
        is_active: payload.isActive ?? true,
      },
      { auth: true }
    );

    const created = mapProduct(unwrapData<any>(response));
    clearCachedProducts();
    return created;
  },
};
