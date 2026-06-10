import { Target, Activity } from 'lucide-react';
import { Card, CardHeader, Badge } from './ui';
import { MarketData } from '../types';

export function CenterPanel({ data }: { data: MarketData }) {
  const d = data.decision;
  
  const isBuy = d.bias === 'COMPRA';
  const isSell = d.bias === 'VENDA';
  const mainColor = isBuy ? 'text-emerald-400' : isSell ? 'text-rose-400' : 'text-slate-400';
  const glowClass = isBuy ? 'shadow-[0_0_50px_-15px_rgba(16,185,129,0.2)] border-emerald-900/50' 
                  : isSell ? 'shadow-[0_0_50px_-15px_rgba(244,63,94,0.2)] border-rose-900/50'
                  : '';

  // Calculate progress for Map
  const totalRange = Math.abs(d.target - d.stop);
  const currentProgress = Math.abs(d.current - d.stop);
  const percentage = Math.min(100, Math.max(0, (currentProgress / totalRange) * 100));
  const remaining = Math.abs(d.target - d.current);
  
  return (
    <div className="col-span-6 flex flex-col gap-2 h-full px-1 overflow-visible">
      {/* Veredito Card */}
      <Card className={`flex-[1.6] justify-center items-center text-center relative overflow-hidden transition-all duration-500 bg-slate-900/80 ${glowClass}`}>
         <div className="absolute top-5 left-5 flex gap-2">
           <Badge variant="neutral" className="bg-slate-950 px-3 py-1 font-mono text-sm shadow-sm border-slate-700">
             <span className="text-slate-500 mr-1 font-sans text-xs">SCORE:</span> 
             {d.score}<span className="text-slate-500 text-xs">/100</span>
           </Badge>
         </div>
         <div className="absolute top-5 right-5">
           <Badge variant={d.posture === 'BLOQUEADO' ? 'danger' : 'accent'} className="bg-slate-950 tracking-widest px-4 py-1.5 text-sm shadow-[0_0_15px_-5px_rgba(59,130,246,0.5)] border-blue-900">
             {d.posture}
           </Badge>
         </div>

         <div className="flex flex-col items-center mt-8 z-10">
            <h1 className={`text-8xl font-black tracking-tight ${mainColor} drop-shadow-lg`}>
              {d.bias}
            </h1>
            <div className="mt-8 bg-slate-950/80 border border-slate-800 backdrop-blur px-6 py-3 rounded-2xl max-w-md shadow-inner">
               <p className="text-sm font-medium text-slate-300 leading-relaxed tracking-wide">
                 {d.rationale}
               </p>
            </div>
         </div>
         
         <div className="absolute -bottom-32 -right-32 opacity-[0.03] pointer-events-none text-emerald-500">
            <Activity strokeWidth={0.5} className="w-[500px] h-[500px]" />
         </div>
      </Card>

      {/* Mapa de Pernada */}
      <Card className="flex-1 justify-center relative overflow-hidden">
        <CardHeader 
          title="Mapa de Pernada" 
          description="Localização Estatística vs. Preço Atual"
          icon={Target} 
        />
        
        <div className="w-full flex-1 flex flex-col justify-center px-12 relative mt-8 mb-6">
           {/* Top Labels */}
           <div className="absolute left-10 right-10 flex justify-between top-0 -translate-y-12 text-xs font-mono">
              <div className="flex flex-col items-start gap-1">
                 <span className="text-slate-500 uppercase tracking-widest font-bold text-[10px]">Stop Acionado</span>
                 <span className="text-rose-400 font-bold text-lg">{d.stop.toLocaleString('pt-BR')}</span>
              </div>
              <div className="flex flex-col items-end gap-1">
                 <span className="text-slate-500 uppercase tracking-widest font-bold text-[10px]">Alvo (P75)</span>
                 <span className="text-emerald-400 font-bold text-lg">{d.target.toLocaleString('pt-BR')}</span>
              </div>
           </div>

           {/* The Track Base */}
           <div className="w-full h-5 bg-slate-950 rounded-full border border-slate-800 relative shadow-inner overflow-hidden">
               {/* Progress Fill */}
               <div 
                  className={`h-full opacity-70 rounded-full relative overflow-hidden transition-all duration-1000 ${isBuy ? 'bg-emerald-500' : 'bg-rose-500'}`} 
                  style={{ width: `${percentage}%` }}
               >
                 <div className="absolute inset-0 bg-[linear-gradient(45deg,rgba(255,255,255,0.1)_25%,transparent_25%,transparent_50%,rgba(255,255,255,0.1)_50%,rgba(255,255,255,0.1)_75%,transparent_75%,transparent)] bg-[length:24px_24px] opacity-20" />
               </div>
           </div>

           {/* Current Indicator Handle */}
           <div 
             className="absolute top-1/2 -translate-y-1/2 flex flex-col items-center z-10 transition-all duration-1000 ease-out"
             style={{ left: `calc(3rem + calc(${percentage}% * (1 - 6rem / 100)))` }}
           >
              {/* Tooltip above */}
              <div className="absolute -top-16 bg-blue-500 text-white rounded px-3 py-1 shadow-[0_0_20px_-5px_rgba(59,130,246,0.8)] border border-blue-400 whitespace-nowrap z-20">
                 <span className="text-sm font-mono font-bold tracking-wider">{d.current.toLocaleString('pt-BR')}</span>
                 <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-blue-500 rotate-45 border-r border-b border-blue-400" />
              </div>
              {/* Marker line */}
              <div className="w-0.5 h-16 bg-blue-400 shadow-[0_0_10px_rgba(96,165,250,1)] z-10 relative">
                 <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-6 bg-white rounded-sm shadow-md" />
              </div>
           </div>

           {/* Bottom Label (Potencial) */}
           <div className="absolute left-0 right-0 flex justify-center bottom-0 translate-y-14">
               <div className="flex items-center gap-3 bg-slate-950 border border-slate-700 px-5 py-2 rounded-full shadow-lg">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Potencial de Ganho</span>
                  <div className="w-px h-3 bg-slate-700" />
                  <span className={`text-base font-mono font-bold ${remaining < 500 ? 'text-rose-400' : 'text-emerald-400'}`}>
                     {remaining.toLocaleString('pt-BR')} pts
                  </span>
               </div>
           </div>
        </div>
      </Card>
    </div>
  );
}
