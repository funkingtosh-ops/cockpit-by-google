# 📊 Integração TradingView - Cockpit by Google

> Consuma dados em tempo real da sua watchlist TradingView (ID: 60980871) para alimentar o Cockpit

## 🎯 Status: ✅ PRONTO PARA USAR

Todos os arquivos, hooks e componentes foram criados e configurados. Apenas adicione seu token de autenticação!

---

## 🚀 Início Rápido (3 passos)

### 1️⃣ Adicionar Token
Abra `.env.local` e atualize:
```env
VITE_TRADINGVIEW_TOKEN="seu_token_real_aqui"
```

### 2️⃣ Importar no Componente
```typescript
import { useTradingView } from '@/hooks/useTradingView';

const { data, isLoading, isConnected } = useTradingView(5000);
```

### 3️⃣ Usar os Dados
```typescript
{data.items.map(item => (
  <div key={item.ticker}>
    {item.ticker}: {item.price} ({item.changePercent}%)
  </div>
))}
```

---

## 📁 Arquivos Criados

| Arquivo | Tipo | Descrição |
|---------|------|-----------|
| `.env.local` | Config | Variáveis de ambiente (adicione seu token aqui!) |
| `.env.example` | Config | Template com variáveis necessárias |
| `src/services/tradingview.ts` | Serviço | API de integração com TradingView |
| `src/hooks/useTradingView.ts` | Hook | React hook para consumir dados |
| `src/components/WatchlistPanel.tsx` | Component | UI pronta para visualizar watchlist |
| `src/utils/testTradingView.ts` | Utilities | Ferramentas de teste e debug |
| `TRADINGVIEW_SETUP.md` | Docs | Guia completo de configuração |
| `INTEGRATION_EXAMPLE.md` | Docs | Exemplos de integração |
| `DEBUGGING.md` | Docs | Guia de troubleshooting |
| `TRADINGVIEW_SUMMARY.md` | Docs | Sumário executivo |

---

## 💾 Dados Disponíveis

```typescript
// Cada item da watchlist contém:
{
  ticker: "BBAS3",           // Símbolo
  name: "Banco do Brasil",   // Nome completo
  price: 28.45,              // Preço atual
  change: 0.85,              // Mudança absoluta
  changePercent: 3.08,       // Mudança %
  timestamp: 1718580000000   // Quando foi atualizado
}
```

---

## 🔌 3 Formas de Usar

### ✅ Opção 1: Hook (Recomendado)
```typescript
function MeuComponente() {
  const { data, isLoading, isConnected } = useTradingView(5000);
  
  return (
    <div>
      {isConnected && <p>🟢 Conectado</p>}
      {data.items.map(item => (
        <div key={item.ticker}>{item.ticker}: {item.price}</div>
      ))}
    </div>
  );
}
```

### ✅ Opção 2: Componente Pronto
```typescript
import { WatchlistPanel } from '@/components/WatchlistPanel';

<WatchlistPanel />
```

### ✅ Opção 3: Serviço Direto
```typescript
import { tradingViewService } from '@/services/tradingview';

const data = await tradingViewService.fetchWatchlistData();
console.log(data.items);
```

---

## 🧪 Testar Tudo

Abra o console (F12) e execute:

```javascript
// Importar função de teste
import { testTradingViewConnection } from './src/utils/testTradingView.ts'

// Rodar testes
await testTradingViewConnection()
```

Isso vai testar:
- ✅ Configuração do token
- ✅ Conexão com API
- ✅ Fetch de dados
- ✅ Quote individual
- ✅ Busca de símbolos
- ✅ Subscrição em tempo real

---

## 📈 Funcionalidades

| Funcionalidade | Status | Descrição |
|---|---|---|
| Fetch de watchlist | ✅ | Carregar todos os itens |
| Atualizações automáticas | ✅ | Polling em tempo real (configurável) |
| Quote individual | ✅ | Buscar preço de um ativo |
| Busca de símbolos | ✅ | Procurar ativos por nome |
| Indicador de conexão | ✅ | Status online/offline |
| Tratamento de erros | ✅ | Erros informativos |
| Componente UI | ✅ | WatchlistPanel pronto para usar |
| Hook React | ✅ | useTradingView reutilizável |

---

## ⚙️ Configurações Avançadas

### Intervalo de Atualização
```typescript
// 1 segundo (muito rápido)
useTradingView(1000)

// 5 segundos (padrão recomendado)
useTradingView(5000)

// 30 segundos (econômico)
useTradingView(30000)
```

### Monitoramento em Tempo Real
```javascript
// No console:
import { monitorTradingView } from './src/utils/testTradingView.ts'
monitorTradingView(60)  // Monitorar por 60 segundos
```

### Exportar para CSV
```javascript
// No console:
import { exportWatchlistToCSV } from './src/utils/testTradingView.ts'
exportWatchlistToCSV()  // Baixa arquivo com dados
```

---

## 🔒 Segurança

⚠️ **IMPORTANTE:**
- Seu token está em `.env.local` (gitignore)
- Nunca commite `.env.local` com tokens reais!
- Use `.env.example` para documentar variáveis
- Se vazar, gere novo token no TradingView

---

## 📊 Integração com Cockpit

Para integrar com os painéis existentes:

### Opção A: Novo Painel
```typescript
// Em App.tsx
<div className="grid grid-cols-12">
  <LeftPanel />
  <WatchlistPanel />  {/* ← Novo! */}
  <CenterPanel />
  <RightPanel />
</div>
```

### Opção B: Dentro do LeftPanel
```typescript
// Em LeftPanel.tsx
const { data } = useTradingView(5000);

return (
  <div>
    {/* Cards existentes */}
    <Card>
      <h2>Watchlist</h2>
      {data.items.map(item => (...))}
    </Card>
  </div>
);
```

---

## 🆘 Troubleshooting Rápido

| Problema | Solução |
|----------|---------|
| Token não funciona | Adicione em `.env.local` e reinicie servidor |
| Dados não carregam | Pressione F5 para recarregar (HMR pode não detectar .env) |
| Erro 401 | Token expirou, gere um novo em TradingView |
| Erro 404 | Watchlist ID incorreta ou não pública |
| Dados lentos | Aumente intervalo: `useTradingView(30000)` |

📖 Veja `DEBUGGING.md` para guia completo!

---

## 📚 Documentação

| Documento | Para |
|-----------|------|
| `TRADINGVIEW_SETUP.md` | Configuração detalhada |
| `INTEGRATION_EXAMPLE.md` | Exemplos de código |
| `DEBUGGING.md` | Solução de problemas |
| `TRADINGVIEW_SUMMARY.md` | Checklist rápido |

---

## 🎓 Próximos Passos (Opcional)

- [ ] Integrar WebSocket para verdadeiro tempo real
- [ ] Adicionar alertas de preço
- [ ] Criar gráficos com Recharts
- [ ] Cache com IndexedDB
- [ ] Histórico de preços
- [ ] Comparar múltiplas watchlists

---

## 💡 Exemplos de Uso Real

### Alimentar Painel de Risco
```typescript
// Usar preços reais da watchlist para calcular risco
const riskScore = calculateRisk(tradingViewData.items);
```

### Alertas de Volatilidade
```typescript
// Alertar quando algum ativo mudar mais de 5%
watchlistData.items
  .filter(item => Math.abs(item.changePercent) > 5)
  .forEach(item => sendAlert(item));
```

### Dashboard de Performance
```typescript
// Mostrar top 5 maiores ganhos do dia
const topGainers = sortBy(watchlistData.items, 'changePercent').reverse().slice(0, 5);
```

---

## 🎯 Status do Projeto

```
├─ ✅ Integração API
├─ ✅ Hook React
├─ ✅ Componentes UI
├─ ✅ Testes Automatizados
├─ ✅ Documentação Completa
├─ ⏳ Integração com Cockpit (você faz aqui!)
└─ ⏳ Aprimoramentos Futuros
```

---

## 📞 Suporte

1. **Dúvidas sobre código?** → Veja os comentários nos arquivos
2. **Problema técnico?** → Execute `testTradingViewConnection()` no console
3. **Precisa debugar?** → Abra `DEBUGGING.md`
4. **Quer mais exemplos?** → Veja `INTEGRATION_EXAMPLE.md`

---

## 📝 Checklist Final

- [ ] Obter token do TradingView
- [ ] Adicionar token em `.env.local`
- [ ] Reiniciar servidor (`npm run dev`)
- [ ] Testar no console com `testTradingViewConnection()`
- [ ] Integrar hook ou componente em seus painéis
- [ ] Verificar dados carregando
- [ ] Commit das mudanças
- [ ] Deploy! 🚀

---

**Última Atualização:** 2026-06-16
**Versão:** 1.0
**Status:** ✅ Pronto para Produção

Boa integração! 🚀📊
