import WebSocket from 'ws';

/**
 * WebSocket Feed Client
 * Connects to TradingView Feed Service via WebSocket for real-time data
 * Reference: TV Feed Service documentation (port 8010)
 */

export interface TickData {
  symbol: string;
  lp: number; // last price
  ch: number; // change
  chp: number; // change percent
  volume: number;
  open_price: number;
  high_price: number;
  low_price: number;
  prev_close_price: number;
  rtc: number; // real-time close
  bid: number;
  ask: number;
  updated_at: string;
}

export interface FeedMessage {
  timestamp: string;
  symbol: string;
  tick: TickData;
  snapshot: Record<string, TickData>;
  wd_win_confluence?: {
    regime: string;
    title: string;
    detail: string;
  };
}

export interface FeedConfig {
  host: string;
  port: number;
  reconnectInterval: number;
  reconnectMaxRetries: number;
  pingInterval: number;
}

export class WebSocketFeedClient {
  private ws: WebSocket | null = null;
  private url: string;
  private config: FeedConfig;
  private reconnectAttempts = 0;
  private listeners: Map<string, Function[]> = new Map();
  private isConnecting = false;
  private lastMessageTime = 0;
  private messageCount = 0;

  constructor(config: Partial<FeedConfig> = {}) {
    this.config = {
      host: config.host || process.env.TRADINGVIEW_FEED_HOST || '127.0.0.1',
      port: config.port || parseInt(process.env.TRADINGVIEW_FEED_PORT || '8010'),
      reconnectInterval: config.reconnectInterval || 5000,
      reconnectMaxRetries: config.reconnectMaxRetries || 10,
      pingInterval: config.pingInterval || 15000
    };

    this.url = `ws://${this.config.host}:${this.config.port}/feed/ws`;
    console.log('[WebSocket Feed] Client initialized:', this.url);
  }

  /**
   * Connect to WebSocket feed
   */
  public async connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.isConnecting) {
        return reject(new Error('Connection already in progress'));
      }

      this.isConnecting = true;

      try {
        this.ws = new WebSocket(this.url);

        this.ws.on('open', () => {
          console.log('[WebSocket Feed] Connected');
          this.reconnectAttempts = 0;
          this.isConnecting = false;
          this.emit('connected');

          // Setup ping/pong to keep connection alive
          this.setupHeartbeat();

          resolve();
        });

        this.ws.on('message', (raw: WebSocket.Data) => {
          this.handleMessage(raw);
        });

        this.ws.on('close', () => {
          console.log('[WebSocket Feed] Connection closed');
          this.isConnecting = false;
          this.emit('disconnected');
          this.attemptReconnect();
        });

        this.ws.on('error', (error: Error) => {
          console.error('[WebSocket Feed] Error:', error.message);
          this.isConnecting = false;
          this.emit('error', error);
          reject(error);
        });
      } catch (error) {
        this.isConnecting = false;
        reject(error);
      }
    });
  }

  /**
   * Disconnect from WebSocket feed
   */
  public disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.clearHeartbeat();
  }

  /**
   * Check if connected
   */
  public isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }

  /**
   * Send message to feed
   */
  public send(message: string | object): void {
    if (!this.isConnected()) {
      console.warn('[WebSocket Feed] Not connected');
      return;
    }

    const payload = typeof message === 'string' ? message : JSON.stringify(message);
    this.ws?.send(payload);
  }

  /**
   * Subscribe to feed events
   */
  public on(event: 'message' | 'tick' | 'snapshot' | 'connected' | 'disconnected' | 'error', callback: Function): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(callback);
  }

  /**
   * Unsubscribe from feed events
   */
  public off(event: string, callback: Function): void {
    const listeners = this.listeners.get(event);
    if (listeners) {
      const index = listeners.indexOf(callback);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    }
  }

  /**
   * Get connection stats
   */
  public getStats() {
    return {
      isConnected: this.isConnected(),
      url: this.url,
      messageCount: this.messageCount,
      lastMessageTime: this.lastMessageTime,
      reconnectAttempts: this.reconnectAttempts
    };
  }

  /**
   * Private: Handle incoming WebSocket message
   */
  private handleMessage(raw: WebSocket.Data): void {
    try {
      const message = JSON.parse(raw.toString()) as FeedMessage;

      this.lastMessageTime = Date.now();
      this.messageCount++;

      // Emit full message
      this.emit('message', message);

      // Emit tick event
      if (message.tick) {
        this.emit('tick', {
          symbol: message.symbol,
          tick: message.tick,
          timestamp: message.timestamp
        });
      }

      // Emit snapshot event
      if (message.snapshot) {
        this.emit('snapshot', {
          snapshot: message.snapshot,
          timestamp: message.timestamp
        });
      }
    } catch (error) {
      console.error('[WebSocket Feed] Error parsing message:', error);
    }
  }

  /**
   * Private: Setup heartbeat
   */
  private heartbeatInterval: NodeJS.Timeout | null = null;

  private setupHeartbeat(): void {
    this.heartbeatInterval = setInterval(() => {
      if (this.isConnected()) {
        this.send('ping');
      }
    }, this.config.pingInterval);
  }

  /**
   * Private: Clear heartbeat
   */
  private clearHeartbeat(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  /**
   * Private: Emit event
   */
  private emit(event: string, data?: any): void {
    const listeners = this.listeners.get(event);
    if (listeners) {
      listeners.forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`[WebSocket Feed] Error in listener for "${event}":`, error);
        }
      });
    }
  }

  /**
   * Private: Attempt to reconnect
   */
  private attemptReconnect(): void {
    if (this.reconnectAttempts >= this.config.reconnectMaxRetries) {
      console.error('[WebSocket Feed] Max reconnection attempts reached');
      this.emit('reconnect_failed');
      return;
    }

    this.reconnectAttempts++;
    const delay = this.config.reconnectInterval * Math.pow(2, Math.min(this.reconnectAttempts - 1, 3));

    console.log(`[WebSocket Feed] Attempting reconnect (${this.reconnectAttempts}/${this.config.reconnectMaxRetries}) in ${delay}ms`);

    setTimeout(() => {
      this.connect().catch(error => {
        console.error('[WebSocket Feed] Reconnect failed:', error.message);
      });
    }, delay);
  }
}

/**
 * Singleton instance
 */
let feedClient: WebSocketFeedClient | null = null;

export function getFeedClient(config?: Partial<FeedConfig>): WebSocketFeedClient {
  if (!feedClient) {
    feedClient = new WebSocketFeedClient(config);
  }
  return feedClient;
}

export function closeFeedClient(): void {
  if (feedClient) {
    feedClient.disconnect();
    feedClient = null;
  }
}
