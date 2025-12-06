/**
 * useFetch Hook
 * Generic data fetching hook with loading, error, and refetch capabilities
 */

import { useState, useEffect, useCallback } from 'react';

interface FetchState<T> {
  data: T | null;
  isLoading: boolean;
  error: Error | null;
}

interface UseFetchOptions {
  immediate?: boolean;
  onSuccess?: <T>(data: T) => void;
  onError?: (error: Error) => void;
}

/**
 * Generic hook for fetching data with status management
 * @param fetchFn - Async function that returns data
 * @param options - Optional configuration
 */
export const useFetch = <T>(
  fetchFn: () => Promise<T>,
  options: UseFetchOptions = {}
) => {
  const { immediate = true, onSuccess, onError } = options;

  const [state, setState] = useState<FetchState<T>>({
    data: null,
    isLoading: immediate,
    error: null,
  });

  const execute = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      const data = await fetchFn();
      setState({ data, isLoading: false, error: null });
      onSuccess?.(data);
      return data;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('An error occurred');
      setState((prev) => ({ ...prev, isLoading: false, error }));
      onError?.(error);
      throw error;
    }
  }, [fetchFn, onSuccess, onError]);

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
