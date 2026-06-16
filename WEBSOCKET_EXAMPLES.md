# Exemplos de Integração WebSocket Feed

## Exemplo 1: Componente Básico de Watchlist

```tsx
import React, { useEffect } from 'react';
import { useWebSocketFeed } from '@/hooks/useWebSocketFeed';

export function LiveWatchlist() {
  const {
    isConnected,
    isConnecting,
    snapshot,
    error,
    setSymbolFilter,
    reconnect
  } = useWebSocketFeed('ws://localhost:4000/feed', true);

  // Configurar filtro de símbolos
  useEffect(() => {
    if (isConnected) {
      setSymbolFilter([
        'BMFBOVESPA:WIN1!',
        'BMFBOVESPA:WDO1!',
        'BMFBOVESPA:IBOV'
      ]);
    }
  }, [isConnected, setSymbolFilter]);

  if (isConnecting) {
    return <div>Conectando ao feed...</div>;
  }

  if (error) {
    return (
      <div>
        <div>Erro: {error}</div>
        <button onClick={reconnect}>Reconectar</button>
      </div>
    );
  }

  return (
    <div className="p-4">
      <div className={`mb-4 ${isConnected ? 'text-green-600' : 'text-red-600'}`}>
        {isConnected ? '🟢 Conectado' : '🔴 Desconectado'}
      </div>

      {snapshot?.symbols ? (
        <table className="w-full">
          <thead>
            <tr>
              <th>Símbolo</th>
              <th>Preço</th>
              <th>Variação</th>
              <th>%</th>
              <th>Bid/Ask</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(snapshot.symbols).map(([symbol, tick]) => (
              <tr key={symbol}>
                <td className="font-bold">{symbol}</td>
                <td>{tick.lp.toFixed(2)}</td>
                <td className={tick.ch >= 0 ? 'text-green-600' : 'text-red-600'}>
                  {tick.ch.toFixed(2)}
                </td>
                <td className={tick.chp >= 0 ? 'text-green-600' : 'text-red-600'}>
                  {tick.chp.toFixed(2)}%
                </td>
                <td>{tick.bid.toFixed(2)} / {tick.ask.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div>Aguardando dados...</div>
      )}
    </div>
  );
}
```

## Exemplo 2: Monitoramento de Preço com Alerts

```tsx
import React, { useEffect, useState } from 'react';
import { useWebSocketFeed } from '@/hooks/useWebSocketFeed';

interface Alert {
  id: string;
  symbol: string;
  type: 'high' | 'low' | 'change';
  value: number;
  triggered: boolean;
  timestamp: number;
}

export function PriceMonitor() {
  const { lastTick, snapshot, setSymbolFilter } = useWebSocketFeed();
  const [alerts, setAlerts] = useState<Alert[]>([
    { id: '1', symbol: 'BMFBOVESPA:WIN1!', type: 'high', value: 133000, triggered: false, timestamp: 0 },
    { id: '2', symbol: 'BMFBOVESPA:WDO1!', type: 'low', value: 5, triggered: false, timestamp: 0 }
  ]);

  useEffect(() => {
    setSymbolFilter(alerts.map(a => a.symbol));
  }, [setSymbolFilter, alerts]);

  useEffect(() => {
    if (!lastTick) return;

    setAlerts(prev => prev.map(alert => {
      const tick = snapshot?.symbols[lastTick.symbol];
      if (!tick) return alert;

      let triggered = alert.triggered;

      switch (alert.type) {
        case 'high':
          triggered = tick.lp > alert.value;
          break;
        case 'low':
          triggered = tick.lp < alert.value;
          break;
        case 'change':
          triggered = Math.abs(tick.chp) > alert.value;
          break;
      }

      if (triggered && !alert.triggered) {
        console.log(`ALERTA: ${alert.symbol} atingiu ${alert.value}`);
        // Notificar usuário
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification('Preço Alert', {
            body: `${alert.symbol} atingiu ${alert.value}`
          });
        }
      }

      return { ...alert, triggered, timestamp: triggered ? Date.now() : alert.timestamp };
    }));
  }, [lastTick, snapshot]);

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Monitoramento de Preços</h2>
      <div className="space-y-2">
        {alerts.map(alert => (
          <div
            key={alert.id}
            className={`p-3 rounded ${alert.triggered ? 'bg-red-100' : 'bg-gray-100'}`}
          >
            <div className="font-bold">{alert.symbol}</div>
            <div>
              {alert.type === 'high' && `Acima de ${alert.value}`}
              {alert.type === 'low' && `Abaixo de ${alert.value}`}
              {alert.type === 'change' && `Variação > ${alert.value}%`}
            </div>
            {alert.triggered && (
              <div className="text-red-600 font-bold">🚨 ACIONADO</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
```

## Exemplo 3: Gráfico em Tempo Real com Recharts

```tsx
import React, { useEffect, useState } from 'react';
import { useWebSocketFeed } from '@/hooks/useWebSocketFeed';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

interface ChartPoint {
  time: number;
  timestamp: string;
  win: number | null;
  wdo: number | null;
}

export function LiveChart() {
  const { lastTick, setSymbolFilter } = useWebSocketFeed();
  const [chartData, setChartData] = useState<ChartPoint[]>([]);

  useEffect(() => {
    setSymbolFilter(['BMFBOVESPA:WIN1!', 'BMFBOVESPA:WDO1!']);
  }, [setSymbolFilter]);

  useEffect(() => {
    if (!lastTick) return;

    setChartData(prev => {
      const now = Date.now();
      const last = prev[prev.length - 1];

      // Só adiciona novo ponto se passou pelo menos 1 segundo
      if (last && now - last.time < 1000) {
        return prev.map(point =>
          point.time === last.time
            ? {
                ...point,
                [lastTick.symbol === 'BMFBOVESPA:WIN1!' ? 'win' : 'wdo']: lastTick.tick.lp
              }
            : point
        );
      }

      // Novo ponto
      const newPoint: ChartPoint = {
        time: now,
        timestamp: new Date(now).toLocaleTimeString(),
        win: lastTick.symbol === 'BMFBOVESPA:WIN1!' ? lastTick.tick.lp : null,
        wdo: lastTick.symbol === 'BMFBOVESPA:WDO1!' ? lastTick.tick.lp : null
      };

      return [...prev.slice(-119), newPoint]; // Manter últimos 120 pontos
    });
  }, [lastTick]);

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Gráfico em Tempo Real</h2>
      <LineChart width={1000} height={400} data={chartData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="timestamp" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Line type="monotone" dataKey="win" stroke="#8884d8" dot={false} />
        <Line type="monotone" dataKey="wdo" stroke="#82ca9d" dot={false} />
      </LineChart>
    </div>
  );
}
```

## Exemplo 4: Dashboard com Múltiplas Métricas

```tsx
import React, { useEffect, useState } from 'react';
import { useWebSocketFeed } from '@/hooks/useWebSocketFeed';

interface Metric {
  symbol: string;
  uptime: number;
  ticks: number;
  avgChange: number;
  maxHigh: number;
  minLow: number;
}

export function MetricsDashboard() {
  const { snapshot, stats, isConnected } = useWebSocketFeed();
  const [metrics, setMetrics] = useState<Record<string, Metric>>({});

  useEffect(() => {
    if (!snapshot) return;

    setMetrics(prev => {
      const newMetrics = { ...prev };

      Object.entries(snapshot.symbols).forEach(([symbol, tick]) => {
        const existing = newMetrics[symbol];

        newMetrics[symbol] = {
          symbol,
          uptime: stats.uptime,
          ticks: (existing?.ticks || 0) + 1,
          avgChange: existing
            ? (existing.avgChange + tick.chp) / 2
            : tick.chp,
          maxHigh: Math.max(existing?.maxHigh || 0, tick.high_price),
          minLow: existing
            ? Math.min(existing.minLow, tick.low_price)
            : tick.low_price
        };
      });

      return newMetrics;
    });
  }, [snapshot, stats]);

  return (
    <div className="p-4">
      <div className="mb-6 p-4 bg-gray-100 rounded">
        <h3 className="font-bold mb-2">Sistema</h3>
        <div>Status: {isConnected ? '✅ Online' : '❌ Offline'}</div>
        <div>Mensagens: {stats.messageCount}</div>
        <div>Símbolos: {stats.symbolCount}</div>
        <div>Uptime: {(stats.uptime / 1000).toFixed(0)}s</div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {Object.entries(metrics).map(([symbol, metric]) => (
          <div key={symbol} className="p-4 border rounded">
            <h4 className="font-bold mb-2">{symbol}</h4>
            <div className="text-sm space-y-1">
              <div>Ticks: {metric.ticks}</div>
              <div>Variação Média: {metric.avgChange.toFixed(2)}%</div>
              <div>Alta: {metric.maxHigh.toFixed(2)}</div>
              <div>Baixa: {metric.minLow.toFixed(2)}</div>
              <div>Range: {(metric.maxHigh - metric.minLow).toFixed(2)}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
```

## Exemplo 5: Sincronização Porta Streaming

```tsx
import React, { useEffect, useState } from 'react';
import { useWebSocketFeed } from '@/hooks/useWebSocketFeed';

export function PortfolioValue() {
  const { snapshot } = useWebSocketFeed();
  const [portfolio] = useState({
    WIN: 10, // 10 contratos
    WDO: 5,   // 5 contratos
    IBOV: 100 // 100 ações (teoricamente)
  });

  const calculateValue = () => {
    if (!snapshot) return null;

    const winTick = snapshot.symbols['BMFBOVESPA:WIN1!'];
    const wdoTick = snapshot.symbols['BMFBOVESPA:WDO1!'];
    const ibovTick = snapshot.symbols['BMFBOVESPA:IBOV'];

    const winValue = winTick ? portfolio.WIN * winTick.lp : 0;
    const wdoValue = wdoTick ? portfolio.WDO * wdoTick.lp : 0;
    const ibovValue = ibovTick ? portfolio.IBOV * (ibovTick.lp / 100) : 0; // IBOV é índice

    return {
      win: winValue,
      wdo: wdoValue,
      ibov: ibovValue,
      total: winValue + wdoValue + ibovValue
    };
  };

  const value = calculateValue();

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Valor da Carteira</h2>
      {value && (
        <div className="space-y-2">
          <div className="p-3 border rounded">
            <div>WIN: {portfolio.WIN} contratos</div>
            <div className="text-lg font-bold">R$ {value.win.toFixed(2)}</div>
          </div>
          <div className="p-3 border rounded">
            <div>WDO: {portfolio.WDO} contratos</div>
            <div className="text-lg font-bold">R$ {value.wdo.toFixed(2)}</div>
          </div>
          <div className="p-3 border rounded">
            <div>IBOV: {portfolio.IBOV} índice</div>
            <div className="text-lg font-bold">R$ {value.ibov.toFixed(2)}</div>
          </div>
          <div className="p-4 bg-blue-100 rounded font-bold text-lg">
            Total: R$ {value.total.toFixed(2)}
          </div>
        </div>
      )}
    </div>
  );
}
```

## Integração no App Principal

```tsx
// App.tsx
import React from 'react';
import { LiveWatchlist } from '@/components/LiveWatchlist';
import { PriceMonitor } from '@/components/PriceMonitor';
import { LiveChart } from '@/components/LiveChart';
import { MetricsDashboard } from '@/components/MetricsDashboard';
import { PortfolioValue } from '@/components/PortfolioValue';

export default function App() {
  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">Dashboard de Trading</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <LiveWatchlist />
        <MetricsDashboard />
      </div>

      <div className="mb-6">
        <LiveChart />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <PriceMonitor />
        <PortfolioValue />
      </div>
    </div>
  );
}
```

## Testes Manuais

### Via curl
```bash
# Health check
curl http://localhost:4000/feed/health

# Watchlist
curl http://localhost:4000/api/watchlist/60980871
```

### Via WebSocket (Node.js)
```javascript
const ws = new WebSocket('ws://localhost:4000/feed');

ws.onopen = () => {
  console.log('Conectado');
  ws.send(JSON.stringify({ type: 'filter', symbols: ['BMFBOVESPA:WIN1!'] }));
};

ws.onmessage = (event) => {
  const msg = JSON.parse(event.data);
  console.log('Recebido:', msg);
};
```

### Via Browser Console
```javascript
const ws = new WebSocket('ws://localhost:4000/feed');
ws.onmessage = (e) => console.log(JSON.parse(e.data));
```

## Performance Tips

1. **Filtrar símbolos**: Use `setSymbolFilter()` para reduzir tráfego
2. **Desmontar corretamente**: O hook lida com cleanup automaticamente
3. **Limitar histórico**: O hook mantém apenas últimas 120 atualizações
4. **Debounce**: Para atualizações frequentes de UI
5. **Memoização**: Use `React.memo()` para componentes de lista

## Troubleshooting

| Problema | Solução |
|----------|---------|
| WebSocket falha em conectar | Verificar se backend está rodando em 4000 |
| Dados não atualizam | Verificar se `isConnected` é true, testar filtro |
| Alto uso de CPU | Limitar número de símbolos, aumentar intervalo |
| Desconexões frequentes | Aumentar `reconnectInterval`, verificar rede |
