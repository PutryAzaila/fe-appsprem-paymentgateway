// ============================================================================
// Types matching backend API Resource responses
// ============================================================================

export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: number;
  duration_days: number;
  is_active: boolean;
  features: string[];
  available_stock: number;
  created_at: string;
  updated_at: string;
}

export interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string;
  created_at: string;
}

export interface Order {
  id: number;
  order_code: string;
  amount: number;
  status: OrderStatusValue;
  customer_email: string;
  paid_at: string | null;
  fulfilled_at: string | null;
  created_at: string;
  updated_at: string;
  customer?: Customer;
  product?: Product;
  payment?: Payment;
  premium_account?: PremiumAccount;
}

export type OrderStatusValue =
  | 'created'
  | 'pending'
  | 'paid'
  | 'fulfilled'
  | 'failed'
  | 'expired'
  | 'cancelled'
  | 'out_of_stock';

export interface Payment {
  id: number;
  order_id: number;
  midtrans_transaction_id: string | null;
  midtrans_order_id: string;
  snap_token: string | null;
  redirect_url: string | null;
  payment_type: string | null;
  transaction_status: string;
  fraud_status: string | null;
  gross_amount: number;
  created_at: string;
  updated_at: string;
  order?: Order;
}

export interface PremiumAccount {
  id: number;
  product_id: number;
  email_or_username: string;
  profile_info: string | null;
  status: 'available' | 'sold' | 'reserved';
  assigned_order_id: number | null;
  sold_at: string | null;
  created_at: string;
  updated_at: string;
  product?: Product;
}

export interface EmailLog {
  id: number;
  order_id: number;
  recipient_email: string;
  subject: string;
  body_preview: string | null;
  status: 'sent' | 'failed' | 'pending';
  mailer: string | null;
  error_message: string | null;
  created_at: string;
  updated_at: string;
  order?: Order;
}

export interface Testimonial {
  id: number;
  name: string;
  email?: string;
  rating: number;
  message: string;
  avatar: string | null;
  status: 'pending' | 'approved' | 'rejected' | 'hidden';
  is_featured: boolean;
  is_verified_purchase: boolean;
  approved_at: string | null;
  created_at: string;
  updated_at: string;
  product?: Product;
  customer?: Customer;
  order_id?: number;
  customer_id?: number;
}

export interface CheckoutForm {
  name: string;
  email: string;
  phone: string;
  productId: string;
}

export interface CheckoutResponse {
  orderId: string;
  orderCode: string;
  snapToken?: string;
  paymentUrl?: string;
}

export interface AdminUser {
  id: string;
  username: string;
  email: string;
  role: 'admin' | 'superadmin';
}

export interface LoginForm {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: AdminUser;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface DashboardStats {
  totalOrders: number;
  totalRevenue: number;
  pendingOrders: number;
  fulfilledOrders: number;
  totalProducts: number;
  totalStockAccounts: number;
  availableAccounts: number;
  todayOrders: number;
  todayRevenue: number;
}
