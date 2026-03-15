import { createSignal, onMount, For, Show } from 'solid-js';
import { Search, Filter, RefreshCw, Eye, ChevronLeft, ChevronRight, ShoppingCart } from 'lucide-solid';
import { adminApi } from '../services/api';
import { formatCurrency, formatDateShort, getOrderStatusLabel, getOrderStatusColor } from '../utils/index';
import { TableSkeleton } from '../components/shared/Skeleton';
import { ErrorState, EmptyState } from '../components/shared/States';

const statusOptions = [
  { value: '', label: 'Semua Status' },
  { value: 'pending', label: 'Menunggu Pembayaran' },
  { value: 'paid', label: 'Pembayaran Diterima' },
  { value: 'fulfilled', label: 'Selesai' },
  { value: 'failed', label: 'Gagal' },
  { value: 'expired', label: 'Kedaluwarsa' },
  { value: 'cancelled', label: 'Dibatalkan' },
];

export default function AdminOrders() {
  const [orders, setOrders] = createSignal<any[]>([]);
  const [total, setTotal] = createSignal(0);
  const [page, setPage] = createSignal(1);
  const [totalPages, setTotalPages] = createSignal(1);
  const [loading, setLoading] = createSignal(true);
  const [error, setError] = createSignal<string | null>(null);
  const [search, setSearch] = createSignal('');
  const [status, setStatus] = createSignal('');

  const fetchOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      const params: Record<string, string> = { page: String(page()), limit: '10' };
      if (search()) params.search = search();
      if (status()) params.status = status();
      const result = await adminApi.getOrders(params);
      const data = Array.isArray(result) ? result : result.data || [];
      setOrders(data);
      setTotal(Array.isArray(result) ? data.length : result.total || data.length);
      setTotalPages(Array.isArray(result) ? 1 : result.totalPages || 1);
    } catch (err: any) {
      setError(err?.message || 'Gagal memuat data orders');
    } finally {
      setLoading(false);
    }
  };

  onMount(fetchOrders);

  const handleSearch = (e: Event) => {
    e.preventDefault();
    setPage(1);
    fetchOrders();
  };

  const handleStatusChange = (e: Event) => {
    setStatus((e.target as HTMLSelectElement).value);
    setPage(1);
    fetchOrders();
  };

  return (
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-100">Orders</h1>
          <p class="text-sm text-surface-500 dark:text-surface-400 mt-0.5">{total()} total order ditemukan</p>
        </div>
        <button onClick={fetchOrders} class="btn-secondary gap-2">
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      {/* Filters */}
      <div class="card p-4">
        <form onSubmit={handleSearch} class="flex flex-wrap gap-3">
          <div class="relative flex-1 min-w-48">
            <Search size={15} class="absolute left-3.5 top-3 text-surface-400" />
            <input
              type="text"
              placeholder="Cari kode, nama, email..."
              value={search()}
              onInput={e => setSearch((e.target as HTMLInputElement).value)}
              class="input-base pl-10"
            />
          </div>
          <select onchange={handleStatusChange} class="input-base w-auto">
            <For each={statusOptions}>
              {opt => <option value={opt.value}>{opt.label}</option>}
            </For>
          </select>
          <button type="submit" class="btn-primary">
            <Filter size={15} /> Cari
          </button>
        </form>
      </div>

      {/* Table */}
      <div class="card overflow-hidden">
        <Show when={loading()}>
          <TableSkeleton rows={6} cols={8} />
        </Show>
        <Show when={!loading() && error()}>
          <ErrorState error={error() || undefined} onRetry={fetchOrders} />
        </Show>
        <Show when={!loading() && !error()}>
          <div class="overflow-x-auto content-fade-in">
            <table class="table-base">
              <thead>
                <tr>
                  <th>Kode Order</th>
                  <th>Pelanggan</th>
                  <th>Produk</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Akun Terkirim</th>
                  <th>Tanggal</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                <Show when={orders().length === 0}>
                  <tr><td colspan="8">
                    <EmptyState
                      icon={<ShoppingCart size={28} class="text-surface-400" />}
                      title="Tidak ada order"
                      description="Tidak ada order ditemukan dengan filter ini."
                    />
                  </td></tr>
                </Show>
                <For each={orders()}>
                  {(order) => (
                    <tr>
                      <td>
                        <span class="font-mono text-xs font-semibold text-brand-600 dark:text-brand-400">{order.orderCode}</span>
                      </td>
                      <td>
                        <div>
                          <p class="font-medium text-surface-900 dark:text-surface-100 text-sm">{order.customerName}</p>
                          <p class="text-xs text-surface-400">{order.customerEmail}</p>
                        </div>
                      </td>
                      <td class="text-sm">{order.productName}</td>
                      <td class="font-semibold text-sm">{formatCurrency(order.amount)}</td>
                      <td>
                        <span class={getOrderStatusColor(order.status)}>
                          {getOrderStatusLabel(order.status)}
                        </span>
                      </td>
                      <td>
                        <span class={order.accountDelivered ? 'badge-green' : 'badge-gray'}>
                          {order.accountDelivered ? 'Terkirim' : 'Belum'}
                        </span>
                      </td>
                      <td class="text-xs text-surface-400">{formatDateShort(order.createdAt)}</td>
                      <td>
                        <a
                          href={`/admin/orders/${order.id}`}
                          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-brand-600 dark:text-brand-400 hover:bg-brand-50 dark:hover:bg-brand-900/20 transition-colors"
                          style="text-decoration:none;"
                        >
                          <Eye size={13} />Detail
                        </a>
                      </td>
                    </tr>
                  )}
                </For>
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <Show when={totalPages() > 1}>
            <div class="flex items-center justify-between px-6 py-4 border-t border-surface-100 dark:border-surface-800">
              <p class="text-sm text-surface-500">Halaman {page()} dari {totalPages()}</p>
              <div class="flex gap-2">
                <button
                  onClick={() => { setPage(p => Math.max(1, p - 1)); fetchOrders(); }}
                  disabled={page() <= 1}
                  class="p-2 rounded-lg border border-surface-200 dark:border-surface-700 text-surface-600 dark:text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  onClick={() => { setPage(p => Math.min(totalPages(), p + 1)); fetchOrders(); }}
                  disabled={page() >= totalPages()}
                  class="p-2 rounded-lg border border-surface-200 dark:border-surface-700 text-surface-600 dark:text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors disabled:opacity-40"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </Show>
        </Show>
      </div>
    </div>
  );
}
