import { createSignal, Show, onMount } from 'solid-js';
import {
  LayoutDashboard, Package, Users, ShoppingCart, CreditCard,
  Mail, LogOut, Menu, X, Zap, ChevronRight, Moon, Sun, User
} from 'lucide-solid';
import { authService } from '../services';

const navItems = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/products', label: 'Produk', icon: Package },
  { href: '/admin/accounts', label: 'Akun Premium', icon: Users },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { href: '/admin/payments', label: 'Pembayaran', icon: CreditCard },
  { href: '/admin/email-logs', label: 'Log Email', icon: Mail },
];

export default function AdminSidebar() {
  const [collapsed, setCollapsed] = createSignal(false);
  const [mobileOpen, setMobileOpen] = createSignal(false);
  const [isDark, setIsDark] = createSignal(false);
  const [activePath, setActivePath] = createSignal('');
  const [user, setUser] = createSignal<any>(null);

  onMount(() => {
    setActivePath(window.location.pathname);
    setUser(authService.getUser());
    const saved = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    setIsDark(saved ? saved === 'dark' : prefersDark);
  });

  const toggleTheme = () => {
    const next = !isDark();
    setIsDark(next);
    localStorage.setItem('theme', next ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', next);
  };

  const handleLogout = () => {
    authService.logout();
    window.location.href = '/admin/login';
  };

  const isActive = (href: string) => {
    const p = activePath();
    if (href === '/admin') return p === '/admin' || p === '/admin/';
    return p.startsWith(href);
  };

  const SidebarContent = () => (
    <div class="flex flex-col h-full">
      {/* Logo */}
      <div class="px-4 py-5 flex items-center justify-between border-b border-surface-200 dark:border-surface-700">
        <a href="/admin" class="flex items-center gap-2.5" style="text-decoration:none;">
          <div class="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center flex-shrink-0">
            <Zap size={16} color="white" />
          </div>
          <Show when={!collapsed()}>
            <span class="font-bold text-sm text-surface-900 dark:text-surface-100">
              Premium<span class="text-brand-500">Store</span>
            </span>
          </Show>
        </a>
        <button
          onClick={() => setCollapsed(v => !v)}
          class="hidden lg:flex p-1.5 rounded-lg text-surface-400 hover:text-surface-600 dark:hover:text-surface-300 hover:bg-surface-100 dark:hover:bg-surface-800 transition-all duration-200"
        >
          <ChevronRight size={16} style={`transform: rotate(${collapsed() ? '0deg' : '180deg'}); transition: transform 0.3s;`} />
        </button>
      </div>

      {/* Nav */}
      <nav class="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map(item => {
          const active = isActive(item.href);
          return (
            <a
              href={item.href}
              class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200"
              style={`text-decoration:none; ${active
                ? 'background: linear-gradient(135deg, rgba(14,165,233,0.1), rgba(217,70,239,0.05)); color: #0ea5e9; border: 1px solid rgba(14,165,233,0.2);'
                : 'color: var(--fg-muted); border: 1px solid transparent;'
              }`}
              onMouseEnter={e => !active && ((e.currentTarget as HTMLElement).style.background = 'var(--border)')}
              onMouseLeave={e => !active && ((e.currentTarget as HTMLElement).style.background = 'transparent')}
              title={collapsed() ? item.label : ''}
            >
              <item.icon size={18} class="flex-shrink-0" />
              <Show when={!collapsed()}>
                <span>{item.label}</span>
              </Show>
              <Show when={active && !collapsed()}>
                <div class="ml-auto w-1.5 h-1.5 rounded-full bg-brand-500" />
              </Show>
            </a>
          );
        })}
      </nav>

      {/* Footer */}
      <div class="px-3 pb-4 space-y-2 border-t border-surface-200 dark:border-surface-700 pt-4">
        <button
          onClick={toggleTheme}
          class="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-surface-500 dark:text-surface-400 hover:text-surface-900 dark:hover:text-surface-100 hover:bg-surface-100 dark:hover:bg-surface-800 transition-all duration-200"
        >
          <Show when={isDark()} fallback={<Moon size={18} class="flex-shrink-0" />}>
            <Sun size={18} class="flex-shrink-0" />
          </Show>
          <Show when={!collapsed()}>
            <span>{isDark() ? 'Light Mode' : 'Dark Mode'}</span>
          </Show>
        </button>

        <Show when={!collapsed()}>
          <div class="px-3 py-3 rounded-xl bg-surface-50 dark:bg-surface-800 border border-surface-200 dark:border-surface-700">
            <div class="flex items-center gap-2.5">
              <div class="w-8 h-8 rounded-full bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center flex-shrink-0">
                <User size={14} color="white" />
              </div>
              <div class="flex-1 min-w-0">
                <p class="text-xs font-semibold text-surface-900 dark:text-surface-100 truncate">{user()?.username || 'Admin'}</p>
                <p class="text-xs text-surface-400 truncate">{user()?.email || ''}</p>
              </div>
            </div>
          </div>
        </Show>

        <button
          onClick={handleLogout}
          class="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all duration-200"
        >
          <LogOut size={18} class="flex-shrink-0" />
          <Show when={!collapsed()}><span>Logout</span></Show>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        class="hidden lg:flex flex-col fixed left-0 top-0 h-screen border-r transition-all duration-300 z-30"
        style={`width: ${collapsed() ? '72px' : '240px'}; background: var(--bg-elevated); border-color: var(--border);`}
      >
        <SidebarContent />
      </aside>

      {/* Mobile top bar */}
      <div class="lg:hidden fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-4 py-3 border-b" style="background: var(--bg-elevated); border-color: var(--border);">
        <a href="/admin" class="flex items-center gap-2" style="text-decoration:none;">
          <div class="w-7 h-7 rounded-lg bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center">
            <Zap size={14} color="white" />
          </div>
          <span class="font-bold text-sm text-surface-900 dark:text-surface-100">PremiumStore</span>
        </a>
        <button onClick={() => setMobileOpen(v => !v)} class="p-2 rounded-lg text-surface-600 dark:text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors">
          <Show when={mobileOpen()} fallback={<Menu size={20} />}>
            <X size={20} />
          </Show>
        </button>
      </div>

      {/* Mobile overlay */}
      <Show when={mobileOpen()}>
        <div class="lg:hidden fixed inset-0 z-40" style="animation: fadeIn 0.2s ease-out;">
          <div class="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside class="absolute left-0 top-0 h-full w-72 border-r shadow-2xl" style="background: var(--bg-elevated); border-color: var(--border); animation: slideInLeft 0.25s ease-out;">
            <SidebarContent />
          </aside>
        </div>
      </Show>
    </>
  );
}
