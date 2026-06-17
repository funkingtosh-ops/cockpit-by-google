# Integração TradingView - Guia de Configuração

Este projeto está configurado para consumir dados em tempo real da sua watchlist do TradingView.

## Pré-requisitos

1. Uma conta ativa no TradingView
2. Uma API key do TradingView (obtida nas configurações da conta)
3. ID da watchlist que deseja monitorar (no seu caso: `60980871`)

## Configuração

### 1. Obter seu Token de Autenticação TradingView

1. Acesse [TradingView](https://www.tradingview.com)
2. Faça login em sua conta
3. Vá para **Configurações da Conta** → **API**
4. Gere um novo API token
5. Copie o token

### 2. Configurar Variáveis de Ambiente

1. Abra o arquivo `.env.local` na raiz do projeto
2. Substitua `your_tradingview_api_token_here` pelo seu token real:

```env
VITE_TRADINGVIEW_TOKEN="seu_token_real_aqui"
VITE_TRADINGVIEW_WATCHLIST_ID="60980871"
```

**Importante:** Nunca commite o arquivo `.env.local` com tokens reais no repositório!

### 3. Estrutura dos Arquivos

Os arquivos criados para a integração:

```
src/
├── services/
│   └── tradingview.ts          # Serviço principal de API
├── hooks/
│   └── useTradingView.ts       # Hook React para consumir dados
└── components/
    └── WatchlistPanel.tsx      # Componente de visualização
```

## Como Usar

### Usando o Hook `useTradingView`

```typescript
import { useTradingView } from '@/hooks/useTradingView';

function MyComponent() {
  const { data, isLoading, isConnected, error, refresh } = useTradingView(5000); // atualiza a cada 5s

  if (isLoading) return <div>Carregando...</div>;
  if (error) return <div>Erro: {error}</div>;

  return (
    <div>
      {data.items.map(item => (
        <div key={item.ticker}>
          {item.ticker}: {item.price} ({item.changePercent}%)
        </div>
      ))}
    </div>
  );
}
```

### Usando Diretamente o Serviço

```typescript
import { tradingViewService } from '@/services/tradingview';

// Fetch único
const data = await tradingViewService.fetchWatchlistData();

// Subscribe para atualizações em tempo real
const unsubscribe = tradingViewService.subscribeToUpdates((data) => {
  console.log('Novos dados:', data);
}, 5000); // intervalo em ms

// Desinscrever quando não precisar mais
unsubscribe();

// Buscar quote de um símbolo específico
const quote = await tradingViewService.getQuote('BBAS3');
```

### Usar o Componente `WatchlistPanel`

```typescript
import { WatchlistPanel } from '@/components/WatchlistPanel';

export function App() {
  return (
    <div>
      <WatchlistPanel />
    </div>
  );
}
```

## Dados Disponíveis

Cada item da watchlist contém:

```typescript
interface WatchlistItem {
  ticker: string;        // Símbolo (ex: "BBAS3")
  name: string;          // Nome completo
  price: number;         // Preço atual
  change: number;        // Mudança absoluta
  changePercent: number; // Mudança em percentual
  timestamp: number;     // Timestamp da atualização
}
```

## Intervalos de Atualização Recomendados

- **Dados em tempo real com muitas mudanças**: 1000ms (1s)
- **Monitoramento padrão**: 5000ms (5s) - padrão
- **Monitoramento leve**: 30000ms (30s)

## Solução de Problemas

### Erro: "TradingView API token not configured"
- Verifique se o `.env.local` possui a variável `VITE_TRADINGVIEW_TOKEN` corretamente definida
- Reinicie o servidor de desenvolvimento

### Erro: "HTTP Error: 401"
- Seu token expirou ou é inválido
- Gere um novo token nas configurações do TradingView

### Erro: "HTTP Error: 404"
- Verifique se o ID da watchlist está correto
- Certifique-se de que a watchlist é pública ou está associada à sua conta

### Dados não atualizam
- Verifique a conexão de internet
- Aumente o intervalo de atualização para evitar throttling da API
- Verifique os logs do navegador (F12 → Console)

## Limites da API

- **Rate limiting**: A maioria dos endpoints tem limite de 60 requisições por minuto
- **Histórico**: Dados históricos podem ter limitações dependendo do plano
- **WebSocket**: Para updates verdadeiramente em tempo real, considere usar WebSocket (futuro)

## Próximos Passos

1. Integrar dados da watchlist com análise técnica
2. Adicionar suporte a WebSocket para updates de verdade em tempo real
3. Implementar cache local com IndexedDB
4. Adicionar alertas baseados em preço

## Suporte

Para mais informações sobre a API do TradingView, acesse:
- [Documentação TradingView API](https://www.tradingview.com/api/)
- [SDK do TradingView](https://www.tradingview.com/charting_library/)
