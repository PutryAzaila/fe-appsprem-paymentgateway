import { createSignal, Show, onMount } from 'solid-js';
import { Search, Package, Clock, CheckCircle2, XCircle, AlertTriangle, RefreshCw, Mail } from 'lucide-solid';
import { publicApi } from '../services/api';
import { formatCurrency, formatDate, getOrderStatusLabel } from '../utils/index';

export default function OrderStatus() {
  const [code, setCode] = createSignal('');
  const [loading, setLoading] = createSignal(false);
  const [order, setOrder] = createSignal<any>(null);
  const [error, setError] = createSignal('');

  onMount(() => {
    const params = new URLSearchParams(window.location.search);
    const c = params.get('code');
    if (c) { setCode(c); fetchOrder(c); }
  });

  async function fetchOrder(orderCode: string) {
    if (!orderCode.trim()) { setError('Masukkan kode order.'); return; }
    setLoading(true);
    setError('');
    setOrder(null);
    try {
      const data = await publicApi.getOrderStatus(orderCode.trim());
      setOrder(data);
    } catch (err: any) {
      setError('Order tidak ditemukan. Periksa kembali kode order kamu.');
    } finally {
      setLoading(false);
    }
  }

  const statusIcon = (status: string) => {
    const map: Record<string, any> = {
      pending: <Clock size={40} class="text-amber-500" />,
      paid: <Package size={40} class="text-blue-500" />,
      fulfilled: <CheckCircle2 size={40} class="text-emerald-500" />,
      failed: <XCircle size={40} class="text-red-500" />,
      expired: <AlertTriangle size={40} class="text-surface-400" />,
      cancelled: <XCircle size={40} class="text-red-500" />,
      out_of_stock: <AlertTriangle size={40} class="text-amber-500" />,
    };
    return map[status] || <Package size={40} class="text-surface-400" />;
  };

  const statusColor = (status: string) => {
    const map: Record<string, string> = {
      pending: 'border-amber-200 dark:border-amber-800/50 bg-amber-50 dark:bg-amber-900/10',
      paid: 'border-blue-200 dark:border-blue-800/50 bg-blue-50 dark:bg-blue-900/10',
      fulfilled: 'border-emerald-200 dark:border-emerald-800/50 bg-emerald-50 dark:bg-emerald-900/10',
      failed: 'border-red-200 dark:border-red-800/50 bg-red-50 dark:bg-red-900/10',
      expired: 'border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-800',
      cancelled: 'border-red-200 dark:border-red-800/50 bg-red-50 dark:bg-red-900/10',
    };
    return map[status] || 'border-surface-200 dark:border-surface-700';
  };

  return (
    <div class="max-w-lg mx-auto px-4 py-16">
      <div class="text-center mb-10">
        <div class="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-500 to-accent-500 mb-4 shadow-lg shadow-brand-500/30">
          <Search size={24} color="white" />
        </div>
        <h1 class="text-3xl font-bold text-surface-900 dark:text-surface-100 mb-2">Cek Status Order</h1>
        <p class="text-surface-500 dark:text-surface-400">Masukkan kode order untuk melihat status pembayaran dan pengiriman.</p>
      </div>

      <div class="card p-6 mb-6">
        <div class="flex gap-3">
          <input
            type="text"
            placeholder="Contoh: ORD-001"
            value={code()}
            onInput={e => setCode((e.target as HTMLInputElement).value)}
            onKeyDown={e => e.key === 'Enter' && fetchOrder(code())}
            class="input-base flex-1"
          />
          <button
            onClick={() => fetchOrder(code())}
            disabled={loading()}
            class="px-5 py-2.5 rounded-xl text-white font-semibold text-sm flex items-center gap-2 transition-all duration-200"
            style="background: linear-gradient(135deg, #0ea5e9, #0284c7); box-shadow: 0 4px 12px rgba(14,165,233,0.3);"
          >
            <Show when={loading()} fallback={<Search size={16} />}>
              <RefreshCw size={16} class="animate-spin" />
            </Show>
            Cek
          </button>
        </div>
        <Show when={error()}>
          <p class="text-sm text-red-500 dark:text-red-400 mt-3 flex items-center gap-1.5">
            <AlertTriangle size={14} />{error()}
          </p>
        </Show>
      </div>

      <Show when={order()}>
        <div class={`card p-6 border-2 ${statusColor(order()?.status)}`} style="animation: scaleIn 0.3s ease-out;">
          <div class="text-center mb-6">
            <div class="flex justify-center mb-3">{statusIcon(order()?.status)}</div>
            <h2 class="text-xl font-bold text-surface-900 dark:text-surface-100">{getOrderStatusLabel(order()?.status)}</h2>
            <p class="text-sm text-surface-400 mt-1">Kode: <span class="font-semibold text-brand-600 dark:text-brand-400">{order()?.orderCode}</span></p>
          </div>

          <div class="space-y-3 text-sm">
            <div class="flex justify-between py-2 border-b border-surface-100 dark:border-surface-800">
              <span class="text-surface-500">Produk</span>
              <span class="font-semibold text-surface-900 dark:text-surface-100">{order()?.productName}</span>
            </div>
            <div class="flex justify-between py-2 border-b border-surface-100 dark:border-surface-800">
              <span class="text-surface-500">Total</span>
              <span class="font-bold text-brand-600 dark:text-brand-400">{formatCurrency(order()?.amount || 0)}</span>
            </div>
            <div class="flex justify-between py-2 border-b border-surface-100 dark:border-surface-800">
              <span class="text-surface-500">Pemesan</span>
              <span class="font-semibold text-surface-900 dark:text-surface-100">{order()?.customerName}</span>
            </div>
            <div class="flex justify-between py-2">
              <span class="text-surface-500">Tanggal</span>
              <span class="font-medium text-surface-700 dark:text-surface-300">{order()?.createdAt ? formatDate(order().createdAt) : '-'}</span>
            </div>
          </div>

          <Show when={order()?.status === 'fulfilled'}>
            <div class="mt-5 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800/50">
              <div class="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 text-sm font-semibold mb-1">
                <Mail size={15} />
                Akun Telah Dikirim
              </div>
              <p class="text-xs text-emerald-600 dark:text-emerald-500">Akun premium kamu telah dikirimkan ke email {order()?.customerEmail}. Cek inbox atau folder spam.</p>
            </div>
          </Show>

          <Show when={order()?.status === 'pending'}>
            <div class="mt-5 p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/50">
              <p class="text-xs text-amber-700 dark:text-amber-400 font-medium">Selesaikan pembayaran sebelum batas waktu. Order akan otomatis dibatalkan jika melewati batas waktu.</p>
            </div>
          </Show>

          <button
            onClick={() => fetchOrder(code())}
            class="mt-4 w-full btn-secondary flex items-center justify-center gap-2"
          >
            <RefreshCw size={15} />
            Refresh Status
          </button>
        </div>
      </Show>
    </div>
  );
}
