import { createSignal, onMount, Show } from 'solid-js';
import { Menu, X, ShoppingBag, Moon, Sun, Zap } from 'lucide-solid';

export default function Navbar() {
  const [scrolled, setScrolled] = createSignal(false);
  const [mobileOpen, setMobileOpen] = createSignal(false);
  const [isDark, setIsDark] = createSignal(false);

  onMount(() => {
    const saved = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    setIsDark(saved ? saved === 'dark' : prefersDark);

    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  });

  const toggleTheme = () => {
    const next = !isDark();
    setIsDark(next);
    localStorage.setItem('theme', next ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', next);
  };

  const links = [
    { href: '/#products', label: 'Produk' },
    { href: '/#how-it-works', label: 'Cara Beli' },
    { href: '/#testimonials', label: 'Testimoni' },
    { href: '/#faq', label: 'FAQ' },
  ];

  return (
    <header
      class="fixed top-0 left-0 right-0 z-50 flex justify-center pt-4 px-4"
      style="transition: padding 0.3s ease;"
    >
      <nav
        class="w-full max-w-5xl"
        style={`
          border-radius: 9999px;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          ${scrolled()
            ? 'background: var(--bg-elevated); backdrop-filter: blur(12px); border: 1px solid var(--border); box-shadow: 0 8px 32px rgba(0,0,0,0.12);'
            : 'background: transparent; border: 1px solid transparent;'
          }
        `}
      >
        <div class="flex items-center justify-between px-4 py-3">
          {/* Logo */}
          <a href="/" class="flex items-center gap-2 group" style="text-decoration:none;">
            <div class="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center shadow-lg shadow-brand-500/30" style="transition: transform 0.2s;">
              <Zap size={16} color="white" />
            </div>
            <span class="font-bold text-base text-surface-900 dark:text-surface-100">
              Premium<span class="text-brand-500">Store</span>
            </span>
          </a>

          {/* Desktop links */}
          <div class="hidden md:flex items-center gap-1">
            {links.map(link => (
              <a
                href={link.href}
                class="px-4 py-2 rounded-full text-sm font-medium transition-all duration-200"
                style="text-decoration:none; color: var(--fg-muted);"
                onMouseEnter={e => {
                  (e.currentTarget as HTMLElement).style.color = 'var(--fg)';
                  (e.currentTarget as HTMLElement).style.background = 'var(--border)';
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLElement).style.color = 'var(--fg-muted)';
                  (e.currentTarget as HTMLElement).style.background = 'transparent';
                }}
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Right actions */}
          <div class="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              class="p-2 rounded-full transition-all duration-200 text-surface-500 dark:text-surface-400 hover:text-surface-900 dark:hover:text-surface-100"
              style="background: transparent;"
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--border)'}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
              aria-label="Toggle theme"
            >
              <Show when={isDark()} fallback={<Moon size={18} />}>
                <Sun size={18} />
              </Show>
            </button>

            <a
              href="/checkout"
              class="hidden md:flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-white transition-all duration-200"
              style="text-decoration:none; background: linear-gradient(135deg, #0ea5e9, #0284c7); box-shadow: 0 4px 16px rgba(14,165,233,0.35);"
              onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)';
                (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 24px rgba(14,165,233,0.45)';
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.transform = 'translateY(0)';
                (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 16px rgba(14,165,233,0.35)';
              }}
            >
              <ShoppingBag size={15} />
              Beli Sekarang
            </a>

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileOpen(v => !v)}
              class="md:hidden p-2 rounded-full transition-all duration-200 text-surface-600 dark:text-surface-400"
              style="background: transparent;"
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--border)'}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
              aria-label="Toggle menu"
            >
              <Show when={mobileOpen()} fallback={<Menu size={20} />}>
                <X size={20} />
              </Show>
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        <Show when={mobileOpen()}>
          <div
            class="md:hidden px-4 pb-4"
            style="animation: fadeDown 0.25s ease-out;"
          >
            <div class="flex flex-col gap-1 pt-2 border-t border-surface-200 dark:border-surface-700">
              {links.map(link => (
                <a
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  class="px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-surface-100 hover:bg-surface-100 dark:hover:bg-surface-800"
                  style="text-decoration:none;"
                >
                  {link.label}
                </a>
              ))}
              <a
                href="/checkout"
                class="mt-2 flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white"
                style="text-decoration:none; background: linear-gradient(135deg, #0ea5e9, #0284c7);"
              >
                <ShoppingBag size={16} />
                Beli Sekarang
              </a>
            </div>
          </div>
        </Show>
      </nav>
    </header>
  );
}
