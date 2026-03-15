import { createSignal, For, Show, onMount } from 'solid-js';
import { Check, Star, Zap, ShoppingCart, Filter } from 'lucide-solid';
import { formatCurrency } from '../utils/index';
import type { Product } from '../types/index';
import { productsService } from '../services';
import { ProductCardSkeleton } from '../components/shared/Skeleton';
import { ErrorState, EmptyState } from '../components/shared/States';

interface Props {
  initialProducts?: Product[];
}

export default function ProductsSection(props: Props) {
  const [products, setProducts] = createSignal<Product[]>(props.initialProducts || []);
  const [loading, setLoading] = createSignal(!props.initialProducts?.length);
  const [error, setError] = createSignal<string | null>(null);
  const [filter, setFilter] = createSignal('all');

  const fetchProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await productsService.listPublic();
      setProducts(data as Product[]);
    } catch (err: any) {
      setError(err?.message || 'Gagal memuat produk');
    } finally {
      setLoading(false);
    }
  };

  onMount(() => {
    if (!props.initialProducts?.length) fetchProducts();
  });

  const categories = ['all', 'streaming', 'music', 'tools', 'ai'];
  const catLabels: Record<string, string> = { all: 'Semua', streaming: 'Streaming', music: 'Musik', tools: 'Tools', ai: 'AI' };

  const filtered = () =>
    filter() === 'all' ? products() : products().filter(p => p.category === filter());

  return (
    <section id="products" class="py-24 px-4">
      <div class="max-w-6xl mx-auto">
        <div class="text-center mb-12 section-reveal">
          <span class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400 text-sm font-semibold mb-4">
            <Zap size={14} />
            Produk Tersedia
          </span>
          <h2 class="text-3xl md:text-4xl font-bold text-surface-900 dark:text-surface-100 mb-4">
            Pilih Paket Premium
            <span class="block text-gradient">yang Kamu Butuhkan</span>
          </h2>
          <p class="text-surface-500 dark:text-surface-400 max-w-xl mx-auto">
            Semua akun premium original dengan harga terjangkau. Pengiriman otomatis setelah pembayaran berhasil.
          </p>
        </div>

        {/* Filter tabs */}
        <div class="flex items-center justify-center gap-2 flex-wrap mb-10 section-reveal">
          <For each={categories}>
            {(cat) => (
              <button
                onClick={() => setFilter(cat)}
                class="px-4 py-2 rounded-full text-sm font-medium transition-all duration-200"
                style={filter() === cat
                  ? 'background: linear-gradient(135deg, #0ea5e9, #0284c7); color: white; box-shadow: 0 4px 12px rgba(14,165,233,0.3);'
                  : 'background: var(--border); color: var(--fg-muted);'
                }
              >
                {catLabels[cat]}
              </button>
            )}
          </For>
        </div>

        {/* Loading skeleton */}
        <Show when={loading()}>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <ProductCardSkeleton /><ProductCardSkeleton /><ProductCardSkeleton />
            <ProductCardSkeleton /><ProductCardSkeleton /><ProductCardSkeleton />
          </div>
        </Show>

        {/* Error state */}
        <Show when={!loading() && error()}>
          <ErrorState error={error() || undefined} onRetry={fetchProducts} />
        </Show>

        {/* Products grid */}
        <Show when={!loading() && !error()}>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 content-fade-in">
            <For each={filtered()}>
              {(product, i) => (
                <div
                  class="section-reveal"
                  style={`animation-delay: ${i() * 80}ms`}
                >
                  <ProductCard product={product} />
                </div>
              )}
            </For>
          </div>
          <Show when={filtered().length === 0}>
            <div class="col-span-full">
              <EmptyState
                icon={<Filter size={28} class="text-surface-400" />}
                title="Tidak ada produk"
                description="Tidak ada produk di kategori ini."
              />
            </div>
          </Show>
        </Show>
      </div>
    </section>
  );
}

function ProductCard(props: { product: Product }) {
  const p = props.product;
  const discount = p.originalPrice
    ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)
    : 0;

  return (
    <div
      class="relative rounded-2xl border p-6 transition-all duration-300 group cursor-pointer"
      style="background: var(--bg-elevated); border-color: var(--border);"
      onMouseEnter={e => {
        const el = e.currentTarget as HTMLElement;
        el.style.transform = 'translateY(-4px)';
        el.style.borderColor = '#0ea5e9';
        el.style.boxShadow = '0 20px 60px rgba(14,165,233,0.12)';
      }}
      onMouseLeave={e => {
        const el = e.currentTarget as HTMLElement;
        el.style.transform = 'translateY(0)';
        el.style.borderColor = 'var(--border)';
        el.style.boxShadow = 'none';
      }}
    >
      {/* Badge */}
      <Show when={p.badge}>
        <span class="absolute top-4 right-4 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold"
          style={p.popular ? 'background: linear-gradient(135deg, #0ea5e9, #d946ef); color: white;' : 'background: var(--border); color: var(--fg-muted);'}>
          <Show when={p.popular}><Star size={10} /></Show>
          {p.badge}
        </span>
      </Show>

      {/* Icon */}
      <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-500/10 to-accent-500/10 border border-brand-200/50 dark:border-brand-700/30 flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110">
        <span class="text-xl font-bold text-brand-500">{p.name.charAt(0)}</span>
      </div>

      <h3 class="font-bold text-surface-900 dark:text-surface-100 mb-1">{p.name}</h3>
      <p class="text-sm text-surface-500 dark:text-surface-400 mb-4 leading-relaxed">{p.description}</p>

      {/* Price */}
      <div class="mb-4">
        <div class="flex items-baseline gap-2">
          <span class="text-2xl font-extrabold text-surface-900 dark:text-surface-100">{formatCurrency(p.price)}</span>
          <Show when={p.originalPrice}>
            <span class="text-sm text-surface-400 line-through">{formatCurrency(p.originalPrice!)}</span>
          </Show>
        </div>
        <div class="flex items-center gap-2 mt-1">
          <span class="text-xs text-surface-400">/{p.duration}</span>
          <Show when={discount > 0}>
            <span class="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
              -{discount}%
            </span>
          </Show>
        </div>
      </div>

      {/* Features */}
      <ul class="space-y-1.5 mb-5">
        <For each={p.features.slice(0, 3)}>
          {(f) => (
            <li class="flex items-center gap-2 text-xs text-surface-600 dark:text-surface-400">
              <Check size={13} class="text-brand-500 flex-shrink-0" />
              {f}
            </li>
          )}
        </For>
      </ul>

      {/* Stock info */}
      <div class="flex items-center gap-1.5 mb-4">
        <div class={`w-2 h-2 rounded-full ${p.stock > 5 ? 'bg-emerald-400' : p.stock > 0 ? 'bg-amber-400' : 'bg-red-400'}`} />
        <span class="text-xs text-surface-400">
          {p.stock > 5 ? `${p.stock} stok tersedia` : p.stock > 0 ? `Stok terbatas: ${p.stock}` : 'Stok habis'}
        </span>
      </div>

      {/* CTA */}
      <a
        href={p.stock > 0 ? `/checkout?product=${p.id}` : '#'}
        class="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-sm font-semibold transition-all duration-200"
        style={p.stock > 0
          ? 'background: linear-gradient(135deg, #0ea5e9, #0284c7); color: white; box-shadow: 0 4px 12px rgba(14,165,233,0.3);'
          : 'background: var(--border); color: var(--fg-muted); cursor: not-allowed;'
        }
        onClick={e => p.stock <= 0 && e.preventDefault()}
      >
        <ShoppingCart size={15} />
        {p.stock > 0 ? 'Beli Sekarang' : 'Stok Habis'}
      </a>
    </div>
  );
}
