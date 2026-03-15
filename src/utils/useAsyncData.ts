import { createSignal, onMount } from 'solid-js';

/** Simple in-memory cache for client-side data reuse */
const cache = new Map<string, { data: any; timestamp: number }>();
const DEFAULT_TTL = 60_000; // 1 minute

function getCached<T>(key: string, ttl: number): T | null {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.timestamp > ttl) {
    cache.delete(key);
    return null;
  }
  return entry.data as T;
}

function setCache(key: string, data: any) {
  cache.set(key, { data, timestamp: Date.now() });
}

/** Invalidate specific cache key or all keys matching prefix */
export function invalidateCache(keyOrPrefix?: string) {
  if (!keyOrPrefix) {
    cache.clear();
    return;
  }
  for (const key of cache.keys()) {
    if (key === keyOrPrefix || key.startsWith(keyOrPrefix)) {
      cache.delete(key);
    }
  }
}

interface UseAsyncDataOptions<T> {
  /** Cache key — if provided, results are cached client-side */
  cacheKey?: string;
  /** Cache TTL in ms (default: 60s) */
  cacheTTL?: number;
  /** Initial data to use (skip fetch if provided) */
  initialData?: T;
  /** Fetch immediately on mount (default: true) */
  immediate?: boolean;
}

/**
 * Lightweight reactive data fetcher with optional caching.
 *
 * Returns [data, loading, error, refetch] — use in SolidJS components.
 *
 * ```tsx
 * const [products, loading, error, refetch] = useAsyncData(
 *   () => publicApi.getProducts(),
 *   { cacheKey: 'products' }
 * );
 * ```
 */
export function useAsyncData<T>(
  fetcher: () => Promise<T>,
  options: UseAsyncDataOptions<T> = {}
): [() => T | null, () => boolean, () => string | null, () => Promise<void>] {
  const { cacheKey, cacheTTL = DEFAULT_TTL, initialData, immediate = true } = options;

  const [data, setData] = createSignal<T | null>(initialData ?? null);
  const [loading, setLoading] = createSignal(!initialData);
  const [error, setError] = createSignal<string | null>(null);

  const fetchData = async () => {
    // Check cache first
    if (cacheKey) {
      const cached = getCached<T>(cacheKey, cacheTTL);
      if (cached) {
        setData(() => cached);
        setLoading(false);
        return;
      }
    }

    setLoading(true);
    setError(null);
    try {
      const result = await fetcher();
      setData(() => result);
      if (cacheKey) setCache(cacheKey, result);
    } catch (err: any) {
      setError(err?.message || 'Terjadi kesalahan');
    } finally {
      setLoading(false);
    }
  };

  if (immediate) {
    onMount(fetchData);
  }

  const refetch = async () => {
    if (cacheKey) cache.delete(cacheKey);
    await fetchData();
  };

  return [data as () => T | null, loading, error, refetch];
}
