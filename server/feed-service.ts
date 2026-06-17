import { WebSocketFeedClient, FeedMessage, TickData } from './websocket-feed-client';

/**
 * Feed Service
 * Manages WebSocket feed connections and broadcasts real-time data to multiple clients
 */

export interface FeedSnapshot {
  symbols: Record<string, TickData>;
  lastUpdate: number;
  totalTicks: number;
}

export interface FeedStats {
  isConnected: boolean;
  messageCount: number;
  symbolCount: number;
  lastUpdate: number;
  uptime: number;
}

export class FeedService {
  private feedClient: WebSocketFeedClient;
  private snapshot: FeedSnapshot = {
    symbols: {},
    lastUpdate: 0,
    totalTicks: 0
  };
  private subscribers: Set<Function> = new Set();
  private startTime = Date.now();
  private symbolFilters: Set<string> | null = null;

  constructor(feedClient: WebSocketFeedClient) {
    this.feedClient = feedClient;
    this.setupListeners();
  }

  /**
   * Start listening to feed events
   */
  private setupListeners(): void {
    this.feedClient.on('tick', (data: any) => {
      this.handleTick(data);
    });

    this.feedClient.on('snapshot', (data: any) => {
      this.handleSnapshot(data);
    });

    this.feedClient.on('connected', () => {
      console.log('[Feed Service] Feed connected');
      this.broadcastEvent('feed_connected');
    });

    this.feedClient.on('disconnected', () => {
      console.log('[Feed Service] Feed disconnected');
      this.broadcastEvent('feed_disconnected');
    });

    this.feedClient.on('error', (error: Error) => {
      console.error('[Feed Service] Feed error:', error.message);
      this.broadcastEvent('feed_error', error);
    });
  }

  /**
   * Handle new tick
   */
  private handleTick(data: any): void {
    const { symbol, tick } = data;

    // Apply symbol filter if configured
    if (this.symbolFilters && !this.symbolFilters.has(symbol)) {
      return;
    }

    // Update snapshot
    this.snapshot.symbols[symbol] = tick;
    this.snapshot.lastUpdate = Date.now();
    this.snapshot.totalTicks++;

    // Broadcast to subscribers
    this.broadcastEvent('tick', {
      symbol,
      tick,
      snapshot: this.snapshot
    });
  }

  /**
   * Handle snapshot
   */
  private handleSnapshot(data: any): void {
    const { snapshot } = data;

    // Merge with existing snapshot
    Object.assign(this.snapshot.symbols, snapshot);
    this.snapshot.lastUpdate = Date.now();

    // Broadcast to subscribers
    this.broadcastEvent('snapshot', {
      snapshot: this.snapshot,
      symbolCount: Object.keys(this.snapshot.symbols).length
    });
  }

  /**
   * Broadcast event to all subscribers
   */
  private broadcastEvent(event: string, data?: any): void {
    this.subscribers.forEach(callback => {
      try {
        callback({ event, data, timestamp: Date.now() });
      } catch (error) {
        console.error('[Feed Service] Error in subscriber callback:', error);
      }
    });
  }

  /**
   * Subscribe to feed updates
   */
  public subscribe(callback: Function): () => void {
    this.subscribers.add(callback);

    // Return unsubscribe function
    return () => {
      this.subscribers.delete(callback);
    };
  }

  /**
   * Set symbol filter (only listen to specific symbols)
   */
  public setSymbolFilter(symbols: string[]): void {
    if (symbols.length === 0) {
      this.symbolFilters = null;
    } else {
      this.symbolFilters = new Set(symbols.map(s => s.toUpperCase()));
    }
    console.log('[Feed Service] Symbol filter set to:', this.symbolFilters ? Array.from(this.symbolFilters) : 'none');
  }

  /**
   * Get current snapshot
   */
  public getSnapshot(): FeedSnapshot {
    return { ...this.snapshot };
  }

  /**
   * Get data for specific symbol
   */
  public getSymbol(symbol: string): TickData | null {
    return this.snapshot.symbols[symbol.toUpperCase()] || null;
  }

  /**
   * Get all symbols in snapshot
   */
  public getSymbols(): string[] {
    return Object.keys(this.snapshot.symbols);
  }

  /**
   * Get service stats
   */
  public getStats(): FeedStats {
    return {
      isConnected: this.feedClient.isConnected(),
      messageCount: this.snapshot.totalTicks,
      symbolCount: Object.keys(this.snapshot.symbols).length,
      lastUpdate: this.snapshot.lastUpdate,
      uptime: Date.now() - this.startTime
    };
  }

  /**
   * Get subscriber count
   */
  public getSubscriberCount(): number {
    return this.subscribers.size;
  }

  /**
   * Cleanup
   */
  public cleanup(): void {
    this.subscribers.clear();
  }
}

/**
 * Singleton instance
 */
let feedService: FeedService | null = null;

export function getFeedService(feedClient: WebSocketFeedClient): FeedService {
  if (!feedService) {
    feedService = new FeedService(feedClient);
  }
  return feedService;
}

export function closeFeedService(): void {
  if (feedService) {
    feedService.cleanup();
    feedService = null;
  }
}
