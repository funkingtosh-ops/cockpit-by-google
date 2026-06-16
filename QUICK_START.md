# ⚡ Quick Start - TradingView Integration

> Comece em 5 minutos!

---

## 🎯 Seu Token TradingView

Você precisa de:
```
Variável: VITE_TRADINGVIEW_TOKEN
Valor: seu_token_aqui
Watchlist: 60980871 (já configurada)
```

**Como obter:**
1. https://www.tradingview.com
2. Configurações → API
3. Gere um token
4. Copie

---

## 📝 Configurar (2 minutos)

### 1. Adicione seu token
Abra `.env.local`:
```env
VITE_TRADINGVIEW_TOKEN="seu_token_real_aqui"
```

### 2. Reinicie servidor
```bash
# Ctrl+C para parar
# Ou feche e rode novamente:
npm run dev
```

### 3. Recarregue navegador
```
F5 ou Cmd+R
```

✅ Pronto! Configurado.

---

## 🚀 Usar em 30 Segundos

### No seu componente:
```tsx
import { useTradingView } from '@/hooks/useTradingView';

export function MeuComponente() {
  const { data, isConnected } = useTradingView(5000);

  return (
    <div>
      {isConnected && <p>🟢 Ativo</p>}
      {data.items.map(item => (
        <div key={item.ticker}>
          {item.ticker}: R$ {item.price.toFixed(2)}
        </div>
      ))}
    </div>
  );
}
```

Done! ✅

---

## 📊 Componente Pronto

Se quiser um componente já bonito:
```tsx
import { WatchlistPanel } from '@/components/WatchlistPanel';

<WatchlistPanel />
```

---

## 🧪 Testar Tudo (1 minuto)

Console do navegador (F12):
```javascript
import { testTradingViewConnection } from './src/utils/testTradingView.ts'
await testTradingViewConnection()
```

Você verá:
- ✅ Token configurado
- ✅ API respondendo
- ✅ Dados carregando
- ✅ 5 itens da watchlist

---

## 📚 Arquivos Importantes

| Arquivo | Abrir para... |
|---------|---|
| `.env.local` | Adicionar seu token |
| `src/hooks/useTradingView.ts` | Usar nos componentes |
| `src/components/WatchlistPanel.tsx` | Componente pronto |
| `DEBUGGING.md` | Se der erro |
| `README_TRADINGVIEW.md` | Documentação completa |

---

## 🆘 SOS - Algo Não Funciona?

### Erro "Token not configured"
```
Solução: Adicione VITE_TRADINGVIEW_TOKEN em .env.local
```

### Dados não carregam
```
Solução: 
1. F5 para recarregar
2. Ctrl+C (parar) → npm run dev (reiniciar)
3. F12 → Console → procure por [v0]
```

### Erro 401 (Não autorizado)
```
Solução: Token expirou, gere um novo em TradingView
```

### Mais erros?
```
Veja DEBUGGING.md para troubleshooting completo
```

---

## 🎓 Próxima Etapa

Integre nos seus painéis:

### Opção 1: Novo Painel (Fácil)
```tsx
// Em App.tsx
<WatchlistPanel />
```

### Opção 2: Dentro de um Painel Existente
```tsx
// Em LeftPanel.tsx (ou outro)
const { data } = useTradingView(5000);
// Use data.items aqui
```

---

## 📞 Referência Rápida

```typescript
// Importar hook
import { useTradingView } from '@/hooks/useTradingView';

// Usar
const { 
  data,          // Dados: { items, status, lastUpdate, watchlistId }
  isLoading,     // boolean
  isConnected,   // boolean
  error,         // string | undefined
  refresh        // função para atualizar manual
} = useTradingView(5000);  // ms entre atualizações

// Dados
data.items.map(item => ({
  ticker: "BBAS3",
  name: "Banco do Brasil",
  price: 28.45,
  change: 0.85,
  changePercent: 3.08,
  timestamp: 1234567890
}))
```

---

## ✅ Checklist de Conclusão

- [ ] Token adicionado em `.env.local`
- [ ] Servidor reiniciado
- [ ] Navegador recarregado
- [ ] Teste `testTradingViewConnection()` passou
- [ ] Componente integrado nos painéis
- [ ] Dados aparecem na tela
- [ ] Atualiza a cada 5 segundos
- [ ] Nenhum erro no console

---

## 🎉 Feito!

Sua integração TradingView está:
- ✅ Configurada
- ✅ Testada
- ✅ Pronta para uso
- ✅ Com documentação completa

**Próxima:** Integre nos painéis do Cockpit!

---

**Tempo total:** ~5-10 minutos ⏱️
**Dificuldade:** Fácil ⭐

Boa integração! 🚀
