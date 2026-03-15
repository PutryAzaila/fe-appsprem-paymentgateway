import type {
  Product, Order, PremiumAccount, EmailLog, Testimonial,
  CheckoutForm, CheckoutResponse, AuthResponse, DashboardStats,
  ApiResponse, PaginatedResponse,
} from '../types';
import {
  mapProduct, mapProducts, mapOrder, mapOrders, mapOrderStatus,
  mapPremiumAccount, mapPremiumAccounts,
  mapEmailLog, mapEmailLogs,
  mapTestimonial, mapTestimonials,
  mapDashboardStats,
} from './mappers';

const API_BASE = import.meta.env.PUBLIC_API_BASE_URL || 'http://app-prem.test/api';

// ============================================================================
// API Error
// ============================================================================
export class ApiError extends Error {
  status: number;
  errors?: Record<string, string[]>;

  constructor(message: string, status: number, errors?: Record<string, string[]>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

// ============================================================================
// Core fetch helper
// ============================================================================
async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {},
  auth = false,
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (auth && typeof localStorage !== 'undefined') {
    const token = localStorage.getItem('admin_token');
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });

  // Handle 401 — auto clear auth
  if (res.status === 401 && auth) {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('admin_token');
      localStorage.removeItem('admin_user');
    }
    if (typeof window !== 'undefined' && !window.location.pathname.includes('/admin/login')) {
      window.location.href = '/admin/login';
    }
    throw new ApiError('Sesi kedaluwarsa, silakan login kembali', 401);
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({ message: 'Request failed' }));
    throw new ApiError(
      body.message || `HTTP ${res.status}`,
      res.status,
      body.errors,
    );
  }

  return res.json();
}

/**
 * Unwrap standard `{ success, message, data }` envelope.
 * If the response has a `data` key, return it. Otherwise return the raw response.
 */
function unwrap<T>(response: any): T {
  if (response && typeof response === 'object' && 'data' in response) {
    return response.data as T;
  }
  return response as T;
}

// ============================================================================
// Public API — no auth required
// ============================================================================
export const publicApi = {
  /** GET /api/public/products → list active products */
  async getProducts(): Promise<any[]> {
    const res = await apiFetch<any>('/public/products');
    return mapProducts(unwrap<any[]>(res));
  },

  /** Find a single product from public products list */
  async getProduct(id: string | number): Promise<any> {
    const list = await this.getProducts();
    const found = list.find((item) => String(item.id) === String(id));
    if (!found) throw new ApiError('Produk tidak ditemukan', 404);
    return found;
  },

  /** GET /api/testimonials → approved testimonials */
  async getTestimonials(params?: { featured?: boolean; limit?: number; product_id?: number }): Promise<any[]> {
    const q = params ? '?' + new URLSearchParams(
      Object.entries(params)
        .filter(([, v]) => v !== undefined)
        .map(([k, v]) => [k, String(v)])
    ).toString() : '';
    const res = await apiFetch<any>(`/testimonials${q}`);
    return mapTestimonials(unwrap<any[]>(res));
  },

  /** POST /api/testimonials → submit a testimonial */
  async submitTestimonial(data: { name: string; email?: string; rating: number; message: string; product_id?: number; order_code?: string }): Promise<any> {
    const res = await apiFetch<any>('/testimonials', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return mapTestimonial(unwrap<any>(res));
  },

  /**
  * Create order: POST /api/public/orders
  * Then create payment: POST /api/public/payments/create
   * Returns checkout response with snap_token / redirect_url
   */
  async checkout(form: CheckoutForm): Promise<CheckoutResponse> {
    // Step 1: Create order
    const orderRes = await apiFetch<ApiResponse<{
      order_code: string;
      amount: number;
      status: string;
      product: string;
    }>>('/public/orders', {
      method: 'POST',
      body: JSON.stringify({
        product_id: Number(form.productId),
        name: form.name,
        email: form.email,
        phone: form.phone,
      }),
    });
    const order = unwrap<{ order_code: string; amount: number; status: string; product: string }>(orderRes);

    // Step 2: Create payment
    const payRes = await apiFetch<ApiResponse<{
      order_code: string;
      snap_token: string;
      redirect_url: string;
      client_key: string;
    }>>('/public/payments/create', {
      method: 'POST',
      body: JSON.stringify({ order_code: order.order_code }),
    });
    const payment = unwrap<{ order_code: string; snap_token: string; redirect_url: string; client_key: string }>(payRes);

    return {
      orderId: order.order_code,
      orderCode: order.order_code,
      snapToken: payment.snap_token,
      paymentUrl: payment.redirect_url,
    };
  },

  /** GET /api/orders/{order_code}/status */
  async getOrderStatus(orderCode: string): Promise<any> {
    const res = await apiFetch<ApiResponse<any>>(`/orders/${orderCode}/status`);
    return mapOrderStatus(unwrap(res));
  },
};

// ============================================================================
// Admin API — auth required (Bearer token)
// ============================================================================
export const adminApi = {
  /** POST /api/admin/login */
  async login(email: string, password: string): Promise<AuthResponse> {
    const res = await apiFetch<ApiResponse<{ token: string; user: { id: number; name: string; email: string } }>>('/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    const data = unwrap<{ token: string; user: { id: number; name: string; email: string } }>(res);
    return {
      token: data.token,
      user: {
        id: String(data.user.id),
        username: data.user.name,
        email: data.user.email,
        role: 'admin',
      },
    };
  },

  /** POST /api/admin/logout */
  async logout(): Promise<void> {
    await apiFetch('/admin/logout', { method: 'POST' }, true);
  },

  /** GET /api/admin/me */
  async getProfile(): Promise<{ id: number; name: string; email: string }> {
    const res = await apiFetch<ApiResponse<any>>('/admin/me', {}, true);
    return unwrap(res);
  },

  /** GET /api/admin/dashboard */
  async getDashboardStats(): Promise<any> {
    const res = await apiFetch<ApiResponse<any>>('/admin/dashboard', {}, true);
    return mapDashboardStats(unwrap<any>(res));
  },

  // --- Products CRUD ---

  /** GET /api/admin/products */
  async getProducts(params?: Record<string, string>): Promise<any> {
    const q = params ? '?' + new URLSearchParams(params).toString() : '';
    const res = await apiFetch<any>(`/admin/products${q}`, {}, true);
    const paginated = mapPaginatedResponse<any>(res);
    paginated.data = mapProducts(paginated.data);
    return paginated;
  },

  /** GET /api/admin/products/{id} */
  async getProduct(id: string | number): Promise<any> {
    const res = await apiFetch<any>(`/admin/products/${id}`, {}, true);
    return mapProduct(unwrap<any>(res));
  },

  /** POST /api/admin/products */
  async createProduct(data: Record<string, any>): Promise<any> {
    const res = await apiFetch<any>('/admin/products', {
      method: 'POST',
      body: JSON.stringify(data),
    }, true);
    return mapProduct(unwrap<any>(res));
  },

  /** PUT /api/admin/products/{id} */
  async updateProduct(id: string | number, data: Record<string, any>): Promise<any> {
    const res = await apiFetch<any>(`/admin/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }, true);
    return mapProduct(unwrap<any>(res));
  },

  /** DELETE /api/admin/products/{id} */
  async deleteProduct(id: string | number): Promise<void> {
    await apiFetch(`/admin/products/${id}`, { method: 'DELETE' }, true);
  },

  // --- Orders (read-only) ---

  /** GET /api/admin/orders */
  async getOrders(params?: Record<string, string>): Promise<any> {
    const q = params ? '?' + new URLSearchParams(params).toString() : '';
    const res = await apiFetch<any>(`/admin/orders${q}`, {}, true);
    const paginated = mapPaginatedResponse<any>(res);
    paginated.data = mapOrders(paginated.data);
    return paginated;
  },

  /** GET /api/admin/orders/{id} */
  async getOrder(id: string | number): Promise<any> {
    const res = await apiFetch<any>(`/admin/orders/${id}`, {}, true);
    return mapOrder(unwrap<any>(res));
  },

  // --- Premium Accounts CRUD ---

  /** GET /api/admin/premium-accounts */
  async getPremiumAccounts(params?: Record<string, string>): Promise<any> {
    const q = params ? '?' + new URLSearchParams(params).toString() : '';
    const res = await apiFetch<any>(`/admin/premium-accounts${q}`, {}, true);
    const paginated = mapPaginatedResponse<any>(res);
    paginated.data = mapPremiumAccounts(paginated.data);
    return paginated;
  },

  /** GET /api/admin/premium-accounts/{id} */
  async getPremiumAccount(id: string | number): Promise<any> {
    const res = await apiFetch<any>(`/admin/premium-accounts/${id}`, {}, true);
    return mapPremiumAccount(unwrap<any>(res));
  },

  /** POST /api/admin/premium-accounts */
  async createPremiumAccount(data: Record<string, any>): Promise<any> {
    const res = await apiFetch<any>('/admin/premium-accounts', {
      method: 'POST',
      body: JSON.stringify(data),
    }, true);
    return mapPremiumAccount(unwrap<any>(res));
  },

  /** PUT /api/admin/premium-accounts/{id} */
  async updatePremiumAccount(id: string | number, data: Record<string, any>): Promise<any> {
    const res = await apiFetch<any>(`/admin/premium-accounts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }, true);
    return mapPremiumAccount(unwrap<any>(res));
  },

  /** DELETE /api/admin/premium-accounts/{id} */
  async deletePremiumAccount(id: string | number): Promise<void> {
    await apiFetch(`/admin/premium-accounts/${id}`, { method: 'DELETE' }, true);
  },

  // Backward-compatible aliases for islands that use old method names
  async createAccount(data: Record<string, any>): Promise<any> {
    // Map frontend field names to backend field names
    const mapped = {
      product_id: data.productId ?? data.product_id,
      email_or_username: data.credential ?? data.email_or_username,
      profile_info: data.note ?? data.profile_info ?? null,
    };
    return this.createPremiumAccount(mapped);
  },
  async deleteAccount(id: string | number): Promise<void> {
    return this.deletePremiumAccount(id);
  },

  // --- Payments (read-only) ---

  /** GET /api/admin/payments */
  async getPayments(params?: Record<string, string>): Promise<any> {
    const q = params ? '?' + new URLSearchParams(params).toString() : '';
    const res = await apiFetch<any>(`/admin/payments${q}`, {}, true);
    return mapPaginatedResponse(res);
  },

  // --- Email Logs (read-only) ---

  /** GET /api/admin/email-logs */
  async getEmailLogs(params?: Record<string, string>): Promise<any> {
    const q = params ? '?' + new URLSearchParams(params).toString() : '';
    const res = await apiFetch<any>(`/admin/email-logs${q}`, {}, true);
    const paginated = mapPaginatedResponse<any>(res);
    paginated.data = mapEmailLogs(paginated.data);
    return paginated;
  },

  // --- Testimonials CRUD + actions ---

  /** GET /api/admin/testimonials */
  async getTestimonials(params?: Record<string, string>): Promise<any> {
    const q = params ? '?' + new URLSearchParams(params).toString() : '';
    const res = await apiFetch<any>(`/admin/testimonials${q}`, {}, true);
    const paginated = mapPaginatedResponse<any>(res);
    paginated.data = mapTestimonials(paginated.data);
    return paginated;
  },

  /** POST /api/admin/testimonials */
  async createTestimonial(data: Record<string, any>): Promise<any> {
    const res = await apiFetch<any>('/admin/testimonials', {
      method: 'POST',
      body: JSON.stringify(data),
    }, true);
    return mapTestimonial(unwrap<any>(res));
  },

  /** PUT /api/admin/testimonials/{id} */
  async updateTestimonial(id: string | number, data: Record<string, any>): Promise<any> {
    const res = await apiFetch<any>(`/admin/testimonials/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }, true);
    return mapTestimonial(unwrap<any>(res));
  },

  /** DELETE /api/admin/testimonials/{id} */
  async deleteTestimonial(id: string | number): Promise<void> {
    await apiFetch(`/admin/testimonials/${id}`, { method: 'DELETE' }, true);
  },

  /** PATCH /api/admin/testimonials/{id}/approve */
  async approveTestimonial(id: string | number): Promise<any> {
    const res = await apiFetch<any>(`/admin/testimonials/${id}/approve`, {
      method: 'PATCH',
    }, true);
    return mapTestimonial(unwrap<any>(res));
  },

  /** PATCH /api/admin/testimonials/{id}/reject */
  async rejectTestimonial(id: string | number): Promise<any> {
    const res = await apiFetch<any>(`/admin/testimonials/${id}/reject`, {
      method: 'PATCH',
    }, true);
    return mapTestimonial(unwrap<any>(res));
  },

  /** PATCH /api/admin/testimonials/{id}/toggle-featured */
  async toggleFeaturedTestimonial(id: string | number): Promise<any> {
    const res = await apiFetch<any>(`/admin/testimonials/${id}/toggle-featured`, {
      method: 'PATCH',
    }, true);
    return mapTestimonial(unwrap<any>(res));
  },
};

// ============================================================================
// Auth service — localStorage token management
// ============================================================================
export const authService = {
  login(token: string, user: any) {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('admin_token', token);
      localStorage.setItem('admin_user', JSON.stringify(user));
    }
  },
  logout() {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('admin_token');
      localStorage.removeItem('admin_user');
    }
  },
  isAuthenticated(): boolean {
    if (typeof localStorage === 'undefined') return false;
    return !!localStorage.getItem('admin_token');
  },
  getToken(): string | null {
    if (typeof localStorage === 'undefined') return null;
    return localStorage.getItem('admin_token');
  },
  getUser() {
    if (typeof localStorage === 'undefined') return null;
    const u = localStorage.getItem('admin_user');
    return u ? JSON.parse(u) : null;
  },
};

// ============================================================================
// Helpers
// ============================================================================

/**
 * Map Laravel paginated response to our PaginatedResponse shape.
 * Laravel returns: { data: [...], links: {...}, meta: { current_page, last_page, per_page, total, ... } }
 * Or via ResourceCollection: { data: [...], links: {...}, meta: {...}, success: bool, message: string }
 */
function mapPaginatedResponse<T>(res: any): PaginatedResponse<T> {
  // Laravel resource collection format
  if (res.meta) {
    return {
      data: res.data ?? [],
      total: res.meta.total ?? 0,
      page: res.meta.current_page ?? 1,
      limit: res.meta.per_page ?? 20,
      totalPages: res.meta.last_page ?? 1,
    };
  }
  // Simple paginate or non-paginated array
  if (Array.isArray(res.data)) {
    return {
      data: res.data,
      total: res.total ?? res.data.length,
      page: res.current_page ?? 1,
      limit: res.per_page ?? 20,
      totalPages: res.last_page ?? 1,
    };
  }
  // Fallback: treat entire response as array
  if (Array.isArray(res)) {
    return {
      data: res,
      total: res.length,
      page: 1,
      limit: res.length,
      totalPages: 1,
    };
  }
  return { data: [], total: 0, page: 1, limit: 20, totalPages: 0 };
}
