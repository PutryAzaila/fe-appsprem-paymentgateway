import { createSignal, onMount, For, Show } from 'solid-js';
import { TrendingUp, ShoppingCart, Package, Users, DollarSign, Clock, CheckCircle, AlertCircle, ArrowUpRight } from 'lucide-solid';
import { adminApi } from '../services/api';
import { formatCurrency, formatDateShort, getOrderStatusLabel, getOrderStatusColor } from '../utils/index';
import { StatCardSkeleton, SummaryCardSkeleton, TableSkeleton } from '../components/shared/Skeleton';
import { ErrorState, EmptyState, FadeIn } from '../components/shared/States';
import { useAsyncData } from '../utils/useAsyncData';

export default function AdminDashboard() {
  const [stats, statsLoading, statsError, refetchStats] = useAsyncData(
    () => adminApi.getDashboardStats(),
    { cacheKey: 'admin:dashboard-stats' }
  );
  const [ordersResult, ordersLoading, ordersError, refetchOrders] = useAsyncData(
    () => adminApi.getOrders({ limit: '5', page: '1' }),
    { cacheKey: 'admin:recent-orders' }
  );

  const recentOrders = () => {
    const o = ordersResult();
    if (!o) return [];
    return (Array.isArray(o) ? o : o.data || []).slice(0, 5);
  };

  const loading = () => statsLoading() || ordersLoading();
  const hasError = () => statsError() || ordersError();

  const refetch = async () => {
    await Promise.all([refetchStats(), refetchOrders()]);
  };

  const statCards = () => [
    { label: 'Total Revenue', value: formatCurrency(stats()?.totalRevenue || 0), change: '+12%', icon: DollarSign, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
    { label: 'Total Orders', value: stats()?.totalOrders || 0, change: '+8%', icon: ShoppingCart, color: 'text-brand-500', bg: 'bg-brand-50 dark:bg-brand-900/20' },
    { label: 'Pending Orders', value: stats()?.pendingOrders || 0, change: null, icon: Clock, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-900/20' },
    { label: 'Stok Akun', value: `${stats()?.availableAccounts || 0} / ${stats()?.totalStockAccounts || 0}`, change: null, icon: Users, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-900/20' },
  ];

  return (
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-100">Dashboard</h1>
          <p class="text-sm text-surface-500 dark:text-surface-400 mt-0.5">Selamat datang kembali. Berikut ringkasan hari ini.</p>
        </div>
        <div class="text-sm text-surface-400">{new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
      </div>

      {/* Stats grid */}
      <Show when={hasError() && !loading()}>
        <ErrorState error={statsError() || ordersError() || undefined} onRetry={refetch} />
      </Show>
      <Show when={loading()}>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCardSkeleton /><StatCardSkeleton /><StatCardSkeleton /><StatCardSkeleton />
        </div>
      </Show>
      <Show when={!loading() && !hasError() && stats()}>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 content-fade-in">
          <For each={statCards()}>
            {(s, i) => (
              <div
                class="card p-5 transition-all duration-300 group cursor-default"
                style={`animation: fadeUp 0.5s ease-out ${i() * 80}ms both;`}
                onMouseEnter={e => {
                  const el = e.currentTarget as HTMLElement;
                  el.style.transform = 'translateY(-2px)';
                  el.style.boxShadow = '0 12px 40px rgba(0,0,0,0.08)';
                }}
                onMouseLeave={e => {
                  const el = e.currentTarget as HTMLElement;
                  el.style.transform = 'translateY(0)';
                  el.style.boxShadow = '';
                }}
              >
                <div class="flex items-center justify-between mb-3">
                  <div class={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center`}>
                    <s.icon size={20} class={s.color} />
                  </div>
                  <Show when={s.change}>
                    <span class="flex items-center gap-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 px-2 py-0.5 rounded-full">
                      <ArrowUpRight size={12} />{s.change}
                    </span>
                  </Show>
                </div>
                <div class="text-2xl font-bold text-surface-900 dark:text-surface-100 mb-0.5">{s.value}</div>
                <div class="text-xs text-surface-500 dark:text-surface-400">{s.label}</div>
              </div>
            )}
          </For>
        </div>
      </Show>

      {/* Today summary */}
      <Show when={loading()}>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SummaryCardSkeleton /><SummaryCardSkeleton />
        </div>
      </Show>
      <Show when={!loading() && !hasError() && stats()}>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="card p-5" style="animation: fadeUp 0.5s ease-out 0.3s both;">
            <div class="flex items-center gap-2 mb-4">
              <TrendingUp size={18} class="text-brand-500" />
              <h3 class="font-semibold text-surface-900 dark:text-surface-100">Hari Ini</h3>
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div class="p-4 rounded-xl bg-brand-50 dark:bg-brand-900/20 border border-brand-100 dark:border-brand-800/30">
                <p class="text-xs text-surface-500 mb-1">Order Hari Ini</p>
                <p class="text-2xl font-bold text-brand-600 dark:text-brand-400">{stats()?.todayOrders}</p>
              </div>
              <div class="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800/30">
                <p class="text-xs text-surface-500 mb-1">Revenue Hari Ini</p>
                <p class="text-xl font-bold text-emerald-600 dark:text-emerald-400">{formatCurrency(stats()?.todayRevenue || 0)}</p>
              </div>
            </div>
          </div>
          <div class="card p-5" style="animation: fadeUp 0.5s ease-out 0.35s both;">
            <div class="flex items-center gap-2 mb-4">
              <Package size={18} class="text-purple-500" />
              <h3 class="font-semibold text-surface-900 dark:text-surface-100">Status Produk</h3>
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div class="p-4 rounded-xl bg-purple-50 dark:bg-purple-900/20 border border-purple-100 dark:border-purple-800/30">
                <p class="text-xs text-surface-500 mb-1">Total Produk</p>
                <p class="text-2xl font-bold text-purple-600 dark:text-purple-400">{stats()?.totalProducts}</p>
              </div>
              <div class="p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800/30">
                <p class="text-xs text-surface-500 mb-1">Order Selesai</p>
                <p class="text-2xl font-bold text-amber-600 dark:text-amber-400">{stats()?.fulfilledOrders}</p>
              </div>
            </div>
          </div>
        </div>
      </Show>

      {/* Recent orders */}
      <div class="card" style="animation: fadeUp 0.5s ease-out 0.4s both;">
        <div class="flex items-center justify-between px-6 py-4 border-b border-surface-100 dark:border-surface-800">
          <h3 class="font-semibold text-surface-900 dark:text-surface-100">Order Terbaru</h3>
          <a href="/admin/orders" class="text-sm text-brand-500 hover:text-brand-600 font-medium transition-colors" style="text-decoration:none;">
            Lihat Semua
          </a>
        </div>
        <Show when={loading()}>
          <TableSkeleton rows={3} cols={6} />
        </Show>
        <Show when={!loading()}>
          <div class="overflow-x-auto content-fade-in">
            <table class="table-base">
              <thead>
                <tr>
                  <th>Kode</th>
                  <th>Pelanggan</th>
                  <th>Produk</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Tanggal</th>
                </tr>
              </thead>
              <tbody>
                <Show when={recentOrders().length === 0}>
                  <tr><td colspan="6" class="text-center py-8 text-surface-400">Belum ada order.</td></tr>
                </Show>
                <For each={recentOrders()}>
                  {(order) => (
                    <tr>
                      <td>
                        <a href={`/admin/orders/${order.id}`} class="font-mono text-xs text-brand-600 dark:text-brand-400 hover:underline" style="text-decoration:none;">{order.orderCode}</a>
                      </td>
                      <td>
                        <div>
                          <p class="font-medium text-surface-900 dark:text-surface-100">{order.customerName}</p>
                          <p class="text-xs text-surface-400">{order.customerEmail}</p>
                        </div>
                      </td>
                      <td class="text-surface-700 dark:text-surface-300">{order.productName}</td>
                      <td class="font-semibold text-surface-900 dark:text-surface-100">{formatCurrency(order.amount)}</td>
                      <td>
                        <span class={getOrderStatusColor(order.status)}>
                          {getOrderStatusLabel(order.status)}
                        </span>
                      </td>
                      <td class="text-xs text-surface-400">{formatDateShort(order.createdAt)}</td>
                    </tr>
                  )}
                </For>
              </tbody>
            </table>
          </div>
        </Show>
      </div>
    </div>
  );
}
