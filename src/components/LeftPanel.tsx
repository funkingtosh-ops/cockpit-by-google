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
    case 'bullish': return <ArrowUpRight className="w-4 h-4 text-emerald-500" />;
    case 'bearish': return <ArrowDownRight className="w-4 h-4 text-rose-500" />;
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
            <div key={i} className="flex flex-col gap-1 p-3 bg-slate-950/50 rounded-lg border border-slate-800/50 group hover:border-slate-700 transition-colors">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-sm text-slate-300">{item.asset}</span>
                <Badge variant={getIntensityVariant(item.intensity)}>
                  {item.intensity}
                </Badge>
              </div>
              <div className="flex justify-between items-end mt-1 pt-1 border-t border-slate-800/30">
                <span className="font-mono text-xl text-slate-200 font-medium">{item.value.toFixed(2)}</span>
                <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md border border-slate-800/80 bg-slate-900">
                  <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Impacto</span>
                  {getImpactIcon(item.impact)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card className="flex-1">
        <CardHeader 
          title="Interesse Estrangeiro" 
          description="Fluxo em EWZ e ADRs (Apoio BR)"
          icon={Users} 
        />
        <div className="flex flex-col flex-1">
          <div className="mb-4 text-center py-2 bg-slate-950/30 border border-slate-800/50 rounded-lg">
            <span className={`text-sm font-bold tracking-widest uppercase ${data.foreign.status.includes('Apoiando') ? 'text-emerald-400' : 'text-rose-400'}`}>
              {data.foreign.status}
            </span>
          </div>
          
          <div className="grid grid-cols-2 gap-2 mt-auto">
            {data.foreign.assets.map((asset, i) => (
              <div key={i} className="flex justify-between items-center p-3 bg-slate-950/50 rounded-lg border border-slate-800/50">
                <span className="font-bold text-sm text-slate-400">{asset.ticker}</span>
                <span className={`font-mono text-sm font-bold ${asset.change >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {asset.change > 0 ? '+' : ''}{asset.change}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}
