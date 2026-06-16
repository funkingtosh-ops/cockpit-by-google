/**
 * Main server entry point
 * Starts TradingView API server
 */

import 'dotenv/config';
import { TradingViewAPIServer } from './tradingview-api';

// Get port from environment or use default
const PORT = parseInt(process.env.API_PORT || '4000', 10);

// Create and start server
const server = new TradingViewAPIServer(PORT);
server.start();

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n[TradingView API] Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n[TradingView API] Shutting down gracefully...');
  process.exit(0);
});
