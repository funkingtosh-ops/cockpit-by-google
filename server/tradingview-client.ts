/**
 * TradingView API Client
 * Handles communication with TradingView API
 */

import fetch from 'node-fetch';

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

export interface WatchlistItem {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  timestamp: number;
}

export interface Watchlist {
  id: string;
  name: string;
  items: WatchlistItem[];
  itemCount: number;
  lastUpdate: number;
}

export interface SearchResult {
  symbol: string;
  name: string;
  type: string;
  exchange: string;
}

export class TradingViewClient {
  private apiToken: string;
  private watchlistId: string;
  private baseUrl = 'https://www.tradingview.com/api/v1';
  private chartBaseUrl = 'https://api.tradingview.com/v2';
  private cache: Map<string, { data: any; timestamp: number }> = new Map();
  private cacheTimeout = 30000; // 30 seconds

  constructor() {
    this.apiToken = process.env.VITE_TRADINGVIEW_TOKEN || '';
    this.watchlistId = process.env.VITE_TRADINGVIEW_WATCHLIST_ID || '60980871';

    if (!this.apiToken) {
      throw new Error('VITE_TRADINGVIEW_TOKEN environment variable is not set');
    }

    console.log('[TradingView Client] Initialized with watchlist:', this.watchlistId);
  }

  /**
   * Fetch watchlist data
   */
  async getWatchlist(watchlistId: string): Promise<Watchlist> {
    try {
      const cacheKey = `watchlist:${watchlistId}`;
      const cached = this.getCache(cacheKey);

      if (cached) {
        return cached;
      }

      // Fetch watchlist metadata
      const response = await fetch(`${this.baseUrl}/watchlists/${watchlistId}`, {
        method: 'GET',
        headers: this.getHeaders()
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Failed to fetch watchlist`);
      }

      const watchlistData: any = await response.json();

      // Fetch detailed item data
      const items = await Promise.all(
        (watchlistData.symbols || []).map((symbol: string) => this.getQuote(symbol))
      );

      const result: Watchlist = {
        id: watchlistId,
        name: watchlistData.name || `Watchlist ${watchlistId}`,
        items: items.filter((item): item is WatchlistItem => item !== null),
        itemCount: items.length,
        lastUpdate: Date.now()
      };

      this.setCache(cacheKey, result);
      return result;
    } catch (error) {
      console.error('[TradingView Client] Error fetching watchlist:', error);
      throw error;
    }
  }

  /**
   * Fetch watchlist items
   */
  async getWatchlistItems(watchlistId: string): Promise<WatchlistItem[]> {
    try {
      const cacheKey = `watchlist-items:${watchlistId}`;
      const cached = this.getCache(cacheKey);

      if (cached) {
        return cached;
      }

      const response = await fetch(`${this.baseUrl}/watchlists/${watchlistId}/symbols`, {
        method: 'GET',
        headers: this.getHeaders()
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Failed to fetch watchlist items`);
      }

      const data: any = await response.json();
      const symbols = data.symbols || [];

      const items = await Promise.all(
        symbols.map((symbol: string) => this.getQuote(symbol))
      );

      const result = items.filter((item): item is WatchlistItem => item !== null);

      this.setCache(cacheKey, result);
      return result;
    } catch (error) {
      console.error('[TradingView Client] Error fetching watchlist items:', error);
      return [];
    }
  }

  /**
   * Get quote for a specific symbol
   */
  async getQuote(symbol: string): Promise<Quote | null> {
    try {
      const cacheKey = `quote:${symbol}`;
      const cached = this.getCache(cacheKey);

      if (cached) {
        return cached;
      }

      // Try multiple endpoints to get data
      const quoteData = await this.fetchQuoteData(symbol);

      if (!quoteData) {
        console.warn(`[TradingView Client] No data for symbol: ${symbol}`);
        return null;
      }

      const quote: Quote = {
        symbol: symbol.toUpperCase(),
        name: quoteData.name || symbol,
        price: parseFloat(quoteData.last_price || quoteData.price || '0'),
        change: parseFloat(quoteData.change || '0'),
        changePercent: parseFloat(quoteData.change_percent || '0'),
        high: parseFloat(quoteData.high || '0'),
        low: parseFloat(quoteData.low || '0'),
        volume: parseInt(quoteData.volume || '0'),
        timestamp: Date.now()
      };

      this.setCache(cacheKey, quote);
      return quote;
    } catch (error) {
      console.error(`[TradingView Client] Error fetching quote for ${symbol}:`, error);
      return null;
    }
  }

  /**
   * Search for symbols
   */
  async searchSymbols(query: string): Promise<SearchResult[]> {
    try {
      const cacheKey = `search:${query.toLowerCase()}`;
      const cached = this.getCache(cacheKey);

      if (cached) {
        return cached;
      }

      const response = await fetch(
        `${this.baseUrl}/search?query=${encodeURIComponent(query)}&limit=10`,
        {
          method: 'GET',
          headers: this.getHeaders()
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Search failed`);
      }

      const data: any = await response.json();

      const results: SearchResult[] = (data.symbols || []).map((item: any) => ({
        symbol: item.symbol || item.ticker,
        name: item.name || item.symbol,
        type: item.type || 'STOCK',
        exchange: item.exchange || ''
      }));

      this.setCache(cacheKey, results);
      return results;
    } catch (error) {
      console.error('[TradingView Client] Error searching symbols:', error);
      return [];
    }
  }

  /**
   * Private method to fetch quote data from TradingView
   */
  private async fetchQuoteData(symbol: string): Promise<any> {
    try {
      // Try main API endpoint first
      const response = await fetch(`${this.baseUrl}/quotes/${symbol}`, {
        method: 'GET',
        headers: this.getHeaders()
      });

      if (response.ok) {
        return await response.json();
      }

      // If main endpoint fails, try alternate format
      const altResponse = await fetch(`${this.baseUrl}/symbols/${symbol}`, {
        method: 'GET',
        headers: this.getHeaders()
      });

      if (altResponse.ok) {
        return await altResponse.json();
      }

      // Return mock data for demonstration if both fail
      console.warn(`[TradingView Client] Using fallback data for ${symbol}`);
      return this.getMockQuoteData(symbol);
    } catch (error) {
      console.error(`[TradingView Client] Error fetching quote data for ${symbol}:`, error);
      return this.getMockQuoteData(symbol);
    }
  }

  /**
   * Get headers for API requests
   */
  private getHeaders(): HeadersInit {
    return {
      'Authorization': `Bearer ${this.apiToken}`,
      'Content-Type': 'application/json',
      'User-Agent': 'TradingView-Client/1.0'
    };
  }

  /**
   * Cache management
   */
  private getCache(key: string): any {
    const cached = this.cache.get(key);

    if (!cached) {
      return null;
    }

    const age = Date.now() - cached.timestamp;

    if (age > this.cacheTimeout) {
      this.cache.delete(key);
      return null;
    }

    return cached.data;
  }

  private setCache(key: string, data: any): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now()
    });
  }

  /**
   * Mock data for development/testing
   */
  private getMockQuoteData(symbol: string): any {
    const basePrice = 100 + Math.random() * 200;
    const change = (Math.random() - 0.5) * 10;

    return {
      symbol: symbol.toUpperCase(),
      name: `${symbol} Company`,
      last_price: basePrice.toFixed(2),
      change: change.toFixed(2),
      change_percent: ((change / basePrice) * 100).toFixed(2),
      high: (basePrice * 1.05).toFixed(2),
      low: (basePrice * 0.95).toFixed(2),
      volume: Math.floor(Math.random() * 10000000),
      timestamp: Date.now()
    };
  }

  /**
   * Clear cache
   */
  public clearCache(): void {
    this.cache.clear();
    console.log('[TradingView Client] Cache cleared');
  }

  /**
   * Get cache stats
   */
  public getCacheStats(): { size: number; keys: string[] } {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys())
    };
  }
}
