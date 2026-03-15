import { createSignal, Show } from 'solid-js';
import { Mail, Lock, Eye, EyeOff, Loader, AlertCircle, Zap } from 'lucide-solid';
import { authService } from '../services';

export default function AdminLogin() {
  const [email, setEmail] = createSignal('');
  const [password, setPassword] = createSignal('');
  const [showPwd, setShowPwd] = createSignal(false);
  const [loading, setLoading] = createSignal(false);
  const [error, setError] = createSignal('');

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    if (!email() || !password()) { setError('Isi email dan password.'); return; }
    setError('');
    setLoading(true);
    try {
      await authService.login({
        email: email().trim(),
        password: password(),
      });

      window.location.replace('/admin');
    } catch (err: any) {
      authService.logout();
      setError(err.message || 'Login gagal.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div class="min-h-screen flex items-center justify-center px-4" style="background: var(--bg);">
      {/* Background decorations */}
      <div class="fixed inset-0 pointer-events-none overflow-hidden">
        <div class="absolute -top-40 -right-40 w-96 h-96 rounded-full opacity-10" style="background: radial-gradient(circle, #0ea5e9, transparent);" />
        <div class="absolute -bottom-40 -left-40 w-96 h-96 rounded-full opacity-10" style="background: radial-gradient(circle, #d946ef, transparent);" />
      </div>

      <div class="relative w-full max-w-md">
        <div class="text-center mb-8" style="animation: fadeUp 0.5s ease-out;">
          <div class="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-500 to-accent-500 mb-4 shadow-lg shadow-brand-500/30">
            <Zap size={24} color="white" />
          </div>
          <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-100">Admin Dashboard</h1>
          <p class="text-sm text-surface-500 dark:text-surface-400 mt-1">Masuk untuk mengelola sistem</p>
        </div>

        <div class="card p-8" style="animation: fadeUp 0.5s ease-out 0.1s both;">
          <form onSubmit={handleSubmit} class="space-y-5">
            <div>
              <label class="block text-sm font-semibold text-surface-700 dark:text-surface-300 mb-1.5">Email</label>
              <div class="relative">
                <Mail size={16} class="absolute left-3.5 top-3 text-surface-400" />
                <input
                  type="email"
                  value={email()}
                  onInput={e => setEmail((e.target as HTMLInputElement).value)}
                  class="input-base pl-10"
                  placeholder="admin@example.com"
                  autocomplete="email"
                />
              </div>
            </div>

            <div>
              <label class="block text-sm font-semibold text-surface-700 dark:text-surface-300 mb-1.5">Password</label>
              <div class="relative">
                <Lock size={16} class="absolute left-3.5 top-3 text-surface-400" />
                <input
                  type={showPwd() ? 'text' : 'password'}
                  value={password()}
                  onInput={e => setPassword((e.target as HTMLInputElement).value)}
                  class="input-base pl-10 pr-10"
                  placeholder="••••••••"
                  autocomplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(v => !v)}
                  class="absolute right-3 top-2.5 p-0.5 text-surface-400 hover:text-surface-600 dark:hover:text-surface-300 transition-colors"
                >
                  <Show when={showPwd()} fallback={<Eye size={16} />}>
                    <EyeOff size={16} />
                  </Show>
                </button>
              </div>
            </div>

            <Show when={error()}>
              <div class="flex items-center gap-2.5 p-3.5 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm" style="animation: fadeIn 0.2s ease-out;">
                <AlertCircle size={16} class="flex-shrink-0" />
                {error()}
              </div>
            </Show>

            <button
              type="submit"
              disabled={loading()}
              class="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-white font-semibold text-sm transition-all duration-200"
              style={`background: linear-gradient(135deg, #0ea5e9, #0284c7); box-shadow: 0 4px 16px rgba(14,165,233,0.3); ${loading() ? 'opacity:0.7;' : ''}`}
              onMouseEnter={e => !loading() && ((e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)')}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'}
            >
              <Show when={loading()} fallback="Masuk ke Dashboard">
                <Loader size={16} class="animate-spin" /> Memverifikasi...
              </Show>
            </button>
          </form>

          <div class="mt-5 p-3 rounded-xl bg-surface-50 dark:bg-surface-800 border border-surface-200 dark:border-surface-700">
            <p class="text-xs text-surface-500 text-center">Gunakan kredensial admin yang valid dari backend.</p>
          </div>
        </div>

        <p class="text-center text-xs text-surface-400 mt-6">
          <a href="/" class="hover:text-brand-500 transition-colors">Kembali ke Landing Page</a>
        </p>
      </div>
    </div>
  );
}
