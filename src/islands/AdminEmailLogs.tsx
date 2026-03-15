import { createSignal, onMount, For, Show } from 'solid-js';
import { Mail, RefreshCw, CheckCircle2, XCircle, Clock, AlertCircle } from 'lucide-solid';
import { adminApi } from '../services/api';
import { formatDate, getEmailStatusColor } from '../utils/index';
import { EmailSummaryCardSkeleton, TableSkeleton } from '../components/shared/Skeleton';
import { ErrorState, EmptyState } from '../components/shared/States';

export default function AdminEmailLogs() {
  const [logs, setLogs] = createSignal<any[]>([]);
  const [loading, setLoading] = createSignal(true);
  const [error, setError] = createSignal<string | null>(null);

  const fetchLogs = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await adminApi.getEmailLogs();
      const data = Array.isArray(result) ? result : result.data || [];
      setLogs(data);
    } catch (err: any) {
      setError(err?.message || 'Gagal memuat log email');
    } finally {
      setLoading(false);
    }
  };

  onMount(fetchLogs);

  const statusIcon = (status: string) => {
    if (status === 'sent') return <CheckCircle2 size={16} class="text-emerald-500" />;
    if (status === 'failed') return <XCircle size={16} class="text-red-500" />;
    return <Clock size={16} class="text-amber-500" />;
  };

  return (
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-100">Log Email</h1>
          <p class="text-sm text-surface-500 dark:text-surface-400 mt-0.5">{logs().length} entri log ditemukan</p>
        </div>
        <button onClick={fetchLogs} class="btn-secondary gap-2">
          <RefreshCw size={15} />Refresh
        </button>
      </div>

      {/* Summary cards */}
      <Show when={loading()}>
        <div class="grid grid-cols-3 gap-4">
          <EmailSummaryCardSkeleton /><EmailSummaryCardSkeleton /><EmailSummaryCardSkeleton />
        </div>
      </Show>
      <Show when={!loading() && !error()}>
        <div class="grid grid-cols-3 gap-4 content-fade-in">
          {[
            { label: 'Terkirim', count: logs().filter(l => l.status === 'sent').length, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
            { label: 'Gagal', count: logs().filter(l => l.status === 'failed').length, color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-900/20' },
            { label: 'Pending', count: logs().filter(l => l.status === 'pending').length, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-900/20' },
          ].map((s, i) => (
            <div class="card p-4" style={`animation: fadeUp 0.4s ease-out ${i * 60}ms both;`}>
              <div class={`w-8 h-8 rounded-lg ${s.bg} flex items-center justify-center mb-2`}>
                <Mail size={16} class={s.color} />
              </div>
              <p class="text-2xl font-bold text-surface-900 dark:text-surface-100">{s.count}</p>
              <p class="text-xs text-surface-500">{s.label}</p>
            </div>
          ))}
        </div>
      </Show>

      <div class="card overflow-hidden">
        <Show when={loading()}>
          <TableSkeleton rows={4} cols={6} />
        </Show>
        <Show when={!loading() && error()}>
          <ErrorState error={error() || undefined} onRetry={fetchLogs} />
        </Show>
        <Show when={!loading() && !error()}>
          <div class="overflow-x-auto content-fade-in">
            <table class="table-base">
              <thead>
                <tr>
                  <th>Status</th>
                  <th>Order</th>
                  <th>Penerima</th>
                  <th>Subject</th>
                  <th>Waktu Kirim</th>
                  <th>Keterangan</th>
                </tr>
              </thead>
              <tbody>
                <Show when={logs().length === 0}>
                  <tr><td colspan="6">
                    <EmptyState
                      icon={<Mail size={28} class="text-surface-400" />}
                      title="Belum ada log email"
                      description="Log email akan tampil setelah ada order yang diproses."
                    />
                  </td></tr>
                </Show>
                <For each={logs()}>
                  {(log) => (
                    <tr>
                      <td>
                        <div class="flex items-center gap-2">
                          {statusIcon(log.status)}
                          <span class={getEmailStatusColor(log.status)}>
                            {log.status === 'sent' ? 'Terkirim' : log.status === 'failed' ? 'Gagal' : 'Pending'}
                          </span>
                        </div>
                      </td>
                      <td>
                        <a href={`/admin/orders/${log.orderId}`} class="font-mono text-xs text-brand-600 dark:text-brand-400 hover:underline" style="text-decoration:none;">
                          #{log.orderId}
                        </a>
                      </td>
                      <td class="text-sm">{log.recipientEmail}</td>
                      <td class="text-sm text-surface-600 dark:text-surface-400 max-w-xs truncate">{log.subject}</td>
                      <td class="text-xs text-surface-400">{log.sentAt ? formatDate(log.sentAt) : '-'}</td>
                      <td>
                        <Show when={log.errorMessage}>
                          <div class="flex items-center gap-1.5 text-xs text-red-500">
                            <AlertCircle size={13} />
                            {log.errorMessage}
                          </div>
                        </Show>
                        <Show when={!log.errorMessage}>
                          <span class="text-xs text-surface-400">-</span>
                        </Show>
                      </td>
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
