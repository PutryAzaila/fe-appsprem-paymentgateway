import { createSignal, onMount, For, Show } from 'solid-js';
import { Plus, RefreshCw, X, Package, Save } from 'lucide-solid';
import { productsService } from '../services';
import { formatCurrency } from '../utils/index';
import { AdminProductCardSkeleton } from '../components/shared/Skeleton';
import { ErrorState, EmptyState } from '../components/shared/States';

const emptyForm = {
  name: '',
  description: '',
  price: '',
  durationDays: '30',
  features: '',
  stock: '',
};

export default function AdminProducts() {
  const [products, setProducts] = createSignal<any[]>([]);
  const [loading, setLoading] = createSignal(true);
  const [error, setError] = createSignal<string | null>(null);
  const [showForm, setShowForm] = createSignal(false);
  const [form, setForm] = createSignal({ ...emptyForm });
  const [saving, setSaving] = createSignal(false);
  const [formError, setFormError] = createSignal<string | null>(null);

  const fetchProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await productsService.listPublic();
      setProducts(data as any[]);
    } catch (err: any) {
      setError(err?.message || 'Gagal memuat produk');
    } finally {
      setLoading(false);
    }
  };

  onMount(fetchProducts);

  const openAdd = () => {
    setForm({ ...emptyForm });
    setFormError(null);
    setShowForm(true);
  };

  const handleSave = async (e: Event) => {
    e.preventDefault();
    const f = form();

    if (!f.name || !f.description || !f.price || !f.stock) {
      setFormError('Nama, deskripsi, harga, dan stok wajib diisi.');
      return;
    }

    setSaving(true);
    setFormError(null);

    try {
      const created = await productsService.createAdmin({
        name: f.name,
        description: f.description,
        price: Number(f.price),
        durationDays: Number(f.durationDays),
        features: f.features
          .split('\n')
          .map((feature) => feature.trim())
          .filter(Boolean),
        availableStock: Number(f.stock),
        isActive: true,
      });

      setProducts((prev) => [created, ...prev]);
      setShowForm(false);
      setForm({ ...emptyForm });
    } catch (err: any) {
      setFormError(err?.message || 'Gagal menyimpan produk.');
    } finally {
      setSaving(false);
    }
  };

  const upd = (field: keyof typeof emptyForm) => (e: Event) => {
    setForm((current) => ({
      ...current,
      [field]: (e.target as HTMLInputElement).value,
    }));
  };

  return (
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-100">Produk</h1>
          <p class="text-sm text-surface-500 dark:text-surface-400 mt-0.5">
            {products().length} produk aktif tersedia di endpoint public
          </p>
        </div>
        <div class="flex gap-2">
          <button onClick={fetchProducts} class="btn-secondary"><RefreshCw size={15} /></button>
          <button onClick={openAdd} class="btn-primary"><Plus size={15} />Tambah Produk</button>
        </div>
      </div>

      <Show when={showForm()}>
        <div class="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4" style="animation: fadeIn 0.2s ease-out;">
          <div class="absolute inset-0 bg-black/50" onClick={() => setShowForm(false)} />
          <div class="relative w-full max-w-2xl card p-8 max-h-[80vh] overflow-y-auto" style="animation: scaleIn 0.25s ease-out;">
            <div class="flex items-center justify-between mb-6">
              <h3 class="text-lg font-bold text-surface-900 dark:text-surface-100">Tambah Produk Baru</h3>
              <button onClick={() => setShowForm(false)} class="p-1.5 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800 text-surface-400 transition-colors">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} class="space-y-4">
              <div class="grid grid-cols-2 gap-4">
                <div class="col-span-2">
                  <label class="block text-sm font-medium text-surface-600 dark:text-surface-400 mb-1.5">Nama Produk *</label>
                  <input type="text" class="input-base" value={form().name} onInput={upd('name')} placeholder="Contoh: Netflix Premium" required />
                </div>
                <div class="col-span-2">
                  <label class="block text-sm font-medium text-surface-600 dark:text-surface-400 mb-1.5">Deskripsi *</label>
                  <textarea
                    class="input-base"
                    rows="3"
                    value={form().description}
                    onInput={(e) => setForm((current) => ({ ...current, description: (e.target as HTMLTextAreaElement).value }))}
                    placeholder="Deskripsi singkat produk"
                    required
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-surface-600 dark:text-surface-400 mb-1.5">Harga (IDR) *</label>
                  <input type="number" class="input-base" value={form().price} onInput={upd('price')} placeholder="45000" required />
                </div>
                <div>
                  <label class="block text-sm font-medium text-surface-600 dark:text-surface-400 mb-1.5">Stok *</label>
                  <input type="number" class="input-base" value={form().stock} onInput={upd('stock')} placeholder="10" required />
                </div>
                <div class="col-span-2">
                  <label class="block text-sm font-medium text-surface-600 dark:text-surface-400 mb-1.5">Durasi</label>
                  <select
                    class="input-base"
                    value={form().durationDays}
                    onChange={(e) => setForm((current) => ({ ...current, durationDays: (e.target as HTMLSelectElement).value }))}
                  >
                    <option value="30">30 Hari</option>
                    <option value="90">90 Hari</option>
                    <option value="180">180 Hari</option>
                    <option value="365">365 Hari</option>
                  </select>
                </div>
                <div class="col-span-2">
                  <label class="block text-sm font-medium text-surface-600 dark:text-surface-400 mb-1.5">Fitur (satu per baris)</label>
                  <textarea
                    class="input-base font-mono text-xs"
                    rows="4"
                    value={form().features}
                    onInput={(e) => setForm((current) => ({ ...current, features: (e.target as HTMLTextAreaElement).value }))}
                    placeholder="4K Ultra HD&#10;4 Perangkat&#10;Download Offline"
                  />
                </div>
              </div>

              <Show when={formError()}>
                <p class="text-sm text-red-500 dark:text-red-400">{formError()}</p>
              </Show>

              <div class="flex gap-3 pt-2">
                <button type="submit" disabled={saving()} class="btn-primary">
                  <Show when={saving()} fallback={<><Save size={15} />Simpan Produk</>}>
                    <RefreshCw size={15} class="animate-spin" />Menyimpan...
                  </Show>
                </button>
                <button type="button" onClick={() => setShowForm(false)} class="btn-secondary">Batal</button>
              </div>
            </form>
          </div>
        </div>
      </Show>

      <Show when={loading()}>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <AdminProductCardSkeleton /><AdminProductCardSkeleton /><AdminProductCardSkeleton />
          <AdminProductCardSkeleton /><AdminProductCardSkeleton /><AdminProductCardSkeleton />
        </div>
      </Show>

      <Show when={!loading() && error()}>
        <ErrorState error={error() || undefined} onRetry={fetchProducts} />
      </Show>

      <Show when={!loading() && !error()}>
        <Show when={products().length === 0}>
          <EmptyState
            icon={<Package size={28} class="text-surface-400" />}
            title="Belum ada produk"
            description="Tambahkan produk pertama untuk memulai."
          />
        </Show>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 content-fade-in">
          <For each={products()}>
            {(p, i) => (
              <div class="card p-5 transition-all duration-200 hover:shadow-lg" style={`animation: fadeUp 0.4s ease-out ${i() * 60}ms both;`}>
                <div class="flex items-start justify-between mb-3">
                  <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500/10 to-accent-500/10 border border-brand-200/50 dark:border-brand-700/30 flex items-center justify-center">
                    <span class="text-sm font-bold text-brand-500">{p.name.charAt(0)}</span>
                  </div>
                  <span class={p.stock > 5 ? 'badge-green' : p.stock > 0 ? 'badge-yellow' : 'badge-red'}>
                    Stok: {p.stock}
                  </span>
                </div>
                <h3 class="font-bold text-surface-900 dark:text-surface-100 mb-0.5">{p.name}</h3>
                <p class="text-xs text-surface-400 mb-3 line-clamp-2">{p.description}</p>
                <div class="flex items-center justify-between">
                  <div>
                    <span class="font-bold text-surface-900 dark:text-surface-100">{formatCurrency(p.price)}</span>
                    <span class="text-xs text-surface-400 ml-1">/{p.duration}</span>
                  </div>
                </div>
              </div>
            )}
          </For>
        </div>
      </Show>
    </div>
  );
}
