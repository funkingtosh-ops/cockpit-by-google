/**
 * TradingView Integration Service
 * Handles real-time data fetching from TradingView watchlists
 */

export interface WatchlistItem {
  ticker: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  timestamp: number;
}

export interface WatchlistData {
  watchlistId: string;
  items: WatchlistItem[];
  lastUpdate: number;
  status: 'connected' | 'disconnected' | 'error';
  error?: string;
}

class TradingViewService {
  private watchlistId: string;
  private apiToken: string;
  private baseUrl = 'https://www.tradingview.com/api/v1';
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 3000;

  constructor() {
    this.apiToken = import.meta.env.VITE_TRADINGVIEW_TOKEN || '';
    this.watchlistId = import.meta.env.VITE_TRADINGVIEW_WATCHLIST_ID || '60980871';

    if (!this.apiToken) {
      console.warn(
        '[v0] TradingView token not configured. Set VITE_TRADINGVIEW_TOKEN in .env.local'
      );
    }
  }

  /**
   * Fetch watchlist data with items and their current prices
   */
  async fetchWatchlistData(): Promise<WatchlistData> {
    try {
      if (!this.apiToken) {
        return {
          watchlistId: this.watchlistId,
          items: [],
          lastUpdate: Date.now(),
          status: 'error',
          error: 'TradingView API token not configured'
        };
      }

      // Fetch watchlist details
      const response = await fetch(
        `${this.baseUrl}/watchlists/${this.watchlistId}`,
        {
          headers: {
            Authorization: `Bearer ${this.apiToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
      }

      const data = await response.json();

      // Transform API response to WatchlistItem format
      const items: WatchlistItem[] = data.items?.map((item: any) => ({
        ticker: item.ticker || item.symbol,
        name: item.name || item.ticker,
        price: item.last_price || 0,
        change: item.change || 0,
        changePercent: item.change_percent || 0,
        timestamp: Date.now()
      })) || [];

      this.reconnectAttempts = 0; // Reset on success

      return {
        watchlistId: this.watchlistId,
        items,
        lastUpdate: Date.now(),
        status: 'connected'
      };
    } catch (error) {
      console.error('[v0] TradingView fetch error:', error);

      return {
        watchlistId: this.watchlistId,
        items: [],
        lastUpdate: Date.now(),
        status: 'error',
        error: error instanceof Error ? error.message : 'Failed to fetch watchlist data'
      };
    }
  }

  /**
   * Subscribe to real-time watchlist updates
   * Returns cleanup function to unsubscribe
   */
  subscribeToUpdates(
    callback: (data: WatchlistData) => void,
    intervalMs: number = 5000
  ): () => void {
    // Initial fetch
    this.fetchWatchlistData().then(callback);

    // Set up polling interval
    const interval = setInterval(async () => {
      const data = await this.fetchWatchlistData();
      callback(data);
    }, intervalMs);

    // Return cleanup function
    return () => {
      clearInterval(interval);
    };
  }

  /**
   * Search for symbols to add to watchlist
   */
  async searchSymbols(query: string): Promise<Array<{ symbol: string; name: string }>> {
    try {
      const response = await fetch(`${this.baseUrl}/search?q=${encodeURIComponent(query)}`, {
        headers: {
          Authorization: `Bearer ${this.apiToken}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`Search failed: ${response.status}`);
      }

      const data = await response.json();
      return data.results?.slice(0, 10) || [];
    } catch (error) {
      console.error('[v0] Symbol search error:', error);
      return [];
    }
  }

  /**
   * Get specific symbol price quote
   */
  async getQuote(symbol: string): Promise<WatchlistItem | null> {
    try {
      const response = await fetch(`${this.baseUrl}/quotes/${symbol}`, {
        headers: {
          Authorization: `Bearer ${this.apiToken}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`Quote fetch failed: ${response.status}`);
      }

      const data = await response.json();

      return {
        ticker: symbol,
        name: data.name || symbol,
        price: data.last_price || 0,
        change: data.change || 0,
        changePercent: data.change_percent || 0,
        timestamp: Date.now()
      };
    } catch (error) {
      console.error(`[v0] Quote fetch error for ${symbol}:`, error);
      return null;
    }
  }
}

// Export singleton instance
export const tradingViewService = new TradingViewService();
