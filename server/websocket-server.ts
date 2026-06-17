import { Server as HTTPServer } from 'http';
import WebSocket from 'ws';
import { FeedService } from './feed-service';

/**
 * WebSocket Server for Broadcasting Feed Data
 * Allows frontend clients to subscribe to real-time feed updates
 */

export interface ClientMessage {
  type: 'subscribe' | 'unsubscribe' | 'filter' | 'ping';
  symbols?: string[];
  data?: any;
}

export interface ServerMessage {
  type: string;
  event?: string;
  data?: any;
  timestamp: number;
}

export class WebSocketServer {
  private wss: WebSocket.Server;
  private feedService: FeedService;
  private clients: Map<string, WebSocket> = new Map();
  private clientFilters: Map<string, Set<string>> = new Map();
  private clientId = 0;

  constructor(httpServer: HTTPServer, feedService: FeedService) {
    this.feedService = feedService;
    this.wss = new WebSocket.Server({ server: httpServer });

    this.setupConnection();
    console.log('[WebSocket Server] Initialized on /feed');
  }

  /**
   * Setup connection handler
   */
  private setupConnection(): void {
    this.wss.on('connection', (ws: WebSocket) => {
      const id = `client-${++this.clientId}`;
      this.clients.set(id, ws);

      console.log(`[WebSocket Server] Client connected: ${id} (total: ${this.clients.size})`);

      // Send welcome message
      this.sendToClient(ws, {
        type: 'connected',
        event: 'welcome',
        data: {
          clientId: id,
          timestamp: Date.now(),
          feedStatus: this.feedService.getStats()
        }
      });

      // Send current snapshot
      this.sendToClient(ws, {
        type: 'snapshot',
        data: this.feedService.getSnapshot()
      });

      // Handle messages from client
      ws.on('message', (raw: WebSocket.Data) => {
        this.handleClientMessage(id, raw);
      });

      // Handle close
      ws.on('close', () => {
        this.clients.delete(id);
        this.clientFilters.delete(id);
        console.log(`[WebSocket Server] Client disconnected: ${id} (remaining: ${this.clients.size})`);
      });

      // Handle errors
      ws.on('error', (error: Error) => {
        console.error(`[WebSocket Server] Error with ${id}:`, error.message);
      });
    });

    // Subscribe to feed updates
    this.feedService.subscribe((message: any) => {
      this.broadcastToClients(message);
    });
  }

  /**
   * Handle incoming message from client
   */
  private handleClientMessage(clientId: string, raw: WebSocket.Data): void {
    try {
      const message = JSON.parse(raw.toString()) as ClientMessage;

      switch (message.type) {
        case 'subscribe':
          console.log(`[WebSocket Server] ${clientId} subscribed`);
          this.sendToClient(this.clients.get(clientId)!, {
            type: 'subscribed',
            data: { clientId }
          });
          break;

        case 'unsubscribe':
          this.clientFilters.delete(clientId);
          console.log(`[WebSocket Server] ${clientId} unsubscribed`);
          break;

        case 'filter':
          if (message.symbols && message.symbols.length > 0) {
            this.clientFilters.set(clientId, new Set(message.symbols.map(s => s.toUpperCase())));
            console.log(`[WebSocket Server] ${clientId} filter set:`, message.symbols);
          }
          break;

        case 'ping':
          this.sendToClient(this.clients.get(clientId)!, {
            type: 'pong',
            data: { timestamp: Date.now() }
          });
          break;

        default:
          console.warn(`[WebSocket Server] Unknown message type: ${message.type}`);
      }
    } catch (error) {
      console.error(`[WebSocket Server] Error parsing message:`, error);
    }
  }

  /**
   * Broadcast message to all connected clients (with filtering)
   */
  private broadcastToClients(message: any): void {
    this.clients.forEach((ws, clientId) => {
      // Check if client has filters
      const filter = this.clientFilters.get(clientId);

      // If message has symbol and client has filter, check if symbol is in filter
      if (message.data?.symbol && filter) {
        if (!filter.has(message.data.symbol)) {
          return; // Skip this client if symbol not in filter
        }
      }

      this.sendToClient(ws, message);
    });
  }

  /**
   * Send message to specific client
   */
  private sendToClient(ws: WebSocket, message: ServerMessage): void {
    if (ws.readyState === WebSocket.OPEN) {
      try {
        ws.send(JSON.stringify(message));
      } catch (error) {
        console.error('[WebSocket Server] Error sending message:', error);
      }
    }
  }

  /**
   * Get server stats
   */
  public getStats() {
    return {
      connectedClients: this.clients.size,
      feedSubscribers: this.feedService.getSubscriberCount(),
      feedStats: this.feedService.getStats()
    };
  }

  /**
   * Close all connections
   */
  public close(): void {
    this.clients.forEach(ws => {
      ws.close();
    });
    this.clients.clear();
    this.clientFilters.clear();
    console.log('[WebSocket Server] Closed');
  }
}

export function createWebSocketServer(httpServer: HTTPServer, feedService: FeedService): WebSocketServer {
  return new WebSocketServer(httpServer, feedService);
}
