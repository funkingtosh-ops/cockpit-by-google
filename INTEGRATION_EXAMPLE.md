# Exemplo de Integração da Watchlist TradingView

## Como Integrar o WatchlistPanel ao Layout Existente

### Opção 1: Adicionar como Novo Painel

Se quiser adicionar o `WatchlistPanel` como um novo painel no seu layout, você pode substituir ou complementar um dos painéis existentes.

#### No arquivo `src/App.tsx`:

```typescript
import { Header } from './components/Header';
import { LeftPanel } from './components/LeftPanel';
import { WatchlistPanel } from './components/WatchlistPanel';  // ← Adicionar este import
import { CenterPanel } from './components/CenterPanel';
import { RightPanel } from './components/RightPanel';
import { Footer } from './components/Footer';
import { mockData } from './data';

export default function App() {
  return (
    <div className="flex flex-col h-screen w-full font-sans overflow-hidden relative">
      <Header data={mockData} />
      <div className="flex-1 grid grid-cols-12 gap-2 p-2 min-h-0 relative z-10">
        <LeftPanel data={mockData} />
        <WatchlistPanel />                    {/* ← Adicionar aqui */}
        <CenterPanel data={mockData} />
        <RightPanel data={mockData} />
      </div>
      <Footer data={mockData} />
      
      {/* Cyberpunk Vignette/Glitch Overlay Indicator */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0)_0%,rgba(0,0,0,0.8)_100%)] z-0" />
    </div>
  );
}
```

### Opção 2: Integrar Dados no LeftPanel Existente

Se quiser integrar os dados da watchlist no `LeftPanel` existente:

#### No arquivo `src/components/LeftPanel.tsx`:

```typescript
import { Globe2, Users, ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';
import { Card, CardHeader, Badge } from './ui';
import { MarketData, Intensity, Impact } from '../types';
import { useTradingView } from '../hooks/useTradingView';  // ← Adicionar este import

// ... funções utilitárias existentes ...

export function LeftPanel({ data }: { data: MarketData }) {
  const { data: watchlistData, isLoading, isConnected } = useTradingView(5000);

  return (
    <div className="col-span-3 flex flex-col gap-2 h-full overflow-y-auto pr-1 custom-scrollbar">
      {/* Cards existentes */}
      <Card className="flex-[1.2]">
        {/* ... conteúdo existente ... */}
      </Card>

      <Card className="flex-1">
        {/* ... conteúdo existente ... */}
      </Card>

      {/* Novo card com watchlist */}
      <Card className="flex-1">
        <CardHeader 
          title="Watchlist TradingView" 
          description="Monitoramento em tempo real"
        />
        <div className="flex-1 overflow-y-auto">
          {watchlistData.items.map((item) => (
            <div
              key={item.ticker}
              className={`p-3 border-b border-slate-800/50 last:border-0 flex justify-between items-center hover:bg-slate-900/50 transition-colors`}
            >
              <div>
                <p className="font-bold text-sm text-slate-200">{item.ticker}</p>
                <p className="text-xs text-slate-500">{item.name}</p>
              </div>
              <div className="text-right">
                <p className="font-mono text-sm text-slate-100">{item.price.toFixed(2)}</p>
                <p className={`text-xs font-bold ${item.changePercent >= 0 ? 'text-cyan-400' : 'text-fuchsia-400'}`}>
                  {item.changePercent >= 0 ? '+' : ''}{item.changePercent.toFixed(2)}%
                </p>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
```

### Opção 3: Usar o Hook com seus próprios Componentes

Se quiser customizar completamente a aparência:

```typescript
import { useTradingView } from '@/hooks/useTradingView';

export function MyCustomWatchlist() {
  const { data, isLoading, isConnected, error } = useTradingView(5000);

  if (error) {
    return <div>Erro ao conectar: {error}</div>;
  }

  return (
    <div className="watchlist-container">
      <h2>Minha Watchlist {isConnected ? '🟢' : '🔴'}</h2>
      <table>
        <thead>
          <tr>
            <th>Ticker</th>
            <th>Preço</th>
            <th>Mudança</th>
          </tr>
        </thead>
        <tbody>
          {data.items.map(item => (
            <tr key={item.ticker}>
              <td>{item.ticker}</td>
              <td>{item.price.toFixed(2)}</td>
              <td className={item.changePercent >= 0 ? 'green' : 'red'}>
                {item.changePercent.toFixed(2)}%
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

## Estrutura de Dados da Watchlist

```typescript
interface WatchlistData {
  watchlistId: string;      // ID da watchlist (60980871)
  items: WatchlistItem[];   // Array de itens
  lastUpdate: number;       // Timestamp da última atualização
  status: 'connected' | 'disconnected' | 'error';
  error?: string;
}

interface WatchlistItem {
  ticker: string;        // Ex: "BBAS3"
  name: string;          // Nome completo do ativo
  price: number;         // Preço atual
  change: number;        // Mudança absoluta
  changePercent: number; // Mudança percentual
  timestamp: number;     // Quando o dado foi atualizado
}
```

## Usando o Serviço Diretamente

Para mais controle, acesse o serviço diretamente:

```typescript
import { tradingViewService } from '@/services/tradingview';

// Fetch único
async function getLatestData() {
  const data = await tradingViewService.fetchWatchlistData();
  console.log('Dados atualizados:', data);
}

// Monitoramento contínuo
function startMonitoring() {
  const unsubscribe = tradingViewService.subscribeToUpdates(
    (data) => {
      console.log('Nova atualização:', data);
      // Faça algo com os dados
    },
    3000 // atualizar a cada 3 segundos
  );

  // Parar monitoramento quando não precisar mais
  return () => unsubscribe();
}

// Buscar um ticker específico
async function getPriceQuote(symbol: string) {
  const quote = await tradingViewService.getQuote(symbol);
  if (quote) {
    console.log(`${symbol}: R$ ${quote.price}`);
  }
}
```

## Customização de Estilos

O `WatchlistPanel` usa Tailwind CSS e classes customizadas. Para ajustar os estilos:

1. **Cores**: Mude as classes `text-cyan-400`, `text-red-500`, etc.
2. **Tamanho**: Ajuste o tamanho do container (ex: `col-span-2` em grid)
3. **Tipografia**: Modifique `font-bold`, `text-sm`, etc.
4. **Borders**: Customize `border-cyan-500/30`, etc.

Exemplo de customização:

```typescript
// Em WatchlistPanel.tsx, mude este trecho:
<div className="px-4 py-3 border-b border-cyan-500/20 flex items-center justify-between">
  {/* Mude as cores de border e bg conforme desejado */}
</div>
```

## Performance e Otimizações

1. **Intervalos de atualização**: Use 30000ms (30s) para economizar bandwidth
2. **Limite de itens**: Implemente paginação se tiver muitos ativos
3. **Caching**: O serviço pode ser estendido para usar IndexedDB
4. **WebSocket**: Para verdadeiro tempo real, implemente WebSocket no futuro

## Próximas Etapas

1. ✅ Integração com API REST do TradingView
2. ⏳ Implementar WebSocket para updates de verdade em tempo real
3. ⏳ Adicionar alertas de preço
4. ⏳ Persistência de dados com IndexedDB
5. ⏳ Gráficos em tempo real com Recharts
