import { createSignal, For, onMount, onCleanup, Show } from 'solid-js';
import { Star, Quote, ChevronLeft, ChevronRight } from 'lucide-solid';
import { publicApi } from '../services/api';
import { TestimonialCardSkeleton } from '../components/shared/Skeleton';
import { ErrorState } from '../components/shared/States';

export default function Testimonials() {
  const [items, setItems] = createSignal<any[]>([]);
  const [idx, setIdx] = createSignal(0);
  const [loading, setLoading] = createSignal(true);
  const [error, setError] = createSignal<string | null>(null);

  onMount(async () => {
    try {
      const data = await publicApi.getTestimonials();
      setItems(data as any[]);

      if (data.length > 1) {
        const interval = setInterval(() => {
          setIdx(i => (i + 1) % data.length);
        }, 5000);
        onCleanup(() => clearInterval(interval));
      }
    } catch (err: any) {
      setError(err?.message || 'Gagal memuat testimonial');
    } finally {
      setLoading(false);
    }
  });

  const prev = () => setIdx(i => (i - 1 + items().length) % items().length);
  const next = () => setIdx(i => (i + 1) % items().length);

  const initials = (name: string) => name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  const colors = ['bg-brand-500', 'bg-purple-500', 'bg-emerald-500', 'bg-amber-500', 'bg-rose-500', 'bg-indigo-500'];

  return (
    <section id="testimonials" class="py-24 px-4 overflow-hidden">
      <div class="max-w-6xl mx-auto">
        <div class="text-center mb-14 section-reveal">
          <span class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 text-sm font-semibold mb-4">
            <Star size={14} />
            Testimoni
          </span>
          <h2 class="text-3xl md:text-4xl font-bold text-surface-900 dark:text-surface-100 mb-4">
            Kata Mereka Tentang Kami
          </h2>
          <p class="text-surface-500 dark:text-surface-400 max-w-xl mx-auto">
            Ribuan pelanggan puas mempercayakan kebutuhan akun premium mereka kepada kami.
          </p>
        </div>

        <Show when={loading()}>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <TestimonialCardSkeleton /><TestimonialCardSkeleton /><TestimonialCardSkeleton />
          </div>
        </Show>

        <Show when={!loading() && error()}>
          <ErrorState error={error() || undefined} compact />
        </Show>

        <Show when={!loading() && !error() && items().length > 0}>
          {/* Desktop grid */}
          <div class="hidden md:grid grid-cols-3 gap-6 mb-8 content-fade-in">
            <For each={items().slice(0, 6)}>
              {(item, i) => (
                <div
                  class="section-reveal rounded-2xl border p-6 transition-all duration-300"
                  style={`
                    animation-delay: ${i() * 80}ms;
                    background: var(--bg-elevated);
                    border-color: var(--border);
                  `}
                  onMouseEnter={e => {
                    const el = e.currentTarget as HTMLElement;
                    el.style.transform = 'translateY(-4px)';
                    el.style.boxShadow = '0 20px 40px rgba(0,0,0,0.08)';
                  }}
                  onMouseLeave={e => {
                    const el = e.currentTarget as HTMLElement;
                    el.style.transform = 'translateY(0)';
                    el.style.boxShadow = 'none';
                  }}
                >
                  <div class="flex items-start justify-between mb-3">
                    <div class="flex gap-1">
                      <For each={[1,2,3,4,5]}>
                        {(s) => (
                          <Star
                            size={14}
                            fill={s <= item.rating ? '#f59e0b' : 'transparent'}
                            color={s <= item.rating ? '#f59e0b' : '#d4d4d8'}
                          />
                        )}
                      </For>
                    </div>
                    <Quote size={16} class="text-surface-300 dark:text-surface-600" />
                  </div>
                  <p class="text-sm text-surface-600 dark:text-surface-400 leading-relaxed mb-4">"{item.comment}"</p>
                  <div class="flex items-center gap-3">
                    <div class={`w-9 h-9 rounded-full ${colors[i() % colors.length]} flex items-center justify-center text-white text-xs font-bold`}>
                      {initials(item.name)}
                    </div>
                    <div>
                      <p class="text-sm font-semibold text-surface-900 dark:text-surface-100">{item.name}</p>
                      <p class="text-xs text-surface-400">{item.productName}</p>
                    </div>
                  </div>
                </div>
              )}
            </For>
          </div>

          {/* Mobile carousel */}
          <div class="md:hidden">
            <div class="rounded-2xl border p-6" style="background: var(--bg-elevated); border-color: var(--border);">
              <div class="flex gap-1 mb-3">
                <For each={[1,2,3,4,5]}>
                  {(s) => (
                    <Star size={14} fill={s <= items()[idx()].rating ? '#f59e0b' : 'transparent'} color={s <= items()[idx()].rating ? '#f59e0b' : '#d4d4d8'} />
                  )}
                </For>
              </div>
              <p class="text-sm text-surface-600 dark:text-surface-400 leading-relaxed mb-4">"{items()[idx()].comment}"</p>
              <div class="flex items-center gap-3">
                <div class={`w-9 h-9 rounded-full ${colors[idx() % colors.length]} flex items-center justify-center text-white text-xs font-bold`}>
                  {initials(items()[idx()].name)}
                </div>
                <div>
                  <p class="text-sm font-semibold text-surface-900 dark:text-surface-100">{items()[idx()].name}</p>
                  <p class="text-xs text-surface-400">{items()[idx()].productName}</p>
                </div>
              </div>
            </div>
            <div class="flex items-center justify-center gap-3 mt-4">
              <button onClick={prev} class="p-2 rounded-full border border-surface-200 dark:border-surface-700 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors">
                <ChevronLeft size={18} />
              </button>
              <div class="flex gap-1.5">
                <For each={items()}>
                  {(_, i) => (
                    <button
                      onClick={() => setIdx(i())}
                      class="w-2 h-2 rounded-full transition-all duration-200"
                      style={`background: ${idx() === i() ? '#0ea5e9' : 'var(--border)'};`}
                    />
                  )}
                </For>
              </div>
              <button onClick={next} class="p-2 rounded-full border border-surface-200 dark:border-surface-700 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors">
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </Show>
      </div>
    </section>
  );
}
