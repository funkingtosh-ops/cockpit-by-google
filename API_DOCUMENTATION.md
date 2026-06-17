# TradingView API Documentation

## Overview

A full-stack API integration with TradingView for real-time watchlist data fetching and management.

### Architecture

```
Frontend (React)
    ↓
HTTP Client (tradingview-http-client.ts)
    ↓
Backend API Server (Express) on port 4000
    ↓
TradingView Client (tradingview-client.ts)
    ↓
TradingView API
```

## Installation

### Backend Dependencies

```bash
pnpm install
# Already includes: express, cors, node-fetch, dotenv
```

### Environment Setup

Add to `.env.local`:

```env
VITE_TRADINGVIEW_TOKEN=your_token_here
VITE_TRADINGVIEW_WATCHLIST_ID=60980871
API_PORT=4000
```

## Starting the Servers

### Option 1: Both Servers at Once

```bash
npm run start
# Or: bash start-servers.sh
```

This will start:
- Frontend: http://localhost:3000
- API Server: http://localhost:4000

### Option 2: Individual Servers

**Frontend only:**
```bash
npm run dev
```

**API Server only:**
```bash
npm run api
```

### Option 3: Build and Run

```bash
# Build frontend
npm run build

# Start API server
npm run api
```

## API Endpoints

### Health Check

Check if the API server is running.

```
GET /health
```

**Response:**
```json
{
  "success": true,
  "data": {
    "status": "ok",
    "timestamp": 1718577600000
  },
  "timestamp": 1718577600000
}
```

### Get Watchlist

Fetch all items in a watchlist with current prices.

```
GET /api/watchlist/:id
```

**Parameters:**
- `id` (string) - Watchlist ID (default: 60980871)

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "60980871",
    "name": "My Watchlist",
    "items": [
      {
        "symbol": "AAPL",
        "name": "Apple Inc.",
        "price": 145.30,
        "change": 2.50,
        "changePercent": 1.75,
        "high": 146.00,
        "low": 144.00,
        "volume": 25000000,
        "timestamp": 1718577600000
      }
    ],
    "itemCount": 15,
    "lastUpdate": 1718577600000
  },
  "timestamp": 1718577600000
}
```

### Get Watchlist Items

Get just the items from a watchlist.

```
GET /api/watchlist/:id/items
```

**Response:**
```json
{
  "success": true,
  "data": {
    "items": [...],
    "count": 15,
    "timestamp": 1718577600000
  },
  "timestamp": 1718577600000
}
```

### Get Quote

Get price data for a specific symbol.

```
GET /api/quote/:symbol
```

**Parameters:**
- `symbol` (string) - Stock symbol (e.g., "AAPL", "GOOGL")

**Response:**
```json
{
  "success": true,
  "data": {
    "symbol": "AAPL",
    "name": "Apple Inc.",
    "price": 145.30,
    "change": 2.50,
    "changePercent": 1.75,
    "high": 146.00,
    "low": 144.00,
    "volume": 25000000,
    "timestamp": 1718577600000
  },
  "timestamp": 1718577600000
}
```

### Get Multiple Quotes

Fetch quotes for multiple symbols at once.

```
POST /api/quotes
Content-Type: application/json

{
  "symbols": ["AAPL", "GOOGL", "MSFT"]
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "quotes": [
      {
        "symbol": "AAPL",
        "name": "Apple Inc.",
        "price": 145.30,
        ...
      }
    ],
    "count": 3
  },
  "timestamp": 1718577600000
}
```

### Search Symbols

Search for symbols by name or ticker.

```
GET /api/search?q=apple
```

**Parameters:**
- `q` (string, required) - Search query (minimum 1 character)

**Response:**
```json
{
  "success": true,
  "data": {
    "results": [
      {
        "symbol": "AAPL",
        "name": "Apple Inc.",
        "type": "STOCK",
        "exchange": "NASDAQ"
      }
    ],
    "count": 10
  },
  "timestamp": 1718577600000
}
```

### Subscribe to Watchlist Updates

Start real-time polling for a watchlist.

```
POST /api/subscribe/:id
Content-Type: application/json

{
  "interval": 5000
}
```

**Parameters:**
- `id` (string) - Watchlist ID
- `interval` (number, optional) - Polling interval in milliseconds (default: 5000)

**Response:**
```json
{
  "success": true,
  "data": {
    "message": "Subscribed to watchlist 60980871",
    "interval": 5000,
    "subscriptionId": "60980871"
  },
  "timestamp": 1718577600000
}
```

### Unsubscribe from Watchlist

Stop polling for a watchlist.

```
DELETE /api/subscribe/:id
```

**Parameters:**
- `id` (string) - Watchlist ID

**Response:**
```json
{
  "success": true,
  "data": {
    "message": "Unsubscribed from watchlist 60980871"
  },
  "timestamp": 1718577600000
}
```

### Get Active Subscriptions

List all active subscriptions.

```
GET /api/subscriptions
```

**Response:**
```json
{
  "success": true,
  "data": {
    "activeSubscriptions": ["60980871", "12345678"],
    "count": 2
  },
  "timestamp": 1718577600000
}
```

## Frontend Usage

### Using the HTTP Client

```typescript
import { tradingViewHttpClient } from '@/api/tradingview-http-client';

// Get watchlist
const watchlist = await tradingViewHttpClient.getWatchlist('60980871');

// Get quote
const quote = await tradingViewHttpClient.getQuote('AAPL');

// Get multiple quotes
const quotes = await tradingViewHttpClient.getQuotes(['AAPL', 'GOOGL', 'MSFT']);

// Search
const results = await tradingViewHttpClient.searchSymbols('apple');

// Subscribe
await tradingViewHttpClient.subscribe('60980871', 5000);

// Get subscriptions
const subs = await tradingViewHttpClient.getSubscriptions();
```

### Using the Hook

```typescript
import { useTradingView } from '@/hooks/useTradingView';

export function MyComponent() {
  const { data, items, isLoading, error, isConnected, refresh } = 
    useTradingView(5000); // Update every 5 seconds

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <p>Connected: {isConnected ? '✓' : '✗'}</p>
      <button onClick={refresh}>Refresh</button>
      
      {items.map(item => (
        <div key={item.symbol}>
          <p>{item.symbol}: ${item.price}</p>
          <p>Change: {item.change} ({item.changePercent}%)</p>
        </div>
      ))}
    </div>
  );
}
```

## Error Handling

All endpoints return a consistent error format:

```json
{
  "success": false,
  "error": "Error message here",
  "timestamp": 1718577600000
}
```

**Common HTTP Status Codes:**
- `200` - Success
- `400` - Bad request (invalid parameters)
- `404` - Not found
- `500` - Server error
- `408` - Request timeout

## Caching

The API client implements automatic caching:

- **Cache Duration:** 30 seconds
- **Cache Keys:** Stored by endpoint and parameters
- **Auto-Purge:** Expired cache entries are automatically removed

Disable cache by setting a lower timeout:

```typescript
tradingViewHttpClient.setTimeout(100);
```

## Rate Limiting

The API respects TradingView rate limits:

- Default request timeout: 10 seconds
- Recommended polling interval: 5+ seconds
- Parallel requests: Limited to prevent overload

## Troubleshooting

### API Server Not Starting

```bash
# Check if port 4000 is already in use
lsof -i :4000

# Kill the process using the port
kill -9 <PID>
```

### Connection Refused

```
Error: ECONNREFUSED 127.0.0.1:4000
```

**Solution:** Make sure the API server is running:
```bash
npm run api
```

### Request Timeout

**Solution:** Increase the timeout or check your internet connection:

```typescript
tradingViewHttpClient.setTimeout(20000); // 20 seconds
```

### Token Authentication Error

**Solution:** Verify your token is set correctly:

```bash
echo $VITE_TRADINGVIEW_TOKEN
```

Update `.env.local` if needed.

## Performance Tips

1. **Use Polling Instead of Subscriptions:** Multiple clients should use the server's polling
2. **Batch Requests:** Use `/api/quotes` instead of multiple `/api/quote/:symbol` calls
3. **Implement Caching:** The HTTP client caches for 30 seconds automatically
4. **Monitor Subscriptions:** Check active subscriptions and clean up unused ones

## Example Complete Integration

```typescript
import { useTradingView } from '@/hooks/useTradingView';
import { WatchlistPanel } from '@/components/WatchlistPanel';

export function Dashboard() {
  const { data, items, isLoading, error, refresh, isConnected } = useTradingView();

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h1>Watchlist</h1>
        <button 
          onClick={refresh} 
          disabled={isLoading}
          className="px-4 py-2 bg-blue-500 text-white rounded"
        >
          {isLoading ? 'Updating...' : 'Refresh'}
        </button>
        <span className={isConnected ? 'text-green-500' : 'text-red-500'}>
          {isConnected ? '● Connected' : '● Disconnected'}
        </span>
      </div>

      {error && (
        <div className="p-4 bg-red-100 text-red-700 rounded mb-4">
          {error}
        </div>
      )}

      <div className="grid gap-4">
        {items.map(item => (
          <div key={item.symbol} className="p-4 border rounded">
            <h3 className="font-bold">{item.symbol}</h3>
            <p>${item.price.toFixed(2)}</p>
            <p className={item.change > 0 ? 'text-green-600' : 'text-red-600'}>
              {item.change > 0 ? '+' : ''}{item.change} ({item.changePercent}%)
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
```

## API Status Monitoring

Monitor the API health and performance:

```bash
# Check health
curl http://localhost:4000/health

# Check subscriptions
curl http://localhost:4000/api/subscriptions

# Monitor logs
npm run api 2>&1 | grep "TradingView"
```

## Support

For issues or questions:

1. Check the logs: `tail -f /tmp/backend.log`
2. Verify environment variables: `.env.local`
3. Test connectivity: `curl http://localhost:4000/health`
4. Check TradingView API status
