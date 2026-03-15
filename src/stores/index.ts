import { createStore } from 'solid-js/store';
import { createSignal } from 'solid-js';

// Theme store
const [theme, setTheme] = createSignal<'light' | 'dark'>(
  typeof localStorage !== 'undefined'
    ? (localStorage.getItem('theme') as 'light' | 'dark') ||
      (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    : 'light'
);

export function toggleTheme() {
  const next = theme() === 'dark' ? 'light' : 'dark';
  setTheme(next);
  if (typeof localStorage !== 'undefined') localStorage.setItem('theme', next);
  document.documentElement.classList.toggle('dark', next === 'dark');
}

export { theme };

// Toast store
export interface Toast {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message?: string;
}

const [toasts, setToasts] = createStore<Toast[]>([]);

export { toasts };

export function addToast(toast: Omit<Toast, 'id'>) {
  const id = String(Date.now());
  setToasts(t => [...t, { ...toast, id }]);
  setTimeout(() => removeToast(id), 4000);
}

export function removeToast(id: string) {
  setToasts(t => t.filter(x => x.id !== id));
}

// Auth store
const [authState, setAuthState] = createStore({
  isAuthenticated: typeof localStorage !== 'undefined' ? !!localStorage.getItem('admin_token') : false,
  user: typeof localStorage !== 'undefined'
    ? JSON.parse(localStorage.getItem('admin_user') || 'null')
    : null,
});

export { authState };

export function setAuth(user: any, token: string) {
  localStorage.setItem('admin_token', token);
  localStorage.setItem('admin_user', JSON.stringify(user));
  setAuthState({ isAuthenticated: true, user });
}

export function clearAuth() {
  localStorage.removeItem('admin_token');
  localStorage.removeItem('admin_user');
  setAuthState({ isAuthenticated: false, user: null });
}

// Cart / Checkout store
const [checkoutState, setCheckoutState] = createStore({
  selectedProduct: null as any,
  form: { name: '', email: '', phone: '', productId: '' },
  loading: false,
  error: null as string | null,
  response: null as any,
});

export { checkoutState };
export function setCheckoutProduct(product: any) {
  setCheckoutState('selectedProduct', product);
  setCheckoutState('form', 'productId', product?.id || '');
}
export function setCheckoutForm(field: string, value: string) {
  setCheckoutState('form', field as any, value);
}
export function setCheckoutLoading(v: boolean) { setCheckoutState('loading', v); }
export function setCheckoutError(e: string | null) { setCheckoutState('error', e); }
export function setCheckoutResponse(r: any) { setCheckoutState('response', r); }
