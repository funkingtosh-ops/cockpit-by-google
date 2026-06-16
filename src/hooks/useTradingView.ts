import { useState, useEffect, useCallback } from 'react';
import { tradingViewService, WatchlistData } from '../services/tradingview';

export function useTradingView(intervalMs: number = 5000) {
  const [data, setData] = useState<WatchlistData>({
    watchlistId: import.meta.env.VITE_TRADINGVIEW_WATCHLIST_ID || '60980871',
    items: [],
    lastUpdate: Date.now(),
    status: 'disconnected'
  });

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);

    // Subscribe to updates
    const unsubscribe = tradingViewService.subscribeToUpdates((newData) => {
      setData(newData);
      setIsLoading(false);
    }, intervalMs);

    // Cleanup subscription on unmount
    return () => {
      unsubscribe();
    };
  }, [intervalMs]);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    const newData = await tradingViewService.fetchWatchlistData();
    setData(newData);
    setIsLoading(false);
  }, []);

  return {
    data,
    isLoading,
    refresh,
    isConnected: data.status === 'connected',
    error: data.error
  };
}
