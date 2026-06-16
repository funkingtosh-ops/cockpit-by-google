import { useState, useEffect, useCallback } from 'react';
import { tradingViewHttpClient, WatchlistData } from '../api/tradingview-http-client';

export interface UseTradingViewReturn {
  data: WatchlistData | null;
  items: any[];
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  isConnected: boolean;
}

export function useTradingView(intervalMs: number = 5000): UseTradingViewReturn {
  const watchlistId = import.meta.env.VITE_TRADINGVIEW_WATCHLIST_ID || '60980871';
  
  const [data, setData] = useState<WatchlistData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  // Fetch watchlist data
  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const watchlistData = await tradingViewHttpClient.getWatchlist(watchlistId);
      setData(watchlistData);
      setIsConnected(true);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch watchlist';
      setError(errorMessage);
      setIsConnected(false);
      console.error('[useTradingView] Error:', errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [watchlistId]);

  // Set up polling interval
  useEffect(() => {
    // Initial fetch
    fetchData();

    // Set up polling
    const interval = setInterval(fetchData, intervalMs);

    // Cleanup
    return () => clearInterval(interval);
  }, [intervalMs, fetchData]);

  // Refresh function for manual updates
  const refresh = useCallback(async () => {
    await fetchData();
  }, [fetchData]);

  return {
    data,
    items: data?.items || [],
    isLoading,
    error,
    refresh,
    isConnected
  };
}
