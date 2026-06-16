# Integração WebSocket Feed - TradingView

## Visão Geral

Este documento descreve como integrar dados em tempo real via WebSocket para o seu sistema de trading do TradingView. A arquitetura consiste em:

1. **TV Feed Service** (porta 8010) - Serviço externo que fornece dados em tempo real
2. **Node.js Backend** (porta 4000) - Servidor que consome o feed e redistribui via WebSocket
3. **React Frontend** - Aplicação que consome dados em tempo real

## Arquitetura

```
┌─────────────────────────────────────────────────────────────┐
│ TradingView Feed Service (ws://localhost:8010/feed/ws)      │
│ - Ticks em tempo real                                        │
│ - Snapshots consolidados                                    │
│ - Confluência WIN x WDO                                     │
└───────────────────────┬───────────────────────────────────────┘
                        │
                        │ WebSocket
                        │
┌───────────────────────▼───────────────────────────────────────┐
│ Node.js Backend (Express + WebSocket)                         │
│                                                               │
│ - WebSocketFeedClient: Conecta ao TV Feed Service            │
│ - FeedService: Gerencia snapshot e distribui ticks           │
│ - WebSocketServer: Broadcasting para múltiplos clientes      │
└───────────────────────┬───────────────────────────────────────┘
                        │
                        │ WebSocket
                        │
┌───────────────────────▼───────────────────────────────────────┐
│ React Frontend (ws://localhost:4000/feed)                     │
│                                                               │
│ - useWebSocketFeed: Hook React para conectar ao feed          │
│ - Componentes: Recebem dados em tempo real                   │
│ - Snapshot local: Estado consolidado dos ativos              │
└─────────────────────────────────────────────────────────────┘
```

## Instalação

### 1. Dependências já instaladas

```bash
npm i ws @types/ws cors
```

### 2. Variáveis de Ambiente

Configure no `.env.local`:

```env
# TradingView Feed Service (porta padrão 8010)
TRADINGVIEW_FEED_HOST=127.0.0.1
TRADINGVIEW_FEED_PORT=8010

# API Server
API_PORT=4000
```

## Iniciando os Servidores

### Opção 1: Tudo junto (Recomendado)

```bash
npm run start
```

Inicia simultaneamente:
- Frontend React (3000)
- Backend API + WebSocket (4000)
- Conecta ao TV Feed Service (8010)

### Opção 2: Separadamente

Terminal 1 - Frontend:
```bash
npm run dev
```

Terminal 2 - Backend:
```bash
npm run api
```

## Componentes do Servidor

### 1. WebSocketFeedClient (`server/websocket-feed-client.ts`)

Cliente que se conecta ao TV Feed Service:

```typescript
const feedClient = getFeedClient({
  host: '127.0.0.1',
  port: 8010,
  reconnectInterval: 5000,
  reconnectMaxRetries: 10,
  pingInterval: 15000
});

await feedClient.connect();

feedClient.on('tick', (data) => {
  console.log(`[${data.symbol}] ${data.tick.lp} (${data.tick.chp}%)`);
});
```

**Eventos:**
- `message`: Mensagem raw do feed
- `tick`: Novo tick para um símbolo
- `snapshot`: Snapshot consolidado
- `connected`: Conexão estabelecida
- `disconnected`: Desconectado
- `error`: Erro na conexão

### 2. FeedService (`server/feed-service.ts`)

Gerencia o estado consolidado do feed:

```typescript
const feedService = getFeedService(feedClient);

// Filtrar apenas símbolos específicos
feedService.setSymbolFilter(['BMFBOVESPA:WIN1!', 'BMFBOVESPA:WDO1!']);

// Obter snapshot atual
const snapshot = feedService.getSnapshot();

// Obter dados de um símbolo
const win = feedService.getSymbol('BMFBOVESPA:WIN1!');

// Inscrever para atualizações
feedService.subscribe((message) => {
  console.log('Feed update:', message);
});

// Stats
console.log(feedService.getStats());
```

### 3. WebSocketServer (`server/websocket-server.ts`)

Broadcasting para múltiplos clientes WebSocket:

```typescript
const wss = createWebSocketServer(httpServer, feedService);
```

**Protocolo Cliente → Servidor:**

```typescript
// Subscrever
ws.send(JSON.stringify({ type: 'subscribe' }));

// Filtrar símbolos
ws.send(JSON.stringify({
  type: 'filter',
  symbols: ['BMFBOVESPA:WIN1!', 'BMFBOVESPA:WDO1!']
}));

// Ping
ws.send(JSON.stringify({ type: 'ping' }));
```

**Protocolo Servidor → Cliente:**

```typescript
// Conexão estabelecida
{ type: 'connected', data: { clientId, feedStatus, ... } }

// Novo tick
{ type: 'tick', data: { symbol, tick, snapshot } }

// Snapshot
{ type: 'snapshot', data: { snapshot, ... } }

// Pong (resposta ao ping)
{ type: 'pong', data: { timestamp } }
```

## Usando no Frontend

### Hook useWebSocketFeed

```typescript
import { useWebSocketFeed } from '@/hooks/useWebSocketFeed';

export function LiveWatchlist() {
  const {
    isConnected,
    snapshot,
    lastTick,
    error,
    setSymbolFilter,
    reconnect,
    stats
  } = useWebSocketFeed('ws://localhost:4000/feed', true);

  // Aplicar filtro
  useEffect(() => {
    if (isConnected) {
      setSymbolFilter([
        'BMFBOVESPA:WIN1!',
        'BMFBOVESPA:WDO1!',
        'BMFBOVESPA:IBOV'
      ]);
    }
  }, [isConnected, setSymbolFilter]);

  if (error) {
    return (
      <div>
        Erro: {error}
        <button onClick={reconnect}>Reconectar</button>
      </div>
    );
  }

  return (
    <div>
      <div>Status: {isConnected ? '🟢 Online' : '🔴 Offline'}</div>
      <div>Símbolos: {stats.symbolCount}</div>
      <div>Ticks: {stats.messageCount}</div>

      {snapshot?.symbols && Object.entries(snapshot.symbols).map(([symbol, tick]) => (
        <div key={symbol}>
          <strong>{symbol}</strong>
          <div>Preço: {tick.lp}</div>
          <div>Variação: {tick.chp}%</div>
        </div>
      ))}
    </div>
  );
}
```

## Ativos Disponíveis

Conforme documentação do TV Feed Service:

1. `BMFBOVESPA:WIN1!` - Índice Futuro Mini
2. `BMFBOVESPA:WDO1!` - Dólar Futuro Mini
3. `BMFBOVESPA:IBOV` - Índice Bovespa
4. `BMFBOVESPA:BOVA11` - ETF Bovespa
5. `EASYMARKETS:XAUUSD` - Ouro
6. `NYSE:PBR` - Petrobras ADR
7. `NYSE:VALE` - Vale
8. `NYSE:ITUB` - Itaú
9. `FX_IDC:USDBRL` - Dólar/Real
10. `CBOE:VIX` - Índice de Volatilidade
11. ... e mais 27 símbolos

## Endpoints HTTP

### Feed Health Check

```bash
GET http://localhost:4000/feed/health
```

Resposta:
```json
{
  "success": true,
  "data": {
    "status": "ok",
    "note": "WebSocket feed available at ws://localhost:PORT/feed"
  }
}
```

## Fluxo de Dados Típico

1. **Conexão Inicial:**
   - Frontend conecta em `ws://localhost:4000/feed`
   - Servidor envia `welcome` com snapshot atual
   - Cliente recebe snapshot consolidado

2. **Atualização em Tempo Real:**
   - TV Feed Service envia novo tick
   - Backend atualiza snapshot local
   - WebSocket Server broadcast para todos os clientes
   - Frontend recebe `tick` e atualiza UI

3. **Reconexão Automática:**
   - Desconexão inesperada
   - Hook tenta reconectar com backoff exponencial
   - Máximo 10 tentativas

## Performance & Otimizações

### Filtro de Símbolos

Reduz tráfego de dados para apenas símbolos relevantes:

```typescript
setSymbolFilter(['BMFBOVESPA:WIN1!', 'BMFBOVESPA:WDO1!']);
```

### Heartbeat

Mantém conexão ativa a cada 15 segundos:
```typescript
setInterval(() => ws.send('ping'), 15000);
```

### Cache Local

Frontend mantém snapshot local em memória:
```typescript
const snapshot = useWebSocketFeed(...).snapshot;
```

## Troubleshooting

### Conexão recusada

```
Error: WebSocket connection refused at ws://127.0.0.1:8010/feed/ws
```

**Solução:** Certifique-se que o TV Feed Service está rodando na porta 8010.

### Dados não atualizando

1. Verificar se `isConnected` é `true`
2. Verificar logs do navegador (F12)
3. Verificar símbolos no filtro
4. Chamar `reconnect()`

### Alto uso de memória

1. Limitar número de símbolos com `setSymbolFilter`
2. Limpar snapshot periodicamente:
   ```typescript
   // No componente
   useEffect(() => {
     return () => {
       // Cleanup ao desmontar
     };
   }, []);
   ```

## Exemplos Avançados

### Componente com Gráfico em Tempo Real

```typescript
import { useWebSocketFeed } from '@/hooks/useWebSocketFeed';
import { LineChart, Line, XAxis, YAxis } from 'recharts';

export function LiveChart() {
  const { snapshot, lastTick } = useWebSocketFeed();
  const [chartData, setChartData] = useState<any[]>([]);

  useEffect(() => {
    if (lastTick) {
      setChartData(prev => [...prev.slice(-59), {
        time: new Date().getTime(),
        price: lastTick.tick.lp,
        symbol: lastTick.symbol
      }]);
    }
  }, [lastTick]);

  return (
    <LineChart width={800} height={400} data={chartData}>
      <XAxis dataKey="time" />
      <YAxis />
      <Line type="monotone" dataKey="price" stroke="#8884d8" />
    </LineChart>
  );
}
```

### Monitoramento de Threshold

```typescript
import { useWebSocketFeed } from '@/hooks/useWebSocketFeed';

export function PriceAlert() {
  const { lastTick } = useWebSocketFeed();
  const [alerts, setAlerts] = useState<string[]>([]);

  useEffect(() => {
    if (lastTick?.tick.lp > 133000) {
      setAlerts(prev => [...prev, `WIN acima de 133.000!`]);
    }
  }, [lastTick]);

  return (
    <div>
      {alerts.map((alert, i) => <div key={i}>{alert}</div>)}
    </div>
  );
}
```

## Performance Metrics

Exemplo de componente para monitorar performance:

```typescript
export function FeedStats() {
  const { stats, isConnected } = useWebSocketFeed();

  return (
    <div>
      <div>Status: {isConnected ? '🟢 Online' : '🔴 Offline'}</div>
      <div>Mensagens: {stats.messageCount}</div>
      <div>Símbolos: {stats.symbolCount}</div>
      <div>Uptime: {(stats.uptime / 1000).toFixed(0)}s</div>
    </div>
  );
}
```

## Checklist de Implementação

- [ ] TV Feed Service rodando em `127.0.0.1:8010`
- [ ] `.env.local` configurado com `TRADINGVIEW_FEED_HOST` e `TRADINGVIEW_FEED_PORT`
- [ ] Dependência `ws` instalada
- [ ] Backend iniciado com `npm run api`
- [ ] Frontend iniciado com `npm run dev`
- [ ] Hook `useWebSocketFeed` importado
- [ ] Filtro de símbolos configurado
- [ ] Teste com `npm run test:api`

## Próximos Passos

1. Integrar com sua watchlist específica
2. Criar componentes de visualização
3. Implementar alerts e notificações
4. Adicionar persistência de dados (banco de dados)
5. Implementar backups de conexão

## Suporte

Para problemas, consulte:
- `DEBUGGING.md` - Troubleshooting geral
- `API_DOCUMENTATION.md` - Referência de endpoints
- Logs do console (F12 no navegador)
- `server` folder para logs do backend
