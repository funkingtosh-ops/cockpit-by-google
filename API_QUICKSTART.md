# TradingView API - Quick Start em 5 Minutos

## 1️⃣ Configuração Inicial (1 minuto)

Já feita! Seu `.env.local` já tem o token. Se precisar verificar:

```bash
echo $VITE_TRADINGVIEW_TOKEN
```

## 2️⃣ Iniciar os Servidores (1 minuto)

### Opção A: Ambos os servidores

```bash
npm run start
```

Isso inicia:
- **Frontend:** http://localhost:3000
- **API:** http://localhost:4000

### Opção B: Servidores separados

Terminal 1 - Frontend:
```bash
npm run dev
```

Terminal 2 - API:
```bash
npm run api
```

## 3️⃣ Testar a API (1 minuto)

Em outro terminal, execute os testes:

```bash
npm run test:api
```

Você verá um relatório com ✓ para cada teste que passou.

## 4️⃣ Usar no Frontend (2 minutos)

### Opção 1: Hook React (Recomendado)

```typescript
import { useTradingView } from '@/hooks/useTradingView';

export function MyPage() {
  const { items, isLoading, error, refresh } = useTradingView(5000);

  return (
    <div>
      <button onClick={refresh}>Atualizar</button>
      {items.map(item => (
        <div key={item.symbol}>
          {item.symbol}: ${item.price}
        </div>
      ))}
    </div>
  );
}
```

### Opção 2: HTTP Client Direto

```typescript
import { tradingViewHttpClient } from '@/api/tradingview-http-client';

// Get watchlist
const watchlist = await tradingViewHttpClient.getWatchlist('60980871');

// Get quote
const quote = await tradingViewHttpClient.getQuote('AAPL');

// Search
const results = await tradingViewHttpClient.searchSymbols('apple');
```

## Endpoints Principais

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/health` | Health check |
| GET | `/api/watchlist/:id` | Watchlist completa |
| GET | `/api/quote/:symbol` | Quote individual |
| GET | `/api/search?q=query` | Buscar símbolos |
| POST | `/api/quotes` | Múltiplos quotes |
| POST | `/api/subscribe/:id` | Começar polling |

## Testando com cURL

```bash
# Health check
curl http://localhost:4000/health

# Get watchlist
curl http://localhost:4000/api/watchlist/60980871

# Get quote
curl http://localhost:4000/api/quote/AAPL

# Search
curl "http://localhost:4000/api/search?q=apple"

# Multiple quotes
curl -X POST http://localhost:4000/api/quotes \
  -H "Content-Type: application/json" \
  -d '{"symbols": ["AAPL", "GOOGL"]}'
```

## Troubleshooting

### Erro: ECONNREFUSED (porta 4000)

**Problema:** API não está rodando

**Solução:**
```bash
npm run api
```

### Erro: VITE_TRADINGVIEW_TOKEN not set

**Problema:** Token não está configurado

**Solução:** Adicionar ao `.env.local`:
```env
VITE_TRADINGVIEW_TOKEN=seu_token_aqui
```

### Erro: Request timeout

**Problema:** Servidor demorando muito

**Solução:** Verificar conexão ou aumentar timeout:
```typescript
tradingViewHttpClient.setTimeout(20000);
```

## Próximos Passos

1. **Importar WatchlistPanel:** 
   ```tsx
   import { WatchlistPanel } from '@/components/WatchlistPanel';
   ```

2. **Customizar estilos:** Editar CSS do componente

3. **Adicionar funcionalidades:** Busca, alertas, filtros

4. **Deploy:** Usar scripts para produção

## Documentação Completa

- **API_DOCUMENTATION.md** - Referência de todos os endpoints
- **API_EXAMPLES.md** - Exemplos em cURL, JS, React, TypeScript
- **README_TRADINGVIEW.md** - Guia visual em português

## Verificação Rápida

```bash
# 1. API rodando?
curl http://localhost:4000/health

# 2. Token ok?
echo $VITE_TRADINGVIEW_TOKEN | wc -c  # Deve ter 900+ caracteres

# 3. Testes passando?
npm run test:api

# 4. Frontend carregando?
curl http://localhost:3000 -s | head -20
```

## Status Final

✅ API implementada  
✅ Frontend integrado  
✅ Testes prontos  
✅ Documentação completa  

**Pronto para usar!** 🚀
