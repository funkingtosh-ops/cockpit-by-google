# TradingView API - Exemplos de Uso

## Índice

1. [cURL](#curl-examples)
2. [JavaScript/Fetch](#javascriptfetch-examples)
3. [React](#react-examples)
4. [TypeScript](#typescript-examples)
5. [Casos de Uso Reais](#real-world-use-cases)

---

## cURL Examples

### Health Check

```bash
curl http://localhost:4000/health
```

### Get Watchlist

```bash
curl http://localhost:4000/api/watchlist/60980871
```

### Get Quote

```bash
curl http://localhost:4000/api/quote/AAPL
```

### Search Symbols

```bash
curl "http://localhost:4000/api/search?q=apple"
```

### Get Multiple Quotes (POST)

```bash
curl -X POST http://localhost:4000/api/quotes \
  -H "Content-Type: application/json" \
  -d '{"symbols": ["AAPL", "GOOGL", "MSFT"]}'
```

### Subscribe to Watchlist

```bash
curl -X POST http://localhost:4000/api/subscribe/60980871 \
  -H "Content-Type: application/json" \
  -d '{"interval": 5000}'
```

### Get Active Subscriptions

```bash
curl http://localhost:4000/api/subscriptions
```

### Unsubscribe from Watchlist

```bash
curl -X DELETE http://localhost:4000/api/subscribe/60980871
```

---

## JavaScript/Fetch Examples

### Basic Fetch Request

```javascript
// Get watchlist
const response = await fetch('http://localhost:4000/api/watchlist/60980871');
const data = await response.json();

if (data.success) {
  console.log('Watchlist:', data.data);
  console.log('Items:', data.data.items);
} else {
  console.error('Error:', data.error);
}
```

### Error Handling

```javascript
async function getQuoteWithErrorHandling(symbol) {
  try {
    const response = await fetch(`http://localhost:4000/api/quote/${symbol}`);
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    
    const data = await response.json();
    
    if (!data.success) {
      throw new Error(data.error);
    }
    
    return data.data;
  } catch (error) {
    console.error(`Failed to fetch ${symbol}:`, error.message);
    return null;
  }
}

const quote = await getQuoteWithErrorHandling('AAPL');
```

### Batch Requests

```javascript
async function getMultipleQuotes(symbols) {
  try {
    const response = await fetch('http://localhost:4000/api/quotes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ symbols })
    });
    
    const data = await response.json();
    
    if (!data.success) {
      throw new Error(data.error);
    }
    
    return data.data.quotes;
  } catch (error) {
    console.error('Failed to fetch quotes:', error);
    return [];
  }
}

const quotes = await getMultipleQuotes(['AAPL', 'GOOGL', 'MSFT']);
```

### Polling Updates

```javascript
async function pollWatchlist(watchlistId, interval = 5000) {
  let lastUpdate = 0;
  
  const poll = async () => {
    try {
      const response = await fetch(
        `http://localhost:4000/api/watchlist/${watchlistId}`
      );
      const data = await response.json();
      
      if (data.success) {
        const now = Date.now();
        console.log(`Updated at ${new Date().toLocaleTimeString()}`);
        console.log(`${data.data.items.length} items`);
        lastUpdate = now;
      }
    } catch (error) {
      console.error('Poll error:', error);
    }
  };
  
  // Initial poll
  await poll();
  
  // Set up interval
  return setInterval(poll, interval);
}

const pollId = await pollWatchlist('60980871', 5000);

// Later: stop polling
clearInterval(pollId);
```

---

## React Examples

### Simple Display Component

```typescript
import { useState, useEffect } from 'react';

export function QuoteDisplay({ symbol }: { symbol: string }) {
  const [quote, setQuote] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchQuote = async () => {
      try {
        setLoading(true);
        const response = await fetch(
          `http://localhost:4000/api/quote/${symbol}`
        );
        const data = await response.json();
        
        if (data.success) {
          setQuote(data.data);
          setError(null);
        } else {
          setError(data.error);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchQuote();
  }, [symbol]);

  if (loading) return <div>Loading...</div>;
  if (error) return <div className="text-red-500">{error}</div>;
  if (!quote) return <div>No data</div>;

  return (
    <div className="p-4 border rounded">
      <h3 className="font-bold text-lg">{quote.symbol}</h3>
      <p className="text-gray-600">{quote.name}</p>
      <p className="text-2xl font-bold">${quote.price.toFixed(2)}</p>
      <p className={quote.change > 0 ? 'text-green-600' : 'text-red-600'}>
        {quote.change > 0 ? '+' : ''}{quote.change.toFixed(2)} 
        ({quote.changePercent.toFixed(2)}%)
      </p>
    </div>
  );
}
```

### Using the Custom Hook

```typescript
import { useTradingView } from '@/hooks/useTradingView';

export function WatchlistDashboard() {
  const { items, isLoading, error, isConnected, refresh } = useTradingView(5000);

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Watchlist</h1>
        <button 
          onClick={refresh}
          disabled={isLoading}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:bg-gray-400"
        >
          {isLoading ? 'Updating...' : 'Refresh'}
        </button>
        <span className={`px-3 py-1 rounded ${isConnected ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {isConnected ? '● Connected' : '● Disconnected'}
        </span>
      </div>

      {error && (
        <div className="p-4 mb-4 bg-red-100 text-red-700 rounded">
          <strong>Error:</strong> {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map(item => (
          <div key={item.symbol} className="p-4 border rounded shadow hover:shadow-lg transition">
            <div className="flex justify-between items-start mb-2">
              <div>
                <h3 className="font-bold text-lg">{item.symbol}</h3>
                <p className="text-sm text-gray-600">{item.name}</p>
              </div>
              <span className={`text-xs px-2 py-1 rounded ${item.change > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {item.change > 0 ? '↑' : '↓'} {Math.abs(item.changePercent).toFixed(2)}%
              </span>
            </div>
            <p className="text-2xl font-bold mb-1">${item.price.toFixed(2)}</p>
            <p className={item.change > 0 ? 'text-green-600 text-sm' : 'text-red-600 text-sm'}>
              {item.change > 0 ? '+' : ''}{item.change.toFixed(2)}
            </p>
          </div>
        ))}
      </div>

      {items.length === 0 && !isLoading && (
        <div className="p-8 text-center text-gray-500">
          No items in watchlist
        </div>
      )}
    </div>
  );
}
```

### Search Component

```typescript
import { useState } from 'react';

export function SymbolSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!query.trim()) {
      setResults([]);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        `http://localhost:4000/api/search?q=${encodeURIComponent(query)}`
      );
      const data = await response.json();
      
      if (data.success) {
        setResults(data.data.results);
      }
    } catch (error) {
      console.error('Search error:', error);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4">
      <form onSubmit={handleSearch} className="mb-4">
        <div className="flex gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search symbol or company..."
            className="flex-1 px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:bg-gray-400"
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
        </div>
      </form>

      <div className="space-y-2">
        {results.map((result, idx) => (
          <div key={idx} className="p-3 border rounded hover:bg-gray-50">
            <p className="font-bold">{result.symbol}</p>
            <p className="text-sm text-gray-600">{result.name}</p>
            <p className="text-xs text-gray-500">{result.type} • {result.exchange}</p>
          </div>
        ))}
      </div>

      {results.length === 0 && query && !loading && (
        <div className="p-4 text-center text-gray-500">
          No results found for "{query}"
        </div>
      )}
    </div>
  );
}
```

---

## TypeScript Examples

### Type-Safe HTTP Client Usage

```typescript
import { 
  tradingViewHttpClient, 
  Quote, 
  WatchlistData,
  SearchResult 
} from '@/api/tradingview-http-client';

async function demonstrateTypedUsage(): Promise<void> {
  try {
    // Get watchlist with type safety
    const watchlist: WatchlistData = 
      await tradingViewHttpClient.getWatchlist('60980871');
    
    console.log(`Watchlist: ${watchlist.name}`);
    console.log(`Items: ${watchlist.itemCount}`);

    // Get quote with type safety
    const quote: Quote | null = 
      await tradingViewHttpClient.getQuote('AAPL');
    
    if (quote) {
      console.log(`${quote.symbol}: $${quote.price}`);
    }

    // Search with type safety
    const results: SearchResult[] = 
      await tradingViewHttpClient.searchSymbols('apple');
    
    results.forEach(result => {
      console.log(`${result.symbol} - ${result.name} (${result.exchange})`);
    });

  } catch (error) {
    console.error('Error:', error instanceof Error ? error.message : error);
  }
}
```

### Custom Hook with Types

```typescript
import { useTradingView, UseTradingViewReturn } from '@/hooks/useTradingView';
import { Quote } from '@/api/tradingview-http-client';

export function TypedWatchlist(): JSX.Element {
  const watchlistHook: UseTradingViewReturn = useTradingView(5000);
  const { items, isLoading, error, refresh } = watchlistHook;

  const handleRefresh = async (): Promise<void> => {
    await refresh();
  };

  const renderItem = (item: Quote): JSX.Element => (
    <div key={item.symbol}>
      <span>{item.symbol}</span>
      <span>${item.price.toFixed(2)}</span>
      <span>{item.changePercent > 0 ? '📈' : '📉'}</span>
    </div>
  );

  return (
    <div>
      <button onClick={handleRefresh} disabled={isLoading}>
        Refresh
      </button>
      {items.map(renderItem)}
      {error && <p className="error">{error}</p>}
    </div>
  );
}
```

---

## Real-World Use Cases

### 1. Auto-Update Dashboard

```typescript
export function AutoUpdateDashboard() {
  const { items, isLoading, isConnected } = useTradingView(3000);

  return (
    <div className="dashboard">
      <div className="status-bar">
        <span className={isConnected ? 'online' : 'offline'}>
          {isConnected ? '🟢' : '🔴'} Status
        </span>
        {isLoading && <span className="pulse">Updating...</span>}
      </div>
      
      <div className="grid">
        {items.map(item => (
          <div key={item.symbol} className="card">
            <h4>{item.symbol}</h4>
            <p className="price">${item.price}</p>
            <p className={`change ${item.change > 0 ? 'positive' : 'negative'}`}>
              {item.change > 0 ? '+' : ''}{item.changePercent}%
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
```

### 2. Alert System

```typescript
export function AlertComponent({ targetPrice, symbol }: Props) {
  const [quote, setQuote] = useState<Quote | null>(null);
  const [alertTriggered, setAlertTriggered] = useState(false);

  useEffect(() => {
    const interval = setInterval(async () => {
      const q = await tradingViewHttpClient.getQuote(symbol);
      if (q) {
        setQuote(q);
        
        if (q.price >= targetPrice && !alertTriggered) {
          showNotification(`${symbol} reached $${targetPrice}!`);
          setAlertTriggered(true);
        }
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="alert-item">
      <p>{symbol}</p>
      <p>Target: ${targetPrice}</p>
      <p>Current: ${quote?.price}</p>
      {alertTriggered && <p className="triggered">Alert Triggered!</p>}
    </div>
  );
}
```

### 3. Portfolio Tracker

```typescript
export function PortfolioTracker({ holdings }: { holdings: Holding[] }) {
  const [values, setValues] = useState<Record<string, number>>({});
  
  useEffect(() => {
    const symbols = holdings.map(h => h.symbol);
    
    const updatePrices = async () => {
      const quotes = await tradingViewHttpClient.getQuotes(symbols);
      const newValues = Object.fromEntries(
        quotes.map(q => [q.symbol, q.price * (holdings.find(h => h.symbol === q.symbol)?.quantity || 0)])
      );
      setValues(newValues);
    };

    updatePrices();
    const interval = setInterval(updatePrices, 5000);
    
    return () => clearInterval(interval);
  }, [holdings]);

  const totalValue = Object.values(values).reduce((a, b) => a + b, 0);

  return (
    <div className="portfolio">
      <h2>Portfolio Value: ${totalValue.toFixed(2)}</h2>
      {holdings.map(holding => (
        <div key={holding.symbol}>
          <span>{holding.symbol}</span>
          <span>${values[holding.symbol] || 0}</span>
        </div>
      ))}
    </div>
  );
}
```

---

## Dicas de Performance

1. **Use Batch Requests:** Para múltiplos símbolos, use `POST /api/quotes` em vez de N requisições individuais
2. **Implemente Caching:** O cliente HTTP já faz cache de 30s
3. **Controle de Intervalo:** Use intervalos de 5+ segundos para reduzir carga
4. **Cleanup:** Sempre limpe listeners e intervals em `useEffect`
5. **Error Boundaries:** Envolva componentes com error boundaries para melhor UX
