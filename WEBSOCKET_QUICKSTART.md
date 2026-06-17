# WebSocket Feed - Quick Start (5 minutos)

## Pré-requisitos

✅ Node.js instalado  
✅ TV Feed Service rodando em `ws://127.0.0.1:8010`  
✅ Token TradingView configurado em `.env.local`

## 1. Iniciar os Servidores (30 segundos)

```bash
npm run start
```

Resultado esperado:
```
✓ Frontend em http://localhost:3000
✓ Backend em http://localhost:4000
✓ WebSocket em ws://localhost:4000/feed
✓ Feed conectado ao TV Feed Service
```

## 2. Usar no React (2 minutos)

### Exemplo Básico

```tsx
import { useWebSocketFeed } from '@/hooks/useWebSocketFeed';

export function MyComponent() {
  const { isConnected, snapshot } = useWebSocketFeed();

  return (
    <div>
      Status: {isConnected ? '🟢 Online' : '🔴 Offline'}
      {snapshot?.symbols && Object.entries(snapshot.symbols).map(([symbol, tick]) => (
        <div key={symbol}>{symbol}: R$ {tick.lp}</div>
      ))}
    </div>
  );
}
```

### Com Filtro de Símbolos

```tsx
import { useEffect } from 'react';
import { useWebSocketFeed } from '@/hooks/useWebSocketFeed';

export function FilteredWatchlist() {
  const { snapshot, setSymbolFilter } = useWebSocketFeed();

  useEffect(() => {
    // Só receber esses símbolos
    setSymbolFilter([
      'BMFBOVESPA:WIN1!',
      'BMFBOVESPA:WDO1!',
      'BMFBOVESPA:IBOV'
    ]);
  }, [setSymbolFilter]);

  return (
    <div>
      {snapshot?.symbols && Object.entries(snapshot.symbols).map(([symbol, tick]) => (
        <div key={symbol}>
          <strong>{symbol}</strong>: 
          <span>{tick.lp.toFixed(2)}</span> 
          <span style={{ color: tick.chp >= 0 ? 'green' : 'red' }}>
            ({tick.chp.toFixed(2)}%)
          </span>
        </div>
      ))}
    </div>
  );
}
```

## 3. Testar (1 minuto)

### Via Browser Console

```javascript
const ws = new WebSocket('ws://localhost:4000/feed');
ws.onmessage = (e) => {
  const msg = JSON.parse(e.data);
  console.log(msg.type, msg.data);
};
```

### Via curl

```bash
curl http://localhost:4000/health
curl http://localhost:4000/feed/health
curl http://localhost:4000/api/quote/BMFBOVESPA:WIN1!
```

### Via API

```typescript
import { useWebSocketFeed } from '@/hooks/useWebSocketFeed';

const { 
  isConnected,
  snapshot,
  lastTick,
  error,
  setSymbolFilter,
  reconnect,
  stats
} = useWebSocketFeed();

// Todos esses estão disponíveis
console.log(isConnected);      // boolean
console.log(snapshot);          // FeedSnapshot | null
console.log(lastTick);          // { symbol, tick } | null
console.log(error);             // string | null
console.log(stats);             // { messageCount, symbolCount, uptime }
```

## Estrutura de Dados

### Snapshot

```typescript
{
  symbols: {
    'BMFBOVESPA:WIN1!': {
      symbol: 'BMFBOVESPA:WIN1!',
      lp: 132450.0,        // last price
      ch: 120.0,           // change
      chp: 0.09,           // change percent
      volume: 123456,
      open_price: 132000.0,
      high_price: 132800.0,
      low_price: 131900.0,
      prev_close_price: 132330.0,
      rtc: 132450.0,
      bid: 132445.0,
      ask: 132455.0,
      updated_at: "2026-04-28T14:40:22.123456+00:00"
    }
  },
  lastUpdate: 1714324822123,
  totalTicks: 5423
}
```

## Ativos Mais Usados

| Símbolo | Descrição |
|---------|-----------|
| `BMFBOVESPA:WIN1!` | Índice Futuro Mini |
| `BMFBOVESPA:WDO1!` | Dólar Futuro Mini |
| `BMFBOVESPA:IBOV` | Índice Bovespa |
| `FX_IDC:USDBRL` | Dólar/Real |
| `EASYMARKETS:XAUUSD` | Ouro |
| `NYSE:PBR` | Petrobras ADR |
| `CBOE:VIX` | Índice de Volatilidade |

[Ver todos os 37 ativos](WEBSOCKET_FEED_INTEGRATION.md#ativos-disponíveis)

## Troubleshooting Rápido

| Problema | Solução |
|----------|---------|
| `Connection refused` | TV Feed Service não está em 8010 |
| `isConnected` é false | Backend não está rodando em 4000 |
| Dados não atualizam | Verificar `setSymbolFilter`, testar filtro |
| Muitos eventos | Aumentar delay ou limitar símbolos |
| Desconecta frequente | Aumentar `reconnectInterval` |

## Exemplos Adicionais

### Tabela com Ticks

```tsx
<table>
  <thead>
    <tr>
      <th>Símbolo</th>
      <th>Preço</th>
      <th>Variação</th>
      <th>%</th>
    </tr>
  </thead>
  <tbody>
    {snapshot?.symbols && Object.entries(snapshot.symbols).map(([symbol, tick]) => (
      <tr key={symbol}>
        <td>{symbol}</td>
        <td>{tick.lp.toFixed(2)}</td>
        <td className={tick.ch >= 0 ? 'positive' : 'negative'}>
          {tick.ch.toFixed(2)}
        </td>
        <td className={tick.chp >= 0 ? 'positive' : 'negative'}>
          {tick.chp.toFixed(2)}%
        </td>
      </tr>
    ))}
  </tbody>
</table>
```

### Card com Métrica

```tsx
{snapshot?.symbols['BMFBOVESPA:WIN1!'] && (() => {
  const tick = snapshot.symbols['BMFBOVESPA:WIN1!'];
  return (
    <div className="card">
      <h3>WIN1</h3>
      <div className="price">{tick.lp.toFixed(2)}</div>
      <div className="change">{tick.chp.toFixed(2)}%</div>
      <div className="range">
        Alta: {tick.high_price.toFixed(2)}
        Baixa: {tick.low_price.toFixed(2)}
      </div>
    </div>
  );
})()}
```

### Status Indicator

```tsx
<div className={`status ${isConnected ? 'online' : 'offline'}`}>
  {isConnected ? (
    <>
      <span className="dot online"></span>
      <span>Conectado ({stats.messageCount} msgs)</span>
    </>
  ) : (
    <>
      <span className="dot offline"></span>
      <span>Desconectado</span>
      <button onClick={reconnect}>Reconectar</button>
    </>
  )}
</div>
```

## Documentação Completa

- [WEBSOCKET_FEED_INTEGRATION.md](WEBSOCKET_FEED_INTEGRATION.md) - Guia técnico completo
- [WEBSOCKET_EXAMPLES.md](WEBSOCKET_EXAMPLES.md) - 5 exemplos avançados
- [WEBSOCKET_SUMMARY.md](WEBSOCKET_SUMMARY.md) - Resumo executivo

## Próximos Passos

1. ✅ Copiar `useWebSocketFeed` para seu componente
2. ✅ Aplicar filtro de símbolos
3. ✅ Customizar UI conforme necessário
4. ✅ Adicionar alertas/notificações
5. ✅ Integrar com banco de dados

## Checklist

- [ ] TV Feed Service rodando em 8010
- [ ] Backend iniciado (`npm run api`)
- [ ] Frontend iniciado (`npm run dev`)
- [ ] Browser console sem erros
- [ ] Dados atualizando em tempo real
- [ ] Filtro de símbolos funcionando
- [ ] Status indicator mostrando conexão

## Suporte

Problemas? Consulte:
1. [WEBSOCKET_FEED_INTEGRATION.md#troubleshooting](WEBSOCKET_FEED_INTEGRATION.md#troubleshooting)
2. Browser Console (F12)
3. Logs do terminal do backend
4. `test:api` script para validar

---

**Tudo pronto!** 🚀 Agora é só integrar nos seus componentes.
