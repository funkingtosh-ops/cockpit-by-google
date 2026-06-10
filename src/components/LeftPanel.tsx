import { Globe2, Users, ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';
import { Card, CardHeader, Badge } from './ui';
import { MarketData, Intensity, Impact } from '../types';

function getIntensityVariant(intensity: Intensity) {
  switch (intensity) {
    case 'RUÍDO': return 'warning';
    case 'LEVE': return 'neutral';
    case 'FORTE': return 'danger';
    default: return 'neutral';
  }
}

function getImpactIcon(impact: Impact) {
  switch (impact) {
    case 'bullish': return <ArrowUpRight className="w-4 h-4 text-cyan-400 drop-shadow-[0_0_3px_rgba(34,211,238,0.8)]" />;
    case 'bearish': return <ArrowDownRight className="w-4 h-4 text-fuchsia-400 drop-shadow-[0_0_3px_rgba(217,70,239,0.8)]" />;
    case 'neutral': return <Minus className="w-4 h-4 text-slate-500" />;
  }
}

export function LeftPanel({ data }: { data: MarketData }) {
  return (
    <div className="col-span-3 flex flex-col gap-2 h-full overflow-y-auto pr-1 custom-scrollbar">
      <Card className="flex-[1.2]">
        <CardHeader 
          title="Risco Mundo" 
          description="O vento macro global: Risk-on ou Risk-off?"
          icon={Globe2} 
        />
        <div className="flex flex-col flex-1 justify-between gap-2">
          {data.macro.map((item, i) => (
            <div key={i} className="flex flex-col gap-1 p-3 bg-black/40 border border-slate-800/80 group hover:border-cyan-500/30 transition-colors relative overflow-hidden">
               {/* Scanline effect on hover */}
               <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,255,255,0.05)_50%)] bg-[length:100%_4px] opacity-0 group-hover:opacity-100 mix-blend-overlay pointer-events-none transition-opacity" />
              <div className="flex justify-between items-center z-10">
                <span className="font-bold text-sm text-slate-200 uppercase tracking-wider">{item.asset}</span>
                <Badge variant={getIntensityVariant(item.intensity)}>
                  {item.intensity}
                </Badge>
              </div>
              <div className="flex justify-between items-end mt-1 pt-2 border-t border-slate-800/50 z-10">
                <span className="font-mono text-xl text-slate-100 font-bold">{item.value.toFixed(2)}</span>
                <div className="flex items-center gap-1.5 px-2 py-0.5 border border-slate-700/80 bg-slate-900/80">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.1em]">Impacto</span>
                  {getImpactIcon(item.impact)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card className="flex-1">
        <CardHeader 
          title="Foreign Flow" 
          description="Fluxo em EWZ e ADRs (Apoio BR)"
          icon={Users} 
        />
        <div className="flex flex-col flex-1">
          <div className="mb-4 text-center py-2 bg-slate-900/80 border border-slate-700/50 relative overflow-hidden">
            <div className={`absolute top-0 left-0 w-1 h-full ${data.foreign.status.includes('Apoiando') ? 'bg-cyan-500 shadow-[0_0_10px_rgba(34,211,238,1)]' : 'bg-fuchsia-500 shadow-[0_0_10px_rgba(217,70,239,1)]'}`} />
            <span className={`text-sm font-bold tracking-[0.2em] uppercase ${data.foreign.status.includes('Apoiando') ? 'text-cyan-400 drop-shadow-[0_0_5px_rgba(34,211,238,0.5)]' : 'text-fuchsia-400 drop-shadow-[0_0_5px_rgba(217,70,239,0.5)]'}`}>
              {data.foreign.status}
            </span>
          </div>
          
          <div className="grid grid-cols-2 gap-2 mt-auto">
            {data.foreign.assets.map((asset, i) => {
              const isUp = asset.change >= 0;
              return (
                <div key={i} className={`flex justify-between items-center p-3 bg-black/40 border ${isUp ? 'border-cyan-900/30' : 'border-fuchsia-900/30'}`}>
                  <span className="font-bold text-sm text-slate-300">{asset.ticker}</span>
                  <span className={`font-mono text-sm font-bold ${isUp ? 'text-cyan-400 drop-shadow-[0_0_3px_rgba(34,211,238,0.8)]' : 'text-fuchsia-400 drop-shadow-[0_0_3px_rgba(217,70,239,0.8)]'}`}>
                    {asset.change > 0 ? '+' : ''}{asset.change}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </Card>
    </div>
  );
}
