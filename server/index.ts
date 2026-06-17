/**
 * Main server entry point
 * Starts TradingView API server with WebSocket feed integration
 */

import 'dotenv/config';
import { createServer } from 'http';
import { TradingViewAPIServer } from './tradingview-api';
import { WebSocketFeedClient, getFeedClient, closeFeedClient } from './websocket-feed-client';
import { FeedService, getFeedService, closeFeedService } from './feed-service';
import { createWebSocketServer } from './websocket-server';

// Get port from environment or use default
const API_PORT = parseInt(process.env.API_PORT || '4000', 10);
const FEED_HOST = process.env.TRADINGVIEW_FEED_HOST || '127.0.0.1';
const FEED_PORT = parseInt(process.env.TRADINGVIEW_FEED_PORT || '8010', 10);

// Create HTTP server
const httpServer = createServer();

// Initialize TradingView API
const apiServer = new TradingViewAPIServer(API_PORT, httpServer);

// Initialize WebSocket Feed Client
const feedClient = getFeedClient({
  host: FEED_HOST,
  port: FEED_PORT
});

// Initialize Feed Service
const feedService = getFeedService(feedClient);

// Initialize WebSocket Server
const wsServer = createWebSocketServer(httpServer, feedService);

// Start servers
async function start() {
  try {
    // Start API server
    await apiServer.start();
    console.log(`[Main] API Server running on port ${API_PORT}`);

    // Start WebSocket feed connection
    await feedClient.connect();
    console.log(`[Main] WebSocket Feed connected to ws://${FEED_HOST}:${FEED_PORT}/feed/ws`);
  } catch (error) {
    console.error('[Main] Error starting servers:', error);
    process.exit(1);
  }
}

// Start everything
start();

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n[Main] Shutting down gracefully...');
  wsServer.close();
  feedClient.disconnect();
  closeFeedService();
  closeFeedClient();
  apiServer.stop();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n[Main] Shutting down gracefully...');
  wsServer.close();
  feedClient.disconnect();
  closeFeedService();
  closeFeedClient();
  apiServer.stop();
  process.exit(0);
});
