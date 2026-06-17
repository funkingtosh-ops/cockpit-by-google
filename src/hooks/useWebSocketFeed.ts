import { useState, useEffect, useCallback, useRef } from 'react';

/**
 * WebSocket Feed Hook
 * Connects to real-time feed via WebSocket for live market data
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
  rtc: number;
  bid: number;
  ask: number;
  updated_at: string;
}

export interface FeedSnapshot {
  symbols: Record<string, TickData>;
  lastUpdate: number;
  totalTicks: number;
}

export interface FeedMessage {
  type: string;
  event?: string;
  data?: any;
  timestamp: number;
}

export interface UseWebSocketFeedReturn {
  isConnected: boolean;
  isConnecting: boolean;
  snapshot: FeedSnapshot | null;
  lastTick: { symbol: string; tick: TickData } | null;
  error: string | null;
  setSymbolFilter: (symbols: string[]) => void;
  reconnect: () => void;
  stats: {
    messageCount: number;
    symbolCount: number;
    uptime: number;
  };
}

export function useWebSocketFeed(
  wsUrl: string = 'ws://localhost:4000/feed',
  autoConnect: boolean = true
): UseWebSocketFeedReturn {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [snapshot, setSnapshot] = useState<FeedSnapshot | null>(null);
  const [lastTick, setLastTick] = useState<{ symbol: string; tick: TickData } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState({
    messageCount: 0,
    symbolCount: 0,
    uptime: 0
  });

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectCountRef = useRef(0);
  const startTimeRef = useRef(Date.now());

  /**
   * Connect to WebSocket feed
   */
  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      return;
    }

    setIsConnecting(true);
    setError(null);

    try {
      const ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        console.log('[useWebSocketFeed] Connected');
        setIsConnected(true);
        setIsConnecting(false);
        reconnectCountRef.current = 0;
        startTimeRef.current = Date.now();

        // Send subscription message
        ws.send(JSON.stringify({
          type: 'subscribe'
        }));
      };

      ws.onmessage = (event: MessageEvent) => {
        try {
          const message = JSON.parse(event.data) as FeedMessage;

          // Update stats
          setStats(prev => ({
            messageCount: prev.messageCount + 1,
            symbolCount: message.data?.snapshot ? Object.keys(message.data.snapshot).length : prev.symbolCount,
            uptime: Date.now() - startTimeRef.current
          }));

          // Handle different message types
          switch (message.type) {
            case 'connected':
              console.log('[useWebSocketFeed] Received welcome message');
              break;

            case 'tick':
              if (message.data?.tick) {
                setLastTick({
                  symbol: message.data.symbol,
                  tick: message.data.tick
                });
                if (message.data?.snapshot) {
                  setSnapshot(message.data.snapshot);
                }
              }
              break;

            case 'snapshot':
              if (message.data?.snapshot) {
                setSnapshot(message.data.snapshot);
              }
              break;

            case 'subscribed':
              console.log('[useWebSocketFeed] Subscription confirmed');
              break;

            case 'error':
              setError(message.data?.message || 'WebSocket error');
              break;

            default:
              console.log('[useWebSocketFeed] Received message:', message.type);
          }
        } catch (err) {
          console.error('[useWebSocketFeed] Error parsing message:', err);
        }
      };

      ws.onerror = (event: Event) => {
        const errorMsg = 'WebSocket connection error';
        console.error('[useWebSocketFeed]', errorMsg);
        setError(errorMsg);
        setIsConnected(false);
      };

      ws.onclose = () => {
        console.log('[useWebSocketFeed] Disconnected');
        setIsConnected(false);
        setIsConnecting(false);
        wsRef.current = null;

        // Attempt to reconnect
        if (autoConnect && reconnectCountRef.current < 10) {
          reconnectCountRef.current++;
          const delay = Math.min(1000 * Math.pow(2, reconnectCountRef.current - 1), 30000);
          console.log(`[useWebSocketFeed] Reconnecting in ${delay}ms (attempt ${reconnectCountRef.current})`);

          setTimeout(() => {
            connect();
          }, delay);
        }
      };

      wsRef.current = ws;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to connect';
      console.error('[useWebSocketFeed] Connection error:', errorMsg);
      setError(errorMsg);
      setIsConnecting(false);
    }
  }, [wsUrl, autoConnect]);

  /**
   * Disconnect from WebSocket
   */
  const disconnect = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setIsConnected(false);
  }, []);

  /**
   * Set symbol filter
   */
  const setSymbolFilter = useCallback((symbols: string[]) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'filter',
        symbols
      }));
    }
  }, []);

  /**
   * Reconnect
   */
  const reconnect = useCallback(() => {
    disconnect();
    reconnectCountRef.current = 0;
    setTimeout(() => {
      connect();
    }, 500);
  }, [connect, disconnect]);

  /**
   * Setup and cleanup
   */
  useEffect(() => {
    if (autoConnect) {
      connect();
    }

    return () => {
      if (autoConnect) {
        disconnect();
      }
    };
  }, [autoConnect, connect, disconnect]);

  return {
    isConnected,
    isConnecting,
    snapshot,
    lastTick,
    error,
    setSymbolFilter,
    reconnect,
    stats
  };
}
