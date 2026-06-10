import { ShieldAlert, TrendingUp } from 'lucide-react';
import { Card, CardHeader, Badge } from './ui';
import { MarketData } from '../types';

export function RightPanel({ data }: { data: MarketData }) {
  return (
    <div className="col-span-3 flex flex-col gap-2 h-full overflow-y-auto pl-1 custom-scrollbar">
      <Card className="flex-1">
        <CardHeader 
          title="Motores Locais" 
          description="O Brasil confirma ou nega o gringo?"
          icon={ShieldAlert} 
        />
        <div className="flex flex-col gap-3 mt-2">
          <div className="flex flex-col p-4 bg-black/40 border border-slate-800/80 relative">
            <div className={`absolute left-0 top-0 h-full w-1 ${data.veto.wdo.change <= 0 ? 'bg-cyan-500 shadow-[0_0_5px_rgba(34,211,238,0.8)]' : 'bg-fuchsia-500 shadow-[0_0_5px_rgba(217,70,239,0.8)]'}`} />
            <div className="flex justify-between items-center mb-3 pl-2">
              <span className="font-bold text-sm text-slate-300 uppercase tracking-widest">WDO (USD/BRL)</span>
              <span className={`font-mono text-lg font-bold ${data.veto.wdo.change <= 0 ? 'text-cyan-400 drop-shadow-[0_0_5px_rgba(34,211,238,0.5)]' : 'text-fuchsia-400 drop-shadow-[0_0_5px_rgba(217,70,239,0.5)]'}`}>
                {data.veto.wdo.value.toFixed(3)}
              </span>
            </div>
            <Badge variant={data.veto.wdo.change <= 0 ? 'success' : 'danger'} className="w-full text-center py-1.5 ml-2 -mr-2 text-[10px]">
              {data.veto.wdo.status}
            </Badge>
          </div>

          <div className="flex flex-col p-4 bg-black/40 border border-slate-800/80 relative">
            <div className={`absolute left-0 top-0 h-full w-1 ${data.veto.bcom.change >= 0 ? 'bg-purple-500 shadow-[0_0_5px_rgba(168,85,247,0.8)]' : 'bg-fuchsia-500 shadow-[0_0_5px_rgba(217,70,239,0.8)]'}`} />
            <div className="flex justify-between items-center mb-3 pl-2">
              <span className="font-bold text-sm text-slate-300 uppercase tracking-widest">Commodities</span>
              <span className={`font-mono text-lg font-bold ${data.veto.bcom.change >= 0 ? 'text-purple-400 drop-shadow-[0_0_5px_rgba(168,85,247,0.5)]' : 'text-fuchsia-400 drop-shadow-[0_0_5px_rgba(217,70,239,0.5)]'}`}>
                {data.veto.bcom.value.toFixed(2)}
              </span>
            </div>
            <Badge variant={data.veto.bcom.change >= 0 ? 'accent' : 'danger'} className="w-full text-center py-1.5 ml-2 -mr-2 text-[10px]">
              {data.veto.bcom.status}
            </Badge>
          </div>
        </div>
      </Card>

      <Card className="flex-[1.2]">
        <CardHeader 
          title="Curva de Juros" 
          description="O custo do dinheiro local (DI)"
          icon={TrendingUp} 
        />
        <div className="flex flex-col h-full gap-4">
          <div className="flex items-center justify-between bg-slate-900/80 px-3 py-2 border border-slate-700/50">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Status Global</span>
            <span className={`text-xs font-bold uppercase tracking-widest ${data.di.status.includes('Alívio') ? 'text-cyan-400 drop-shadow-[0_0_5px_rgba(34,211,238,0.8)]' : 'text-fuchsia-400 drop-shadow-[0_0_5px_rgba(217,70,239,0.8)]'}`}>
              {data.di.status}
            </span>
          </div>

          <div className="bg-[#050505]/80 border border-slate-800/80 p-4 flex-1 flex flex-col justify-end relative overflow-hidden group">
            <div className="absolute top-3 left-3 text-[10px] text-slate-600 font-mono font-bold uppercase tracking-widest">
              Delta Histograma
            </div>
            
            {/* Grid overlay */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[length:10px_10px] pointer-events-none" />

            <div className="flex items-end justify-around h-32 mt-6 px-2 w-full z-10">
              {data.di.contracts.map((contract, i) => {
                const isDown = contract.change < 0;
                const h = Math.abs(contract.change) * 2500; // visual height multiplier
                return (
                  <div key={i} className="flex flex-col items-center gap-2 group/bar">
                    <div className="text-[10px] font-mono text-slate-400 font-semibold">{contract.ticker}</div>
                    
                    {/* The bar */}
                    <div className={`w-8 relative transition-all duration-300 ${isDown ? 'bg-cyan-500/80 shadow-[0_0_15px_-2px_rgba(34,211,238,0.6)]' : 'bg-fuchsia-500/80 shadow-[0_0_15px_-2px_rgba(217,70,239,0.6)]'}`} style={{ height: `${Math.max(8, h)}px` }}>
                       <div className={`absolute -top-7 left-1/2 -translate-x-1/2 text-[10px] font-mono font-bold bg-[#09090b] border px-1 py-0.5 opacity-0 group-hover/bar:opacity-100 transition-opacity whitespace-nowrap ${isDown ? 'text-cyan-400 border-cyan-500/50' : 'text-fuchsia-400 border-fuchsia-500/50'}`}>
                          {contract.change.toFixed(2)}
                       </div>
                    </div>
                    
                    <div className="text-xs font-bold font-mono text-slate-200 bg-slate-900 px-1 border border-slate-700/50">{contract.rate.toFixed(2)}</div>
                  </div>
                );
              })}
            </div>
            {/* Zero line graphic */}
            <div className="absolute bottom-[34px] left-0 w-full h-px border-b border-dashed border-slate-600 z-0" />
          </div>
        </div>
      </Card>
    </div>
  );
}
