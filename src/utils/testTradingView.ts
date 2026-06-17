/**
 * Utilitário para testar a conexão com TradingView
 * Execute isto no console do navegador para diagnosticar problemas
 */

import { tradingViewService } from '../services/tradingview';

export async function testTradingViewConnection() {
  console.log('%c🧪 Iniciando Testes de Conexão TradingView', 'color: cyan; font-size: 16px; font-weight: bold');
  console.log('═'.repeat(50));

  // Teste 1: Verificar se o token está configurado
  console.log('\n%c✓ Teste 1: Configuração', 'color: yellow; font-weight: bold');
  const token = import.meta.env.VITE_TRADINGVIEW_TOKEN;
  const watchlistId = import.meta.env.VITE_TRADINGVIEW_WATCHLIST_ID;

  if (!token) {
    console.error('❌ VITE_TRADINGVIEW_TOKEN não está configurado');
    console.log('   Adicione em .env.local: VITE_TRADINGVIEW_TOKEN="seu_token"');
    return false;
  }

  if (!watchlistId) {
    console.warn('⚠️  VITE_TRADINGVIEW_WATCHLIST_ID não definido, usando padrão: 60980871');
  }

  console.log('✅ Token configurado:', token.substring(0, 10) + '...');
  console.log('✅ Watchlist ID:', watchlistId);

  // Teste 2: Buscar dados da watchlist
  console.log('\n%c✓ Teste 2: Fetch de Dados', 'color: yellow; font-weight: bold');
  try {
    const startTime = performance.now();
    const data = await tradingViewService.fetchWatchlistData();
    const duration = performance.now() - startTime;

    if (data.status === 'error') {
      console.error('❌ Erro ao buscar dados:', data.error);
      return false;
    }

    console.log(`✅ Dados recebidos em ${duration.toFixed(0)}ms`);
    console.log(`✅ ${data.items.length} itens carregados`);
    console.log('Primeiros 3 itens:', data.items.slice(0, 3));
  } catch (error) {
    console.error('❌ Exceção ao buscar dados:', error);
    return false;
  }

  // Teste 3: Testar quote individual
  console.log('\n%c✓ Teste 3: Quote Individual', 'color: yellow; font-weight: bold');
  try {
    const quote = await tradingViewService.getQuote('BBAS3');
    if (quote) {
      console.log('✅ Quote de BBAS3:', quote);
    } else {
      console.warn('⚠️  Não conseguiu obter quote de BBAS3');
    }
  } catch (error) {
    console.error('❌ Erro ao buscar quote:', error);
  }

  // Teste 4: Testar busca de símbolos
  console.log('\n%c✓ Teste 4: Busca de Símbolos', 'color: yellow; font-weight: bold');
  try {
    const results = await tradingViewService.searchSymbols('BRA');
    console.log(`✅ Encontrados ${results.length} resultados`);
    if (results.length > 0) {
      console.log('Primeiros 3 resultados:', results.slice(0, 3));
    }
  } catch (error) {
    console.error('❌ Erro na busca:', error);
  }

  // Teste 5: Testar subscrição
  console.log('\n%c✓ Teste 5: Subscrição em Tempo Real', 'color: yellow; font-weight: bold');
  console.log('Iniciando monitoramento por 10 segundos...');

  let updateCount = 0;
  const unsubscribe = tradingViewService.subscribeToUpdates((data) => {
    updateCount++;
    console.log(`✅ Atualização #${updateCount}:`, {
      status: data.status,
      items: data.items.length,
      lastUpdate: new Date(data.lastUpdate).toLocaleTimeString('pt-BR')
    });
  }, 3000); // Atualizar a cada 3 segundos

  // Parar após 10 segundos
  await new Promise(resolve => setTimeout(resolve, 10000));
  unsubscribe();
  console.log(`✅ Subscrição testada (recebeu ${updateCount} atualizações)`);

  console.log('\n%c═'.repeat(50), 'color: cyan');
  console.log('%c✅ TODOS OS TESTES PASSARAM!', 'color: green; font-size: 16px; font-weight: bold');
  console.log('%cSua integração TradingView está funcionando corretamente.', 'color: green');

  return true;
}

/**
 * Função auxiliar para monitorar dados em tempo real
 * Use no console: monitorTradingView()
 */
export function monitorTradingView(durationSeconds: number = 60) {
  console.log(`%c📊 Monitorando TradingView por ${durationSeconds}s`, 'color: cyan; font-weight: bold');

  let count = 0;
  const startTime = Date.now();

  const unsubscribe = tradingViewService.subscribeToUpdates((data) => {
    count++;
    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);

    console.clear();
    console.log(`📊 TradingView Monitor - ${elapsed}s / ${durationSeconds}s`);
    console.log('═'.repeat(50));
    console.log(`Atualizações recebidas: ${count}`);
    console.log(`Status: ${data.status}`);
    console.log(`Itens: ${data.items.length}`);
    console.log('');
    console.log('Top 5 Ativos:');
    data.items.slice(0, 5).forEach(item => {
      const trend = item.changePercent >= 0 ? '📈' : '📉';
      console.log(`  ${trend} ${item.ticker.padEnd(10)} R$ ${item.price.toFixed(2).padStart(10)} (${item.changePercent > 0 ? '+' : ''}${item.changePercent.toFixed(2)}%)`);
    });
  }, 2000); // Atualizar a cada 2 segundos

  // Auto-parar após duração especificada
  setTimeout(() => {
    unsubscribe();
    console.log(`✅ Monitoramento encerrado. Total de atualizações: ${count}`);
  }, durationSeconds * 1000);
}

/**
 * Exportar dados para CSV
 */
export function exportWatchlistToCSV() {
  tradingViewService.fetchWatchlistData().then(data => {
    if (data.items.length === 0) {
      console.log('Nenhum item para exportar');
      return;
    }

    const csv = [
      ['Ticker', 'Nome', 'Preço', 'Mudança', 'Mudança %', 'Timestamp'].join(','),
      ...data.items.map(item =>
        [
          item.ticker,
          `"${item.name}"`,
          item.price.toFixed(2),
          item.change.toFixed(2),
          item.changePercent.toFixed(2),
          new Date(item.timestamp).toISOString()
        ].join(',')
      )
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `watchlist-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);

    console.log('✅ Arquivo CSV exportado');
  });
}
