import { ShieldAlert, TrendingUp } from 'lucide-react';
import { Card, CardHeader, Badge } from './ui';
import { MarketData } from '../types';

export function RightPanel({ data }: { data: MarketData }) {
  return (
    <div className="col-span-3 flex flex-col gap-2 h-full overflow-y-auto pl-1 custom-scrollbar">
      <Card className="flex-1">
        <CardHeader 
          title="Motores Locais (Veto)" 
          description="O Brasil confirma ou nega o gringo?"
          icon={ShieldAlert} 
        />
        <div className="flex flex-col gap-3 mt-2">
          <div className="flex flex-col p-4 bg-slate-950/50 rounded-lg border border-slate-800/50">
            <div className="flex justify-between items-center mb-3">
              <span className="font-semibold text-sm text-slate-300 uppercase tracking-widest">WDO (Dólar)</span>
              <span className={`font-mono text-lg font-bold ${data.veto.wdo.change <= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {data.veto.wdo.value.toFixed(3)}
              </span>
            </div>
            <Badge variant={data.veto.wdo.change <= 0 ? 'success' : 'danger'} className="w-full text-center py-1.5 text-[10px]">
              {data.veto.wdo.status}
            </Badge>
          </div>

          <div className="flex flex-col p-4 bg-slate-950/50 rounded-lg border border-slate-800/50">
            <div className="flex justify-between items-center mb-3">
              <span className="font-semibold text-sm text-slate-300 uppercase tracking-widest">Commodities</span>
              <span className={`font-mono text-lg font-bold ${data.veto.bcom.change >= 0 ? 'text-blue-400' : 'text-rose-400'}`}>
                {data.veto.bcom.value.toFixed(2)}
              </span>
            </div>
            <Badge variant={data.veto.bcom.change >= 0 ? 'accent' : 'danger'} className="w-full text-center py-1.5 text-[10px]">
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
          <div className="flex items-center justify-between bg-slate-950 px-3 py-2 border border-slate-800/80 rounded-lg">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Status Global</span>
            <span className={`text-xs font-bold uppercase tracking-widest ${data.di.status.includes('Alívio') ? 'text-emerald-400' : 'text-rose-400'}`}>
              {data.di.status}
            </span>
          </div>

          <div className="bg-slate-950 rounded-lg border border-slate-800/50 p-4 flex-1 flex flex-col justify-end relative overflow-hidden group">
            <div className="absolute top-3 left-3 text-[10px] text-slate-500 font-mono font-semibold uppercase tracking-widest">
              Deslocamento Paralelo (Histograma)
            </div>
            
            <div className="flex items-end justify-around h-32 mt-6 px-2 w-full">
              {data.di.contracts.map((contract, i) => {
                const isDown = contract.change < 0;
                const h = Math.abs(contract.change) * 2500; // visual height multiplier
                return (
                  <div key={i} className="flex flex-col items-center gap-2 group/bar">
                    <div className="text-[10px] font-mono text-slate-400 font-semibold">{contract.ticker}</div>
                    
                    {/* The bar */}
                    <div className={`w-10 rounded-t-sm relative transition-all duration-300 group-hover/bar:brightness-125 ${isDown ? 'bg-emerald-500/80 shadow-[0_0_15px_-5px_rgba(16,185,129,0.5)]' : 'bg-rose-500/80 shadow-[0_0_15px_-5px_rgba(244,63,94,0.5)]'}`} style={{ height: `${Math.max(8, h)}px` }}>
                       <div className={`absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-mono font-bold bg-slate-900 border border-slate-800 px-1 py-0.5 rounded opacity-0 group-hover/bar:opacity-100 transition-opacity ${isDown ? 'text-emerald-400' : 'text-rose-400'} z-10`}>
                          {contract.change.toFixed(2)}
                       </div>
                    </div>
                    
                    <div className="text-xs font-bold font-mono text-slate-200 bg-slate-950/50 px-1 rounded">{contract.rate.toFixed(2)}</div>
                  </div>
                );
              })}
            </div>
            {/* Zero line graphic */}
            <div className="absolute bottom-[34px] left-0 w-full h-px bg-slate-700/80 border-b border-dashed border-slate-600 z-0" />
          </div>
        </div>
      </Card>
    </div>
  );
}
