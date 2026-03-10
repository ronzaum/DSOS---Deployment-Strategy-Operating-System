import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";

const REFETCH_INTERVAL = 30_000; // 30 seconds

/**
 * Fetches an API endpoint with auth via react-query. Refetches every 30s.
 * Falls back to provided default data when the API is unreachable.
 * Returns a non-null `error` string when the API is reachable but the endpoint
 * returns a non-2xx (e.g. 503 cache-not-loaded) — distinct from a silent null fallback.
 */
export function useApiData<T>(endpoint: string, fallback: T) {
  const { apiFetch } = useAuth();

  const { data, isLoading, error } = useQuery<T | null, Error>({
    queryKey: [endpoint],
    queryFn: () => apiFetch<T>(endpoint),
    placeholderData: fallback,
    staleTime: REFETCH_INTERVAL,
    // Jitter spreads requests across a 30–35s window to avoid thundering herd
    refetchInterval: REFETCH_INTERVAL + Math.random() * 5000,
    retry: false,
  });

  const apiError = error ? 'Data unavailable — restart API server' : null;
  return { data: data ?? fallback, loading: isLoading, error: apiError };
}
