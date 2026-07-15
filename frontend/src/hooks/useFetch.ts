/**
 * useFetch Hook with Memory/Cache capabilities
 * Optimized for omnimemory-ai to prevent redundant network/LLM requests.
 */

import { useState, useEffect, useCallback, useRef } from 'react';

// Global memory cache store
interface CacheEntry<T> {
  data: T;
  timestamp: number;
}
const memoryCache = new Map<string, CacheEntry<any>>();

interface FetchState<T> {
  data: T | null;
  isLoading: boolean;
  error: Error | null;
}

interface UseFetchOptions<T> {
  immediate?: boolean;
  onSuccess?: (data: T) => void;
  onError?: (error: Error) => void;
  /** Unique key to store and retrieve data from the omni-memory cache */
  cacheKey?: string;
  /** Time-to-live for cache in milliseconds. Defaults to 5 minutes (300,000ms) */
  ttl?: number;
  /** Force network request and bypass cache */
  skipCache?: boolean;
}

/**
 * Generic hook for fetching data with built-in memory/caching and status management.
 * @param fetchFn - Async function that returns data
 * @param options - Optional configuration including cache rules
 */
export const useFetch = <T>(
  fetchFn: () => Promise<T>,
  options: UseFetchOptions<T> = {}
) => {
  const { 
    immediate = true, 
    onSuccess, 
    onError, 
    cacheKey, 
    ttl = 300000, 
    skipCache = false 
  } = options;

  // Use refs for functions to prevent unnecessary rerenders and infinite loops
  const fetchFnRef = useRef(fetchFn);
  const onSuccessRef = useRef(onSuccess);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    fetchFnRef.current = fetchFn;
    onSuccessRef.current = onSuccess;
    onErrorRef.current = onError;
  }, [fetchFn, onSuccess, onError]);

  // Initial state check: can we instantly serve from memory?
  const getCachedData = useCallback((): T | null => {
    if (!cacheKey || skipCache) return null;
    const cached = memoryCache.get(cacheKey);
    if (cached) {
      const isExpired = Date.now() - cached.timestamp > ttl;
      if (!isExpired) {
        return cached.data as T;
      }
      // Clean up expired cache
      memoryCache.delete(cacheKey);
    }
    return null;
  }, [cacheKey, ttl, skipCache]);

  const [state, setState] = useState<FetchState<T>>(() => {
    const cached = getCachedData();
    return {
      data: cached,
      isLoading: immediate && !cached, // Don't show loading state if we have cached data
      error: null,
    };
  });

  const execute = useCallback(async () => {
    // 1. Check memory cache first
    const cachedData = getCachedData();
    if (cachedData) {
      setState({ data: cachedData, isLoading: false, error: null });
      onSuccessRef.current?.(cachedData);
      return cachedData;
    }

    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      const data = await fetchFnRef.current();
      
      // 2. Commit to omni-memory if key is provided
      if (cacheKey) {
        memoryCache.set(cacheKey, {
          data,
          timestamp: Date.now(),
        });
      }

      setState({ data, isLoading: false, error: null });
      onSuccessRef.current?.(data);
      return data;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('An error occurred');
      setState((prev) => ({ ...prev, isLoading: false, error }));
      onErrorRef.current?.(error);
      throw error;
    }
  }, [cacheKey, getCachedData]);

  const refetch = useCallback(() => {
    return execute();
  }, [execute]);

  const reset = useCallback(() => {
    setState({ data: null, isLoading: false, error: null });
  }, []);

  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, [immediate, execute]);

  return {
    ...state,
    execute,
    refetch,
    reset,
  };
};

export default useFetch;