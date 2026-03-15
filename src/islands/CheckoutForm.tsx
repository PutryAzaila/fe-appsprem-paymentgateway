import { createSignal, createResource, Show, For, onMount } from 'solid-js';
import { ShoppingBag, User, Mail, Phone, ChevronDown, CheckCircle, AlertCircle, Loader, ArrowRight } from 'lucide-solid';
import { productsService, ordersService, paymentsService } from '../services';
import { formatCurrency } from '../utils/index';
import { Skeleton } from '../components/shared/Skeleton';

export default function CheckoutForm() {
  const [products] = createResource(productsService.listPublic);
  const [selectedProduct, setSelectedProduct] = createSignal<any>(null);
  const [productOpen, setProductOpen] = createSignal(false);
  const [form, setForm] = createSignal({ name: '', email: '', phone: '' });
  const [loading, setLoading] = createSignal(false);
  const [error, setError] = createSignal('');
  const [success, setSuccess] = createSignal<any>(null);

  const availableProducts = () => ((products() as any[]) || []).filter((p) => p.stock > 0);

  onMount(() => {
    const params = new URLSearchParams(window.location.search);
    const pid = params.get('product');
    if (pid) {
      productsService.getPublicById(pid).then((p) => {
        if (p) setSelectedProduct(p);
      });
    }
  });

  const updateForm = (field: string) => (e: Event) =>
    setForm(f => ({ ...f, [field]: (e.target as HTMLInputElement).value }));

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    if (!selectedProduct()) { setError('Pilih produk terlebih dahulu.'); return; }
    const f = form();
    if (!f.name || !f.email || !f.phone) { setError('Semua field wajib diisi.'); return; }
    if (!/\S+@\S+\.\S+/.test(f.email)) { setError('Format email tidak valid.'); return; }
    setError('');
    setLoading(true);
    try {
      const order = await ordersService.createPublic({
        ...f,
        productId: selectedProduct().id,
      });

      const payment = await paymentsService.createPublic({
        orderCode: order.orderCode,
      });

      const result = {
        orderCode: order.orderCode,
        orderId: order.orderCode,
        snapToken: payment.snapToken,
        paymentUrl: payment.redirectUrl,
      };

      setSuccess(result);
      if (result.paymentUrl) window.location.href = result.paymentUrl;
    } catch (err: any) {
      setError(err.message || 'Terjadi kesalahan, coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div class="max-w-2xl mx-auto px-4 py-16">
      <div class="text-center mb-10">
        <div class="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-500 to-accent-500 mb-4 shadow-lg shadow-brand-500/30">
          <ShoppingBag size={24} color="white" />
        </div>
        <h1 class="text-3xl font-bold text-surface-900 dark:text-surface-100 mb-2">Checkout</h1>
        <p class="text-surface-500 dark:text-surface-400">Isi data di bawah untuk melanjutkan pembelian.</p>
      </div>

      <Show when={success()}>
        <div class="card p-8 text-center" style="animation: scaleIn 0.3s ease-out;">
          <div class="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={32} class="text-emerald-500" />
          </div>
          <h2 class="text-xl font-bold text-surface-900 dark:text-surface-100 mb-2">Order Berhasil Dibuat!</h2>
          <p class="text-surface-500 dark:text-surface-400 mb-2">Kode order kamu:</p>
          <div class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-surface-100 dark:bg-surface-800 mb-6">
            <code class="font-bold text-brand-600 dark:text-brand-400 text-lg">{success()?.orderCode}</code>
          </div>
          <p class="text-sm text-surface-400 mb-6">Simpan kode order ini untuk memeriksa status pembayaranmu.</p>
          <div class="flex gap-3 justify-center">
            <a href={`/order-status?code=${success()?.orderCode}`} class="btn-primary">
              Cek Status Order <ArrowRight size={15} />
            </a>
            <button onClick={() => { setSuccess(null); setForm({ name: '', email: '', phone: '' }); setSelectedProduct(null); }} class="btn-secondary">
              Order Lagi
            </button>
          </div>
        </div>
      </Show>

      <Show when={!success()}>
        <div class="card p-8">
          <form onSubmit={handleSubmit} class="space-y-5">
            {/* Product selector */}
            <div>
              <label class="block text-sm font-semibold text-surface-700 dark:text-surface-300 mb-2">
                Pilih Produk *
              </label>
              <div class="relative">
                <button
                  type="button"
                  onClick={() => setProductOpen(v => !v)}
                  class="input-base flex items-center justify-between text-left"
                >
                  <span class={selectedProduct() ? 'text-surface-900 dark:text-surface-100' : 'text-surface-400 dark:text-surface-500'}>
                    {selectedProduct()
                      ? `${selectedProduct().name} - ${formatCurrency(selectedProduct().price)}`
                      : 'Pilih paket premium...'
                    }
                  </span>
                  <ChevronDown size={18} class="text-surface-400" style={`transform: rotate(${productOpen() ? '180deg' : '0deg'}); transition: transform 0.2s;`} />
                </button>
                <Show when={productOpen()}>
                  <div
                    class="absolute top-full left-0 right-0 mt-2 rounded-xl border shadow-xl z-50 overflow-hidden"
                    style="background: var(--bg-elevated); border-color: var(--border); animation: fadeDown 0.2s ease-out;"
                  >
                    <Show when={products.loading}>
                      <div class="p-4 space-y-2.5">
                        <Skeleton height="16px" width="85%" />
                        <Skeleton height="16px" width="75%" />
                        <Skeleton height="16px" width="80%" />
                      </div>
                    </Show>
                    <Show when={!products.loading && !!products.error}>
                      <div class="p-4 text-sm text-red-500 dark:text-red-400">
                        Gagal memuat produk. Silakan refresh halaman.
                      </div>
                    </Show>
                    <Show when={!products.loading && !products.error && availableProducts().length === 0}>
                      <div class="p-4 text-sm text-surface-500 dark:text-surface-400">
                        Belum ada produk aktif yang bisa dibeli.
                      </div>
                    </Show>
                    <Show when={!products.loading && !products.error && availableProducts().length > 0}>
                      <For each={availableProducts()}>
                        {(p) => (
                          <button
                            type="button"
                            onClick={() => { setSelectedProduct(p); setProductOpen(false); }}
                            class="w-full flex items-center justify-between px-4 py-3 text-sm text-left transition-colors duration-150 hover:bg-surface-50 dark:hover:bg-surface-800"
                          >
                            <div>
                              <p class="font-semibold text-surface-900 dark:text-surface-100">{p.name}</p>
                              <p class="text-xs text-surface-400">{p.duration} - Stok: {p.stock}</p>
                            </div>
                            <span class="font-bold text-brand-600 dark:text-brand-400">{formatCurrency(p.price)}</span>
                          </button>
                        )}
                      </For>
                    </Show>
                  </div>
                </Show>
              </div>
            </div>

            {/* Selected product summary */}
            <Show when={selectedProduct()}>
              <div class="rounded-xl p-4 bg-brand-50 dark:bg-brand-900/20 border border-brand-200 dark:border-brand-800/50">
                <div class="flex items-center justify-between">
                  <div>
                    <p class="font-semibold text-surface-900 dark:text-surface-100">{selectedProduct()?.name}</p>
                    <p class="text-sm text-surface-500">{selectedProduct()?.duration}</p>
                  </div>
                  <div class="text-right">
                    <p class="font-bold text-xl text-brand-600 dark:text-brand-400">{formatCurrency(selectedProduct()?.price || 0)}</p>
                    <Show when={selectedProduct()?.originalPrice}>
                      <p class="text-xs text-surface-400 line-through">{formatCurrency(selectedProduct()?.originalPrice || 0)}</p>
                    </Show>
                  </div>
                </div>
              </div>
            </Show>

            <div class="border-t border-surface-100 dark:border-surface-800 pt-4">
              <p class="text-sm font-semibold text-surface-700 dark:text-surface-300 mb-4">Data Pemesan</p>
              <div class="space-y-4">
                <div>
                  <label class="block text-sm font-medium text-surface-600 dark:text-surface-400 mb-1.5">Nama Lengkap *</label>
                  <div class="relative">
                    <User size={16} class="absolute left-3.5 top-3 text-surface-400" />
                    <input
                      type="text"
                      placeholder="Masukkan nama lengkap"
                      value={form().name}
                      onInput={updateForm('name')}
                      class="input-base pl-10"
                    />
                  </div>
                </div>
                <div>
                  <label class="block text-sm font-medium text-surface-600 dark:text-surface-400 mb-1.5">Email *</label>
                  <div class="relative">
                    <Mail size={16} class="absolute left-3.5 top-3 text-surface-400" />
                    <input
                      type="email"
                      placeholder="email@kamu.com"
                      value={form().email}
                      onInput={updateForm('email')}
                      class="input-base pl-10"
                    />
                  </div>
                  <p class="text-xs text-surface-400 mt-1">Akun premium akan dikirim ke email ini.</p>
                </div>
                <div>
                  <label class="block text-sm font-medium text-surface-600 dark:text-surface-400 mb-1.5">Nomor HP *</label>
                  <div class="relative">
                    <Phone size={16} class="absolute left-3.5 top-3 text-surface-400" />
                    <input
                      type="tel"
                      placeholder="08xxxxxxxxxx"
                      value={form().phone}
                      onInput={updateForm('phone')}
                      class="input-base pl-10"
                    />
                  </div>
                </div>
              </div>
            </div>

            <Show when={error()}>
              <div class="flex items-center gap-2.5 p-3.5 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 text-red-600 dark:text-red-400 text-sm">
                <AlertCircle size={16} class="flex-shrink-0" />
                {error()}
              </div>
            </Show>

            <button
              type="submit"
              disabled={loading()}
              class="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-white font-semibold text-sm transition-all duration-200"
              style={`background: linear-gradient(135deg, #0ea5e9, #0284c7); box-shadow: 0 4px 16px rgba(14,165,233,0.3); ${loading() ? 'opacity:0.7; cursor:not-allowed;' : 'cursor:pointer;'}`}
              onMouseEnter={e => !loading() && ((e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)')}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'}
            >
              <Show when={loading()} fallback={<><ShoppingBag size={18} />Lanjutkan ke Pembayaran</>}>
                <Loader size={18} class="animate-spin" />
                Memproses...
              </Show>
            </button>

            <p class="text-xs text-center text-surface-400">
              Dengan melanjutkan, kamu menyetujui syarat & ketentuan layanan kami.
            </p>
          </form>
        </div>
      </Show>
    </div>
  );
}
