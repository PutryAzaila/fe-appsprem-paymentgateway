import type { JSX } from 'solid-js';
import { Show } from 'solid-js';
import { AlertCircle, Inbox, RefreshCw, WifiOff } from 'lucide-solid';

// ============ Loading State ============

interface LoadingOverlayProps {
  message?: string;
}

/** Full area - inline loading spinner (non-blocking) */
export function LoadingSpinner(props: LoadingOverlayProps) {
  return (
    <div class="flex flex-col items-center justify-center py-12 text-surface-400">
      <RefreshCw size={24} class="animate-spin mb-3" />
      <p class="text-sm">{props.message || 'Memuat data...'}</p>
    </div>
  );
}

// ============ Empty State ============

interface EmptyStateProps {
  icon?: JSX.Element;
  title?: string;
  description?: string;
  action?: JSX.Element;
}

export function EmptyState(props: EmptyStateProps) {
  return (
    <div class="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div class="w-16 h-16 rounded-2xl bg-surface-100 dark:bg-surface-800 flex items-center justify-center mb-4">
        {props.icon || <Inbox size={28} class="text-surface-400" />}
      </div>
      <h3 class="text-base font-semibold text-surface-700 dark:text-surface-300 mb-1">
        {props.title || 'Tidak ada data'}
      </h3>
      <p class="text-sm text-surface-400 max-w-sm mb-4">
        {props.description || 'Belum ada data yang tersedia saat ini.'}
      </p>
      {props.action}
    </div>
  );
}

// ============ Error State ============

interface ErrorStateProps {
  error?: string;
  onRetry?: () => void;
  compact?: boolean;
}

export function ErrorState(props: ErrorStateProps) {
  return (
    <div class={`flex flex-col items-center justify-center text-center ${props.compact ? 'py-6 px-3' : 'py-12 px-4'}`}>
      <div class={`rounded-2xl bg-red-50 dark:bg-red-900/20 flex items-center justify-center mb-3 ${props.compact ? 'w-12 h-12' : 'w-16 h-16'}`}>
        <WifiOff size={props.compact ? 20 : 28} class="text-red-400" />
      </div>
      <h3 class={`font-semibold text-surface-700 dark:text-surface-300 mb-1 ${props.compact ? 'text-sm' : 'text-base'}`}>
        Gagal Memuat Data
      </h3>
      <p class={`text-surface-400 max-w-sm mb-4 ${props.compact ? 'text-xs' : 'text-sm'}`}>
        {props.error || 'Terjadi kesalahan saat mengambil data. Silakan coba lagi.'}
      </p>
      <Show when={props.onRetry}>
        <button
          onClick={props.onRetry}
          class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-surface-100 dark:bg-surface-800 hover:bg-surface-200 dark:hover:bg-surface-700 text-surface-700 dark:text-surface-300 text-sm font-medium transition-colors"
        >
          <RefreshCw size={14} />
          Coba Lagi
        </button>
      </Show>
    </div>
  );
}

/** Inline error banner (for inline use within forms/cards) */
export function ErrorBanner(props: { message: string; class?: string }) {
  return (
    <div class={`flex items-center gap-2.5 p-3.5 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 text-red-600 dark:text-red-400 text-sm ${props.class || ''}`}>
      <AlertCircle size={16} class="flex-shrink-0" />
      {props.message}
    </div>
  );
}

// ============ Transition Wrapper (Loading → Content) ============

interface FadeInProps {
  children: JSX.Element;
  class?: string;
}

/** Wraps content in a smooth fade-in when it appears */
export function FadeIn(props: FadeInProps) {
  return (
    <div class={`animate-fade-in ${props.class || ''}`}>
      {props.children}
    </div>
  );
}
