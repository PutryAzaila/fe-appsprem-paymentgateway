/**
 * Mappers: transform backend snake_case API responses → frontend camelCase shapes.
 * This bridges the gap between Laravel Resource JSON and what the SolidJS islands expect.
 */

// ============================================================================
// Product mapper
// ============================================================================
export function mapProduct(raw: any): any {
  if (!raw) return raw;
  return {
    id: String(raw.id),
    name: raw.name ?? '',
    slug: raw.slug ?? '',
    description: raw.description ?? '',
    price: raw.price ?? 0,
    originalPrice: null, // backend doesn't have this yet
    duration: raw.duration_days ? `${raw.duration_days} Hari` : '30 Hari',
    features: raw.features ?? [],
    badge: null,
    popular: false,
    stock: raw.available_stock ?? 0,
    category: '',
    imageUrl: null,
    isActive: raw.is_active ?? true,
    createdAt: raw.created_at ?? '',
    updatedAt: raw.updated_at ?? '',
    // Keep originals for admin forms
    _raw: raw,
  };
}

export function mapProducts(raw: any[]): any[] {
  return (raw || []).map(mapProduct);
}

// ============================================================================
// Order mapper
// ============================================================================
export function mapOrder(raw: any): any {
  if (!raw) return raw;
  return {
    id: String(raw.id),
    orderCode: raw.order_code ?? '',
    customerName: raw.customer?.name ?? '',
    customerEmail: raw.customer?.email ?? raw.customer_email ?? '',
    customerPhone: raw.customer?.phone ?? '',
    productId: raw.product?.id ? String(raw.product.id) : '',
    productName: raw.product?.name ?? '',
    amount: raw.amount ?? 0,
    status: raw.status ?? 'pending',
    paymentStatus: raw.payment?.transaction_status ?? 'pending',
    paymentType: raw.payment?.payment_type ?? null,
    createdAt: raw.created_at ?? '',
    updatedAt: raw.updated_at ?? '',
    paidAt: raw.paid_at ?? null,
    fulfilledAt: raw.fulfilled_at ?? null,
    accountDelivered: raw.premium_account != null || raw.fulfilled_at != null,
    snapToken: raw.payment?.snap_token ?? null,
    paymentUrl: raw.payment?.redirect_url ?? null,
    _raw: raw,
  };
}

export function mapOrders(raw: any[]): any[] {
  return (raw || []).map(mapOrder);
}

// ============================================================================
// Order Status mapper (public endpoint has different shape)
// ============================================================================
export function mapOrderStatus(raw: any): any {
  if (!raw) return raw;
  return {
    orderCode: raw.order_code ?? '',
    status: raw.status ?? 'pending',
    amount: raw.amount ?? 0,
    productName: raw.product ?? '',
    paymentStatus: raw.payment_status ?? 'pending',
    paymentType: raw.payment_type ?? null,
    customerName: raw.customer_name ?? '',
    customerEmail: raw.customer_email ?? '',
    paidAt: raw.paid_at ?? null,
    fulfilledAt: raw.fulfilled_at ?? null,
    createdAt: raw.created_at ?? '',
  };
}

// ============================================================================
// Premium Account mapper
// ============================================================================
export function mapPremiumAccount(raw: any): any {
  if (!raw) return raw;
  return {
    id: String(raw.id),
    productId: raw.product_id ? String(raw.product_id) : '',
    productName: raw.product?.name ?? '',
    credential: raw.email_or_username ?? '',
    note: raw.profile_info ?? '',
    isUsed: raw.status === 'sold',
    usedAt: raw.sold_at ?? null,
    orderId: raw.assigned_order_id ? String(raw.assigned_order_id) : null,
    status: raw.status ?? 'available',
    createdAt: raw.created_at ?? '',
    _raw: raw,
  };
}

export function mapPremiumAccounts(raw: any[]): any[] {
  return (raw || []).map(mapPremiumAccount);
}

// ============================================================================
// Email Log mapper
// ============================================================================
export function mapEmailLog(raw: any): any {
  if (!raw) return raw;
  return {
    id: String(raw.id),
    orderId: raw.order_id ? String(raw.order_id) : '',
    recipientEmail: raw.recipient_email ?? '',
    subject: raw.subject ?? '',
    bodyPreview: raw.body_preview ?? '',
    status: raw.status ?? 'pending',
    mailer: raw.mailer ?? null,
    sentAt: raw.status === 'sent' ? raw.created_at : null,
    errorMessage: raw.error_message ?? null,
    createdAt: raw.created_at ?? '',
    orderCode: raw.order?.order_code ?? '',
    _raw: raw,
  };
}

export function mapEmailLogs(raw: any[]): any[] {
  return (raw || []).map(mapEmailLog);
}

// ============================================================================
// Testimonial mapper
// ============================================================================
export function mapTestimonial(raw: any): any {
  if (!raw) return raw;
  return {
    id: String(raw.id),
    name: raw.name ?? '',
    email: raw.email ?? '',
    rating: raw.rating ?? 5,
    comment: raw.message ?? '',
    message: raw.message ?? '',
    productName: raw.product?.name ?? '',
    avatarUrl: raw.avatar ?? null,
    status: raw.status ?? 'pending',
    isFeatured: raw.is_featured ?? false,
    isVerifiedPurchase: raw.is_verified_purchase ?? false,
    approvedAt: raw.approved_at ?? null,
    createdAt: raw.created_at ?? '',
    _raw: raw,
  };
}

export function mapTestimonials(raw: any[]): any[] {
  return (raw || []).map(mapTestimonial);
}

// ============================================================================
// Dashboard Stats mapper
// ============================================================================
export function mapDashboardStats(raw: any): any {
  if (!raw) return raw;
  return {
    totalOrders: raw.total_orders ?? 0,
    totalRevenue: raw.total_revenue ?? 0,
    pendingOrders: raw.total_pending_orders ?? 0,
    fulfilledOrders: raw.total_paid_orders ?? 0,
    totalProducts: 0,
    totalStockAccounts: (raw.total_available_premium_accounts ?? 0) + (raw.total_sold_premium_accounts ?? 0),
    availableAccounts: raw.total_available_premium_accounts ?? 0,
    soldAccounts: raw.total_sold_premium_accounts ?? 0,
    pendingTestimonials: raw.total_testimonials_pending ?? 0,
    approvedTestimonials: raw.total_testimonials_approved ?? 0,
    todayOrders: 0,
    todayRevenue: 0,
  };
}
