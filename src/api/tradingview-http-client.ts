/**
 * TradingView HTTP Client for Frontend
 * Communicates with backend API server
 */

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: number;
}

export interface Quote {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  high: number;
  low: number;
  volume: number;
  timestamp: number;
}

export interface WatchlistData {
  id: string;
  name: string;
  items: Quote[];
  itemCount: number;
  lastUpdate: number;
}

export interface SearchResult {
  symbol: string;
  name: string;
  type: string;
  exchange: string;
}

class TradingViewHttpClient {
  private baseUrl: string;
  private timeout: number = 10000;

  constructor(baseUrl: string = 'http://localhost:4000') {
    this.baseUrl = baseUrl;
  }

  /**
   * Get watchlist data
   */
  async getWatchlist(watchlistId: string): Promise<WatchlistData> {
    try {
      const response = await this.fetch<WatchlistData>(
        `/api/watchlist/${watchlistId}`
      );

      if (!response.data) {
        throw new Error('No data returned from server');
      }

      return response.data;
    } catch (error) {
      console.error('[TradingView HTTP] Error fetching watchlist:', error);
      throw error;
    }
  }

  /**
   * Get watchlist items
   */
  async getWatchlistItems(watchlistId: string): Promise<Quote[]> {
    try {
      const response = await this.fetch<{ items: Quote[]; count: number }>(
        `/api/watchlist/${watchlistId}/items`
      );

      return response.data?.items || [];
    } catch (error) {
      console.error('[TradingView HTTP] Error fetching watchlist items:', error);
      return [];
    }
  }

  /**
   * Get quote for a symbol
   */
  async getQuote(symbol: string): Promise<Quote | null> {
    try {
      const response = await this.fetch<Quote>(`/api/quote/${symbol.toUpperCase()}`);
      return response.data || null;
    } catch (error) {
      console.error(`[TradingView HTTP] Error fetching quote for ${symbol}:`, error);
      return null;
    }
  }

  /**
   * Get multiple quotes
   */
  async getQuotes(symbols: string[]): Promise<Quote[]> {
    try {
      const response = await this.fetch<{ quotes: Quote[]; count: number }>(
        '/api/quotes',
        {
          method: 'POST',
          body: JSON.stringify({ symbols })
        }
      );

      return response.data?.quotes || [];
    } catch (error) {
      console.error('[TradingView HTTP] Error fetching quotes:', error);
      return [];
    }
  }

  /**
   * Search for symbols
   */
  async searchSymbols(query: string): Promise<SearchResult[]> {
    try {
      if (!query || query.length === 0) {
        return [];
      }

      const response = await this.fetch<{
        results: SearchResult[];
        count: number;
      }>(`/api/search?q=${encodeURIComponent(query)}`);

      return response.data?.results || [];
    } catch (error) {
      console.error('[TradingView HTTP] Error searching symbols:', error);
      return [];
    }
  }

  /**
   * Subscribe to watchlist updates
   */
  async subscribe(watchlistId: string, interval: number = 5000): Promise<void> {
    try {
      await this.fetch('/api/subscribe/' + watchlistId, {
        method: 'POST',
        body: JSON.stringify({ interval })
      });

      console.log(
        `[TradingView HTTP] Subscribed to watchlist ${watchlistId} with interval ${interval}ms`
      );
    } catch (error) {
      console.error('[TradingView HTTP] Error subscribing to watchlist:', error);
      throw error;
    }
  }

  /**
   * Unsubscribe from watchlist updates
   */
  async unsubscribe(watchlistId: string): Promise<void> {
    try {
      await this.fetch(`/api/subscribe/${watchlistId}`, {
        method: 'DELETE'
      });

      console.log(`[TradingView HTTP] Unsubscribed from watchlist ${watchlistId}`);
    } catch (error) {
      console.error('[TradingView HTTP] Error unsubscribing from watchlist:', error);
      throw error;
    }
  }

  /**
   * Get active subscriptions
   */
  async getSubscriptions(): Promise<string[]> {
    try {
      const response = await this.fetch<{
        activeSubscriptions: string[];
        count: number;
      }>('/api/subscriptions');

      return response.data?.activeSubscriptions || [];
    } catch (error) {
      console.error('[TradingView HTTP] Error getting subscriptions:', error);
      return [];
    }
  }

  /**
   * Health check
   */
  async healthCheck(): Promise<boolean> {
    try {
      const response = await this.fetch<{ status: string }>('/health');
      return response.success;
    } catch (error) {
      console.error('[TradingView HTTP] Health check failed:', error);
      return false;
    }
  }

  /**
   * Internal fetch method with timeout and error handling
   */
  private async fetch<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers
        },
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP ${response.status}`);
      }

      const data = await response.json();
      return data as ApiResponse<T>;
    } catch (error) {
      clearTimeout(timeoutId);

      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error(`Request timeout after ${this.timeout}ms`);
      }

      throw error;
    }
  }

  /**
   * Set base URL
   */
  setBaseUrl(baseUrl: string): void {
    this.baseUrl = baseUrl;
    console.log(`[TradingView HTTP] Base URL changed to: ${baseUrl}`);
  }

  /**
   * Get base URL
   */
  getBaseUrl(): string {
    return this.baseUrl;
  }

  /**
   * Set timeout
   */
  setTimeout(timeout: number): void {
    this.timeout = timeout;
  }
}

// Export singleton instance
export const tradingViewHttpClient = new TradingViewHttpClient();
