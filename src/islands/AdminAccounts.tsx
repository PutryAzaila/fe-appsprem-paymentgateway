import { createSignal, onMount, For, Show, createResource } from 'solid-js';
import { Plus, Trash2, RefreshCw, Search, Check, X, Key, Package } from 'lucide-solid';
import { adminApi } from '../services/api';
import { formatDateShort } from '../utils/index';
import { TableSkeleton } from '../components/shared/Skeleton';
import { ErrorState, EmptyState } from '../components/shared/States';

export default function AdminAccounts() {
  const [accounts, setAccounts] = createSignal<any[]>([]);
  const [products] = createResource(adminApi.getProducts);
  const [loading, setLoading] = createSignal(true);
  const [showForm, setShowForm] = createSignal(false);
  const [form, setForm] = createSignal({ productId: '', credential: '', note: '' });
  const [formLoading, setFormLoading] = createSignal(false);
  const [filter, setFilter] = createSignal('all');
  const [deleteId, setDeleteId] = createSignal<string | null>(null);
  const [fetchError, setFetchError] = createSignal<string | null>(null);

  const fetchAccounts = async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const result = await adminApi.getPremiumAccounts();
      const data = Array.isArray(result) ? result : result.data || [];
      setAccounts(data);
    } catch (err: any) {
      setFetchError(err?.message || 'Gagal memuat data akun');
    } finally {
      setLoading(false);
    }
  };

  onMount(fetchAccounts);

  const filtered = () => {
    if (filter() === 'available') return accounts().filter(a => !a.isUsed);
    if (filter() === 'used') return accounts().filter(a => a.isUsed);
    return accounts();
  };

  const handleAdd = async (e: Event) => {
    e.preventDefault();
    const f = form();
    if (!f.productId || !f.credential) return;
    setFormLoading(true);
    try {
      const newAcc = await adminApi.createAccount(f);
      setAccounts(prev => [newAcc, ...prev]);
      setForm({ productId: '', credential: '', note: '' });
      setShowForm(false);
    } catch {}
    setFormLoading(false);
  };

  const handleDelete = async (id: string) => {
    setDeleteId(id);
    await adminApi.deleteAccount(id);
    setAccounts(prev => prev.filter(a => a.id !== id));
    setDeleteId(null);
  };

  return (
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-100">Akun Premium</h1>
          <p class="text-sm text-surface-500 dark:text-surface-400 mt-0.5">
            {accounts().filter(a => !a.isUsed).length} tersedia / {accounts().length} total
          </p>
        </div>
        <div class="flex gap-2">
          <button onClick={fetchAccounts} class="btn-secondary">
            <RefreshCw size={15} />
          </button>
          <button onClick={() => setShowForm(v => !v)} class="btn-primary">
            <Plus size={15} />Tambah Akun
          </button>
        </div>
      </div>

      {/* Add form */}
      <Show when={showForm()}>
        <div class="card p-6" style="animation: fadeDown 0.25s ease-out;">
          <h3 class="font-semibold text-surface-900 dark:text-surface-100 mb-4">Tambah Akun Premium Baru</h3>
          <form onSubmit={handleAdd} class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label class="block text-sm font-medium text-surface-600 dark:text-surface-400 mb-1.5">Produk *</label>
              <select
                class="input-base"
                value={form().productId}
                onchange={e => setForm(f => ({ ...f, productId: (e.target as HTMLSelectElement).value }))}
              >
                <option value="">Pilih produk...</option>
                <Show when={!products.loading}>
                  <For each={products() as any[]}>
                    {p => <option value={p.id}>{p.name}</option>}
                  </For>
                </Show>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-surface-600 dark:text-surface-400 mb-1.5">Kredensial *</label>
              <div class="relative">
                <Key size={15} class="absolute left-3 top-3 text-surface-400" />
                <input
                  type="text"
                  placeholder="email:password atau token"
                  class="input-base pl-9"
                  value={form().credential}
                  onInput={e => setForm(f => ({ ...f, credential: (e.target as HTMLInputElement).value }))}
                />
              </div>
            </div>
            <div>
              <label class="block text-sm font-medium text-surface-600 dark:text-surface-400 mb-1.5">Catatan</label>
              <input
                type="text"
                placeholder="Opsional..."
                class="input-base"
                value={form().note}
                onInput={e => setForm(f => ({ ...f, note: (e.target as HTMLInputElement).value }))}
              />
            </div>
            <div class="md:col-span-3 flex gap-3">
              <button type="submit" disabled={formLoading()} class="btn-primary">
                <Show when={formLoading()} fallback={<><Plus size={15} />Simpan Akun</>}>
                  <RefreshCw size={15} class="animate-spin" />Menyimpan...
                </Show>
              </button>
              <button type="button" onClick={() => setShowForm(false)} class="btn-secondary">Batal</button>
            </div>
          </form>
        </div>
      </Show>

      {/* Filter tabs */}
      <div class="flex gap-2">
        {[{v: 'all', l: 'Semua'}, {v: 'available', l: 'Tersedia'}, {v: 'used', l: 'Terpakai'}].map(opt => (
          <button
            onClick={() => setFilter(opt.v)}
            class="px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200"
            style={filter() === opt.v
              ? 'background: linear-gradient(135deg, #0ea5e9, #0284c7); color: white;'
              : 'background: var(--border); color: var(--fg-muted);'
            }
          >
            {opt.l}
          </button>
        ))}
      </div>

      {/* Table */}
      <div class="card overflow-hidden">
        <Show when={loading()}>
          <TableSkeleton rows={5} cols={7} />
        </Show>
        <Show when={!loading() && fetchError()}>
          <ErrorState error={fetchError() || undefined} onRetry={fetchAccounts} />
        </Show>
        <Show when={!loading() && !fetchError()}>
          <div class="overflow-x-auto content-fade-in">
            <table class="table-base">
              <thead>
                <tr>
                  <th>Produk</th>
                  <th>Kredensial</th>
                  <th>Catatan</th>
                  <th>Status</th>
                  <th>Digunakan pada</th>
                  <th>Tanggal Tambah</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                <Show when={filtered().length === 0}>
                  <tr><td colspan="7">
                    <EmptyState
                      icon={<Package size={28} class="text-surface-400" />}
                      title="Tidak ada akun ditemukan"
                      description="Tidak ada akun premium yang sesuai filter."
                    />
                  </td></tr>
                </Show>
                <For each={filtered()}>
                  {(acc) => (
                    <tr>
                      <td>
                        <div class="flex items-center gap-2">
                          <div class="w-7 h-7 rounded-lg bg-gradient-to-br from-brand-500/10 to-accent-500/10 border border-brand-200/50 dark:border-brand-700/30 flex items-center justify-center">
                            <span class="text-xs font-bold text-brand-500">{acc.productName?.charAt(0)}</span>
                          </div>
                          <span class="font-medium text-sm">{acc.productName}</span>
                        </div>
                      </td>
                      <td>
                        <code class="text-xs bg-surface-100 dark:bg-surface-800 px-2 py-1 rounded-lg font-mono">
                          {acc.credential.length > 30 ? acc.credential.slice(0, 30) + '...' : acc.credential}
                        </code>
                      </td>
                      <td class="text-xs text-surface-400">{acc.note || '-'}</td>
                      <td>
                        <span class={acc.isUsed ? 'badge-red' : 'badge-green'}>
                          {acc.isUsed ? 'Terpakai' : 'Tersedia'}
                        </span>
                      </td>
                      <td class="text-xs text-surface-400">{acc.usedAt ? formatDateShort(acc.usedAt) : '-'}</td>
                      <td class="text-xs text-surface-400">{formatDateShort(acc.createdAt)}</td>
                      <td>
                        <Show when={!acc.isUsed}>
                          <button
                            onClick={() => handleDelete(acc.id)}
                            disabled={deleteId() === acc.id}
                            class="p-1.5 rounded-lg text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                          >
                            <Show when={deleteId() === acc.id} fallback={<Trash2 size={14} />}>
                              <RefreshCw size={14} class="animate-spin" />
                            </Show>
                          </button>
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
