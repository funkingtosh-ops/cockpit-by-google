# 🔍 Guia de Debugging - TradingView Integration

## Teste Rápido no Console

Para testar se tudo está funcionando, abra o console do navegador (F12) e execute:

```javascript
// Importar a função de teste
import { testTradingViewConnection } from './src/utils/testTradingView.ts'

// Executar testes
await testTradingViewConnection()
```

## Problemas Comuns e Soluções

### ❌ "Token not configured"

**Sintoma:** Console mostra `[v0] TradingView token not configured`

**Solução:**
1. Abra `.env.local` na raiz do projeto
2. Verifique se `VITE_TRADINGVIEW_TOKEN` está presente
3. Certifique-se de que não está vazio: `VITE_TRADINGVIEW_TOKEN="seu_token"`
4. Reinicie o servidor (`npm run dev` ou `Ctrl+C` → `npm run dev`)
5. Recarregue o navegador (F5)

### ❌ "HTTP Error: 401"

**Sintoma:** Erro 401 nas requisições

**Causa:** Token inválido ou expirado

**Solução:**
1. Acesse https://www.tradingview.com
2. Vá para Configurações → API
3. Gere um novo token
4. Atualize em `.env.local`
5. Reinicie o servidor

### ❌ "HTTP Error: 404"

**Sintoma:** Erro 404 ao buscar watchlist

**Causa:** ID da watchlist incorreto ou não acessível

**Solução:**
```javascript
// No console, verifique o ID:
console.log(import.meta.env.VITE_TRADINGVIEW_WATCHLIST_ID)

// Deve mostrar: "60980871"
```

Se mostrar `undefined`:
1. Abra `.env.local`
2. Adicione: `VITE_TRADINGVIEW_WATCHLIST_ID="60980871"`
3. Reinicie servidor

### ⚠️ Dados não carregam

**Checklist:**
1. ✅ Token está em `.env.local`?
2. ✅ Servidor foi reiniciado após mudar `.env.local`?
3. ✅ Navegador foi recarregado (F5)?
4. ✅ Sem erros no console (F12)?
5. ✅ Internet funciona normalmente?

**Testes:**
```javascript
// No console, teste manualmente:
import { tradingViewService } from './src/services/tradingview.ts'

// Teste 1: Dados da watchlist
const data = await tradingViewService.fetchWatchlistData()
console.log(data)

// Teste 2: Quote individual
const quote = await tradingViewService.getQuote('BBAS3')
console.log(quote)
```

## Monitorar em Tempo Real

```javascript
// No console:
import { monitorTradingView } from './src/utils/testTradingView.ts'

// Monitorar por 60 segundos
monitorTradingView(60)
```

Isso limpará o console e mostrará atualizações em tempo real.

## Exportar Dados

```javascript
// No console:
import { exportWatchlistToCSV } from './src/utils/testTradingView.ts'

exportWatchlistToCSV()
```

Isso baixará um arquivo CSV com todos os dados da watchlist.

## Verificar Variáveis de Ambiente

```javascript
// No console:
console.log('Token:', import.meta.env.VITE_TRADINGVIEW_TOKEN)
console.log('Watchlist ID:', import.meta.env.VITE_TRADINGVIEW_WATCHLIST_ID)
```

Ambas devem mostrar valores não-vazios.

## Logs Detalhados

Para ativar logs mais detalhados, modifique `src/services/tradingview.ts`:

```typescript
// Na classe TradingViewService, adicione após cada operação:
console.log('[v0] Função XYZ iniciada')
console.log('[v0] Resposta recebida:', response)
console.log('[v0] Dados transformados:', items)
```

## Performance

Para medir a velocidade de resposta:

```javascript
// No console:
async function measureSpeed() {
  const start = performance.now()
  const data = await tradingViewService.fetchWatchlistData()
  const duration = performance.now() - start
  
  console.log(`Requisição levou ${duration.toFixed(0)}ms`)
  console.log(`${data.items.length} itens carregados`)
}

measureSpeed()
```

**Tempo aceitável:** < 5 segundos
**Tempo bom:** < 2 segundos
**Muito lento:** > 10 segundos (verifique conexão)

## Problemas com Rate Limiting

Se você vir muitos erros 429 (Too Many Requests):

1. Aumente o intervalo de atualização:
```typescript
// Ao invés de 1000ms:
useTradingView(5000)  // 5 segundos
useTradingView(30000) // 30 segundos
```

2. Ou reduza o número de queries paralelas

## Estado da Conexão

```javascript
// No console, verifique o status:
const data = await tradingViewService.fetchWatchlistData()

if (data.status === 'connected') {
  console.log('✅ Conectado e funcionando')
} else if (data.status === 'error') {
  console.log('❌ Erro:', data.error)
} else if (data.status === 'disconnected') {
  console.log('⚠️  Desconectado')
}
```

## Certificado SSL/CORS

Se ver erro sobre CORS ou certificado:

1. Verifique se está em HTTPS (em produção)
2. Verifique se a API do TradingView permite requisições de seu domínio
3. Pode precisar de CORS proxy (discussão com backend)

## Reset Completo

Se nada funcionar, faça um reset:

1. Delete `.env.local`
2. Copie `.env.example` para `.env.local`
3. Adicione seu token real
4. Pare o servidor (`Ctrl+C`)
5. Delete `node_modules` e `dist` se existirem
6. Rode `npm install` (ou `pnpm install`)
7. Rode `npm run dev`
8. Recarregue navegador (F5) e teste

## Logs de Rede

Abra DevTools → Network → XHR/Fetch:

1. Procure por requisições para `tradingview.com`
2. Clique em uma requisição
3. Verifique:
   - **Status:** Deve ser 200
   - **Headers:** Authorization bearer token?
   - **Response:** JSON válido?

## Contato/Suporte

Se nada funcionar:

1. Verifique logs no console (F12)
2. Procure por mensagens `[v0]`
3. Tente `testTradingViewConnection()` 
4. Consulte `TRADINGVIEW_SETUP.md` para documentação completa
5. Verifique se o token é válido em https://www.tradingview.com

---

💡 **Dica:** Use `console.log('[v0] seu_debug_aqui')` para manter rastreável no código
