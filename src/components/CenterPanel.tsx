import { Target, Activity } from 'lucide-react';
import { Card, CardHeader, Badge } from './ui';
import { MarketData } from '../types';

export function CenterPanel({ data }: { data: MarketData }) {
  const d = data.decision;
  
  const isBuy = d.bias === 'COMPRA';
  const isSell = d.bias === 'VENDA';
  const mainColor = isBuy ? 'text-cyan-400' : isSell ? 'text-fuchsia-400' : 'text-slate-400';
  const glowClass = isBuy ? 'shadow-[0_0_60px_-15px_rgba(34,211,238,0.25)] border-cyan-500/40' 
                  : isSell ? 'shadow-[0_0_60px_-15px_rgba(217,70,239,0.25)] border-fuchsia-500/40'
                  : 'border-slate-800';

  // Calculate progress for Map
  const totalRange = Math.abs(d.target - d.stop);
  const currentProgress = Math.abs(d.current - d.stop);
  const percentage = Math.min(100, Math.max(0, (currentProgress / totalRange) * 100));
  const remaining = Math.abs(d.target - d.current);
  
  return (
    <div className="col-span-6 flex flex-col gap-2 h-full px-1 overflow-visible">
      {/* Veredito Card */}
      <Card className={`flex-[1.6] justify-center items-center text-center relative overflow-hidden transition-all duration-500 bg-[#070709]/90 ${glowClass}`}>
         {/* Cyber grid bg */}
         <div className="absolute inset-0 bg-[linear-gradient(rgba(0,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,255,0.03)_1px,transparent_1px)] bg-[length:20px_20px] pointer-events-none opacity-50" />

         <div className="absolute top-4 left-4 flex gap-2 z-20">
           <Badge variant="neutral" className="bg-[#050505] px-3 py-1 font-mono text-sm shadow-[0_0_10px_rgba(0,0,0,0.8)] border-slate-700">
             <span className="text-slate-500 mr-1 font-sans text-[10px]">SYS.SCORE:</span> 
             <span className="text-slate-100">{d.score}</span><span className="text-slate-600 text-xs">/100</span>
           </Badge>
         </div>
         <div className="absolute top-4 right-4 z-20">
           <Badge variant={d.posture === 'BLOQUEADO' ? 'danger' : 'accent'} className="bg-[#050505] tracking-[0.2em] px-4 py-1.5 text-sm shadow-[0_0_15px_-3px_rgba(168,85,247,0.5)] border-purple-900/50">
             {d.posture}
           </Badge>
         </div>

         <div className="flex flex-col items-center mt-8 z-10 relative">
            {/* Glitch text effect container */}
            <div className="relative group">
              <h1 className={`text-[120px] leading-none font-bold tracking-tight uppercase ${mainColor} font-mono ${isBuy ? 'drop-shadow-[0_0_30px_rgba(34,211,238,0.6)]' : 'drop-shadow-[0_0_30px_rgba(217,70,239,0.6)]'}`}>
                {d.bias}
              </h1>
            </div>
            
            <div className="mt-8 bg-[#050505]/90 border border-slate-700/80 backdrop-blur px-6 py-3 max-w-md shadow-[0_0_20px_rgba(0,0,0,0.8)] relative">
               <div className="absolute -left-1 -top-1 w-2 h-2 border-t border-l border-cyan-500" />
               <div className="absolute -right-1 -bottom-1 w-2 h-2 border-b border-r border-cyan-500" />
               <p className="text-sm font-bold text-slate-200 leading-relaxed tracking-wider font-mono">
                 <span className="text-cyan-500 mr-2">&gt;</span>{d.rationale}
               </p>
            </div>
         </div>
         
         <div className={`absolute -bottom-32 -right-32 opacity-10 pointer-events-none ${isBuy ? 'text-cyan-500' : 'text-fuchsia-500'}`}>
            <Activity strokeWidth={0.5} className="w-[500px] h-[500px]" />
         </div>
      </Card>

      {/* Mapa de Pernada */}
      <Card className="flex-1 justify-center relative overflow-hidden bg-[#09090b]/80 border-slate-800/80">
        <CardHeader 
          title="Rota Estatística" 
          description="Localização vs. Preço Atual"
          icon={Target} 
        />
        
        <div className="w-full flex-1 flex flex-col justify-center px-12 relative mt-8 mb-6">
           {/* Top Labels */}
           <div className="absolute left-10 right-10 flex justify-between top-0 -translate-y-12 text-xs font-mono">
              <div className="flex flex-col items-start gap-1">
                 <span className="text-slate-600 uppercase tracking-widest font-bold text-[10px]">Stop.Loss</span>
                 <span className="text-fuchsia-400 font-bold text-lg drop-shadow-[0_0_8px_rgba(217,70,239,0.5)]">{d.stop.toLocaleString('pt-BR')}</span>
              </div>
              <div className="flex flex-col items-end gap-1">
                 <span className="text-slate-600 uppercase tracking-widest font-bold text-[10px]">Target.P75</span>
                 <span className="text-cyan-400 font-bold text-lg drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]">{d.target.toLocaleString('pt-BR')}</span>
              </div>
           </div>

           {/* The Track Base */}
           <div className="w-full h-3 bg-[#050505] border border-slate-800 relative shadow-inner overflow-hidden">
               {/* Grid ticks in background */}
               <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[length:10%_100%]" />
               
               {/* Progress Fill */}
               <div 
                  className={`h-full relative overflow-hidden transition-all duration-1000 ${isBuy ? 'bg-cyan-500/80 shadow-[0_0_15px_rgba(34,211,238,0.8)]' : 'bg-fuchsia-500/80 shadow-[0_0_15px_rgba(217,70,239,0.8)]'}`} 
                  style={{ width: `${percentage}%` }}
               >
                 <div className="absolute inset-0 bg-[linear-gradient(45deg,rgba(0,0,0,0.2)_25%,transparent_25%,transparent_50%,rgba(0,0,0,0.2)_50%,rgba(0,0,0,0.2)_75%,transparent_75%,transparent)] bg-[length:20px_20px] opacity-30" />
               </div>
           </div>

           {/* Current Indicator Handle */}
           <div 
             className="absolute top-1/2 -translate-y-1/2 flex flex-col items-center z-10 transition-all duration-1000 ease-out"
             style={{ left: `calc(3rem + calc(${percentage}% * (1 - 6rem / 100)))` }}
           >
              {/* Tooltip above */}
              <div className="absolute -top-14 bg-purple-600 text-white px-3 py-1 shadow-[0_0_15px_rgba(147,51,234,0.8)] border border-purple-400 whitespace-nowrap z-20">
                 <span className="text-sm font-mono font-bold tracking-wider">{d.current.toLocaleString('pt-BR')}</span>
                 <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-purple-600 rotate-45 border-r border-b border-purple-400" />
              </div>
              {/* Marker line */}
              <div className="w-0.5 h-16 bg-purple-400 shadow-[0_0_10px_rgba(192,132,252,1)] z-10 relative">
                 <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-5 bg-white shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
              </div>
           </div>

           {/* Bottom Label (Potencial) */}
           <div className="absolute left-0 right-0 flex justify-center bottom-0 translate-y-14">
               <div className="flex items-center gap-3 bg-[#050505] border border-slate-700/80 px-5 py-1.5 shadow-[0_0_20px_rgba(0,0,0,0.8)]">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em]">Potencial</span>
                  <div className="w-px h-3 bg-slate-700" />
                  <span className={`text-sm font-mono font-bold ${remaining < 500 ? 'text-fuchsia-400 drop-shadow-[0_0_5px_rgba(217,70,239,0.5)]' : 'text-cyan-400 drop-shadow-[0_0_5px_rgba(34,211,238,0.5)]'}`}>
                     {remaining.toLocaleString('pt-BR')} PTS
                  </span>
               </div>
           </div>
        </div>
      </Card>
    </div>
  );
}
