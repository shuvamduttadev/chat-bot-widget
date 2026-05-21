import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Versatile data-fetching hook for all API calls.
 * @param {(...args: unknown[]) => Promise<T>} requestFn
 * @param {{ immediate?: boolean, deps?: unknown[], initialData?: T, onSuccess?: (data: T) => void, onError?: (err: Error) => void }} [options]
 */
export function useApi(requestFn, options = {}) {
  const {
    immediate = false,
    deps = [],
    initialData = null,
    onSuccess,
    onError,
  } = options;

  const [data, setData] = useState(initialData);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const abortRef = useRef(null);

  const execute = useCallback(
    async (...args) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setIsLoading(true);
      setError(null);
      setIsSuccess(false);

      try {
        const result = await requestFn({ signal: controller.signal, args });
        setData(result);
        setIsSuccess(true);
        onSuccess?.(result);
        return result;
      } catch (err) {
        if (err?.name === 'AbortError') return null;
        const message = err?.message || 'Request failed';
        setError(message);
        onError?.(err);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [requestFn]
  );

  const reset = useCallback(() => {
    setData(initialData);
    setError(null);
    setIsLoading(false);
    setIsSuccess(false);
  }, [initialData]);

  useEffect(() => {
    if (!immediate) return undefined;
    execute();
    return () => abortRef.current?.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return {
    data,
    error,
    isLoading,
    isSuccess,
    execute,
    reset,
    setData,
  };
}
