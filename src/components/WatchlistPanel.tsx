import React from 'react';
import { useTradingView } from '../hooks/useTradingView';
import { TrendingUp, TrendingDown, RefreshCw, AlertCircle } from 'lucide-react';

export function WatchlistPanel() {
  const { data, isLoading, isConnected, error, refresh } = useTradingView(5000);

  const formatPrice = (price: number) => {
    return price.toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  const formatChange = (change: number) => {
    const sign = change >= 0 ? '+' : '';
    return `${sign}${change.toFixed(2)}%`;
  };

  return (
    <div className="w-full h-full flex flex-col bg-black/40 border border-cyan-500/30 rounded-lg overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-cyan-500/20 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-bold text-cyan-400">WATCHLIST</h2>
          <span className={`inline-flex w-2 h-2 rounded-full ${
            isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'
          }`} />
        </div>
        <button
          onClick={refresh}
          disabled={isLoading}
          className="p-1 hover:bg-cyan-500/20 rounded transition-colors disabled:opacity-50"
        >
          <RefreshCw size={18} className={isLoading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {error ? (
          <div className="p-4 flex items-start gap-3 text-amber-400">
            <AlertCircle size={20} className="flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-semibold">Erro ao conectar</p>
              <p className="text-xs opacity-75">{error}</p>
            </div>
          </div>
        ) : isLoading && data.items.length === 0 ? (
          <div className="p-4 text-center text-cyan-400/60 text-sm">
            Carregando dados da watchlist...
          </div>
        ) : data.items.length === 0 ? (
          <div className="p-4 text-center text-cyan-400/60 text-sm">
            Nenhum item na watchlist
          </div>
        ) : (
          <div className="space-y-2 p-3">
            {data.items.map((item) => (
              <div
                key={item.ticker}
                className="p-3 bg-black/50 border border-cyan-500/20 rounded hover:border-cyan-500/50 transition-colors cursor-pointer group"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex-1">
                    <h3 className="font-bold text-cyan-400 text-sm">{item.ticker}</h3>
                    <p className="text-xs text-gray-400">{item.name}</p>
                  </div>
                  <div className={`flex items-center gap-1 ${
                    item.change >= 0 ? 'text-green-500' : 'text-red-500'
                  }`}>
                    {item.change >= 0 ? (
                      <TrendingUp size={14} />
                    ) : (
                      <TrendingDown size={14} />
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-cyan-300 font-mono text-sm">
                    {formatPrice(item.price)}
                  </span>
                  <span className={`text-xs font-semibold ${
                    item.changePercent >= 0
                      ? 'text-green-400 bg-green-500/10'
                      : 'text-red-400 bg-red-500/10'
                  } px-2 py-1 rounded`}>
                    {formatChange(item.changePercent)}
                  </span>
                </div>

                {/* Progress bar for change */}
                <div className="mt-2 h-1 bg-black/50 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${
                      item.changePercent >= 0 ? 'bg-green-500/50' : 'bg-red-500/50'
                    }`}
                    style={{
                      width: `${Math.min(Math.abs(item.changePercent) * 10, 100)}%`
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer with update info */}
      <div className="px-4 py-2 border-t border-cyan-500/20 text-xs text-gray-500 text-right">
        Atualizado: {new Date(data.lastUpdate).toLocaleTimeString('pt-BR')}
      </div>
    </div>
  );
}
