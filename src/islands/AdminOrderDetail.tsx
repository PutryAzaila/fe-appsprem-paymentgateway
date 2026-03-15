import { createSignal, onMount, Show } from 'solid-js';
import { ArrowLeft, Package, Mail, Phone, User, CreditCard, CheckCircle2, Clock, XCircle, RefreshCw } from 'lucide-solid';
import { adminApi } from '../services/api';
import { formatCurrency, formatDate, getOrderStatusLabel, getOrderStatusColor } from '../utils/index';
import { OrderDetailSkeleton } from '../components/shared/Skeleton';
import { ErrorState } from '../components/shared/States';

interface Props {
  orderId: string;
}

export default function AdminOrderDetail(props: Props) {
  const [order, setOrder] = createSignal<any>(null);
  const [loading, setLoading] = createSignal(true);
  const [error, setError] = createSignal<string | null>(null);

  const fetchOrder = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminApi.getOrder(props.orderId);
      setOrder(data);
    } catch (err: any) {
      setError(err?.message || 'Gagal memuat detail order');
    } finally {
      setLoading(false);
    }
  };

  onMount(fetchOrder);

  return (
    <div class="space-y-6">
      <div class="flex items-center gap-4">
        <a href="/admin/orders" class="p-2 rounded-xl border border-surface-200 dark:border-surface-700 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors text-surface-600 dark:text-surface-400" style="text-decoration:none;">
          <ArrowLeft size={18} />
        </a>
        <div>
          <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-100">Detail Order</h1>
          <Show when={order()}>
            <p class="text-sm text-surface-400 mt-0.5 font-mono">{order()?.orderCode}</p>
          </Show>
        </div>
      </div>

      <Show when={loading()}>
        <OrderDetailSkeleton />
      </Show>

      <Show when={!loading() && error()}>
        <ErrorState error={error() || undefined} onRetry={fetchOrder} />
      </Show>

      <Show when={!loading() && !error() && order()}>
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 content-fade-in">
          {/* Main info */}
          <div class="lg:col-span-2 space-y-6">
            <div class="card p-6">
              <h3 class="font-semibold text-surface-900 dark:text-surface-100 mb-4 flex items-center gap-2"><User size={16} class="text-brand-500" />Data Pelanggan</h3>
              <div class="grid grid-cols-2 gap-4 text-sm">
                {[
                  ['Nama', order()?.customerName],
                  ['Email', order()?.customerEmail],
                  ['No HP', order()?.customerPhone],
                  ['Tanggal Order', formatDate(order()?.createdAt)],
                ].map(([k, v]) => (
                  <div>
                    <p class="text-surface-400 mb-0.5">{k}</p>
                    <p class="font-medium text-surface-900 dark:text-surface-100">{v}</p>
                  </div>
                ))}
              </div>
            </div>

            <div class="card p-6">
              <h3 class="font-semibold text-surface-900 dark:text-surface-100 mb-4 flex items-center gap-2"><Package size={16} class="text-brand-500" />Produk</h3>
              <div class="flex items-center justify-between p-4 rounded-xl bg-surface-50 dark:bg-surface-800 border border-surface-200 dark:border-surface-700">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500/10 to-accent-500/10 border border-brand-200/50 dark:border-brand-700/30 flex items-center justify-center">
                    <span class="text-sm font-bold text-brand-500">{order()?.productName?.charAt(0)}</span>
                  </div>
                  <div>
                    <p class="font-semibold text-surface-900 dark:text-surface-100">{order()?.productName}</p>
                    <p class="text-xs text-surface-400">ID: {order()?.productId}</p>
                  </div>
                </div>
                <p class="font-bold text-lg text-surface-900 dark:text-surface-100">{formatCurrency(order()?.amount)}</p>
              </div>
            </div>
          </div>

          {/* Status sidebar */}
          <div class="space-y-4">
            <div class="card p-6">
              <h3 class="font-semibold text-surface-900 dark:text-surface-100 mb-4 flex items-center gap-2"><CreditCard size={16} class="text-brand-500" />Status</h3>
              <div class="space-y-3">
                <div class="flex items-center justify-between">
                  <span class="text-sm text-surface-500">Order</span>
                  <span class={getOrderStatusColor(order()?.status)}>{getOrderStatusLabel(order()?.status)}</span>
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-sm text-surface-500">Pembayaran</span>
                  <span class={order()?.paymentStatus === 'paid' ? 'badge-green' : order()?.paymentStatus === 'failed' ? 'badge-red' : 'badge-yellow'}>
                    {order()?.paymentStatus === 'paid' ? 'Dibayar' : order()?.paymentStatus === 'failed' ? 'Gagal' : 'Pending'}
                  </span>
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-sm text-surface-500">Akun Terkirim</span>
                  <span class={order()?.accountDelivered ? 'badge-green' : 'badge-gray'}>
                    {order()?.accountDelivered ? 'Ya' : 'Belum'}
                  </span>
                </div>
              </div>
            </div>
            <div class="card p-6">
              <h3 class="font-semibold text-surface-900 dark:text-surface-100 mb-2">Total Pembayaran</h3>
              <p class="text-3xl font-extrabold text-brand-600 dark:text-brand-400">{formatCurrency(order()?.amount)}</p>
            </div>
          </div>
        </div>
      </Show>
    </div>
  );
}
