/**
 * TradingView API Server
 * Real-time watchlist data integration with Express
 */

import express, { Request, Response } from 'express';
import cors from 'cors';
import { Server as HTTPServer } from 'http';
import { TradingViewClient } from './tradingview-client';

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: number;
}

export class TradingViewAPIServer {
  private app: express.Application;
  private httpServer: HTTPServer | null = null;
  private client: TradingViewClient;
  private port: number;
  private activeSubscriptions: Map<string, NodeJS.Timeout> = new Map();

  constructor(port: number = 4000, httpServer?: HTTPServer) {
    this.app = express();
    this.httpServer = httpServer || null;
    this.port = port;
    this.client = new TradingViewClient();

    this.setupMiddleware();
    this.setupRoutes();
  }

  private setupMiddleware(): void {
    this.app.use(cors());
    this.app.use(express.json());

    // Request logging
    this.app.use((req, res, next) => {
      console.log(`[TradingView API] ${req.method} ${req.path}`);
      next();
    });

    // Error handling middleware
    this.app.use((err: any, req: Request, res: Response, next: any) => {
      console.error('[TradingView API] Error:', err);
      res.status(500).json({
        success: false,
        error: err.message,
        timestamp: Date.now()
      });
    });
  }

  private setupRoutes(): void {
    // Health check
    this.app.get('/health', (req: Request, res: Response) => {
      res.json({
        success: true,
        data: { status: 'ok', timestamp: Date.now() },
        timestamp: Date.now()
      });
    });

    // Get watchlist data
    this.app.get('/api/watchlist/:id', async (req: Request, res: Response) => {
      try {
        const watchlistId = req.params.id;
        const data = await this.client.getWatchlist(watchlistId);

        res.json({
          success: true,
          data,
          timestamp: Date.now()
        } as ApiResponse<any>);
      } catch (error) {
        res.status(500).json({
          success: false,
          error: error instanceof Error ? error.message : 'Failed to fetch watchlist',
          timestamp: Date.now()
        });
      }
    });

    // Get watchlist items
    this.app.get('/api/watchlist/:id/items', async (req: Request, res: Response) => {
      try {
        const watchlistId = req.params.id;
        const items = await this.client.getWatchlistItems(watchlistId);

        res.json({
          success: true,
          data: { items, count: items.length, timestamp: Date.now() },
          timestamp: Date.now()
        } as ApiResponse<any>);
      } catch (error) {
        res.status(500).json({
          success: false,
          error: error instanceof Error ? error.message : 'Failed to fetch watchlist items',
          timestamp: Date.now()
        });
      }
    });

    // Get symbol quote
    this.app.get('/api/quote/:symbol', async (req: Request, res: Response) => {
      try {
        const symbol = req.params.symbol.toUpperCase();
        const quote = await this.client.getQuote(symbol);

        if (!quote) {
          return res.status(404).json({
            success: false,
            error: `Symbol ${symbol} not found`,
            timestamp: Date.now()
          });
        }

        res.json({
          success: true,
          data: quote,
          timestamp: Date.now()
        } as ApiResponse<any>);
      } catch (error) {
        res.status(500).json({
          success: false,
          error: error instanceof Error ? error.message : 'Failed to fetch quote',
          timestamp: Date.now()
        });
      }
    });

    // Search symbols
    this.app.get('/api/search', async (req: Request, res: Response) => {
      try {
        const query = req.query.q as string;

        if (!query || query.length < 1) {
          return res.status(400).json({
            success: false,
            error: 'Query parameter "q" is required and must be at least 1 character',
            timestamp: Date.now()
          });
        }

        const results = await this.client.searchSymbols(query);

        res.json({
          success: true,
          data: { results, count: results.length },
          timestamp: Date.now()
        } as ApiResponse<any>);
      } catch (error) {
        res.status(500).json({
          success: false,
          error: error instanceof Error ? error.message : 'Search failed',
          timestamp: Date.now()
        });
      }
    });

    // Get multiple quotes
    this.app.post('/api/quotes', async (req: Request, res: Response) => {
      try {
        const { symbols } = req.body;

        if (!Array.isArray(symbols) || symbols.length === 0) {
          return res.status(400).json({
            success: false,
            error: 'Request body must contain "symbols" array',
            timestamp: Date.now()
          });
        }

        const quotes = await Promise.all(
          symbols.map(symbol => this.client.getQuote(symbol.toUpperCase()))
        );

        res.json({
          success: true,
          data: { quotes: quotes.filter(q => q !== null), count: quotes.length },
          timestamp: Date.now()
        } as ApiResponse<any>);
      } catch (error) {
        res.status(500).json({
          success: false,
          error: error instanceof Error ? error.message : 'Failed to fetch quotes',
          timestamp: Date.now()
        });
      }
    });

    // Start real-time subscription to watchlist
    this.app.post('/api/subscribe/:id', async (req: Request, res: Response) => {
      try {
        const watchlistId = req.params.id;
        const { interval = 5000 } = req.body;

        if (this.activeSubscriptions.has(watchlistId)) {
          return res.status(400).json({
            success: false,
            error: `Already subscribed to watchlist ${watchlistId}`,
            timestamp: Date.now()
          });
        }

        // Start polling
        const subscription = setInterval(async () => {
          try {
            const data = await this.client.getWatchlist(watchlistId);
            // Data would be broadcast via WebSocket in production
            console.log(`[TradingView API] Updated: ${watchlistId}`, {
              itemCount: data.items?.length,
              timestamp: new Date().toISOString()
            });
          } catch (error) {
            console.error(`[TradingView API] Subscription error:`, error);
          }
        }, interval);

        this.activeSubscriptions.set(watchlistId, subscription);

        res.json({
          success: true,
          data: {
            message: `Subscribed to watchlist ${watchlistId}`,
            interval,
            subscriptionId: watchlistId
          },
          timestamp: Date.now()
        } as ApiResponse<any>);
      } catch (error) {
        res.status(500).json({
          success: false,
          error: error instanceof Error ? error.message : 'Subscription failed',
          timestamp: Date.now()
        });
      }
    });

    // Cancel subscription
    this.app.delete('/api/subscribe/:id', (req: Request, res: Response) => {
      try {
        const watchlistId = req.params.id;

        if (!this.activeSubscriptions.has(watchlistId)) {
          return res.status(404).json({
            success: false,
            error: `No active subscription for watchlist ${watchlistId}`,
            timestamp: Date.now()
          });
        }

        const subscription = this.activeSubscriptions.get(watchlistId);
        clearInterval(subscription);
        this.activeSubscriptions.delete(watchlistId);

        res.json({
          success: true,
          data: { message: `Unsubscribed from watchlist ${watchlistId}` },
          timestamp: Date.now()
        } as ApiResponse<any>);
      } catch (error) {
        res.status(500).json({
          success: false,
          error: error instanceof Error ? error.message : 'Unsubscribe failed',
          timestamp: Date.now()
        });
      }
    });

    // Get subscription status
    this.app.get('/api/subscriptions', (req: Request, res: Response) => {
      const subscriptions = Array.from(this.activeSubscriptions.keys());

      res.json({
        success: true,
        data: {
          activeSubscriptions: subscriptions,
          count: subscriptions.length
        },
        timestamp: Date.now()
      } as ApiResponse<any>);
    });

    // Feed health check
    this.app.get('/feed/health', (req: Request, res: Response) => {
      res.json({
        success: true,
        data: {
          status: 'ok',
          timestamp: Date.now(),
          note: 'WebSocket feed available at ws://localhost:PORT/feed'
        },
        timestamp: Date.now()
      });
    });
  }

  public async start(): Promise<void> {
    return new Promise((resolve) => {
      // If httpServer was provided, use it (for integrated server)
      if (this.httpServer) {
        this.httpServer.on('request', this.app);
        this.httpServer.listen(this.port, () => {
          console.log(`
╔════════════════════════════════════════════════════════════╗
║    TradingView API + WebSocket Server Running              ║
╠════════════════════════════════════════════════════════════╣
║ API Port:     http://localhost:${this.port}                ║
║ WebSocket:    ws://localhost:${this.port}/feed             ║
║ Health:       GET http://localhost:${this.port}/health     ║
║ Feed Health:  GET http://localhost:${this.port}/feed/health║
║ Feed Status:  GET http://localhost:${this.port}/feed/stats ║
╚════════════════════════════════════════════════════════════╝
          `);
          resolve();
        });
      } else {
        // Otherwise, create standalone server
        this.app.listen(this.port, () => {
          console.log(`
╔════════════════════════════════════════════════════════════╗
║       TradingView API Server Running                       ║
╠════════════════════════════════════════════════════════════╣
║ Server:   http://localhost:${this.port}                    ║
║ Health:   GET http://localhost:${this.port}/health         ║
║ Watchlist GET http://localhost:${this.port}/api/watchlist/:id
║ Quote:    GET http://localhost:${this.port}/api/quote/:symbol
║ Search:   GET http://localhost:${this.port}/api/search?q=query
║ Quotes:   POST http://localhost:${this.port}/api/quotes    ║
╚════════════════════════════════════════════════════════════╝
          `);
          resolve();
        });
      }
    });
  }

  public stop(): void {
    if (this.httpServer) {
      this.httpServer.close();
    }
  }

  public getApp(): express.Application {
    return this.app;
  }
}

// Start server if running directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const server = new TradingViewAPIServer(4000);
  server.start();
}
