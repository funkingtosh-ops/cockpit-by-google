import { BarChart2, Waves, ActivitySquare } from 'lucide-react';
import { Badge } from './ui';
import { MarketData } from '../types';

export function Footer({ data }: { data: MarketData }) {
  const t = data.technical;
  
  return (
    <footer className="grid grid-cols-3 gap-2 px-2 pb-2 shrink-0 h-16 w-full z-10 relative">
      <div className="bg-[#09090b]/90 backdrop-blur-sm border border-slate-800/80 p-2 flex items-center justify-between px-5 shadow-[0_0_15px_rgba(0,0,0,0.5)]">
         <div className="flex items-center gap-4">
            <div className="p-2 bg-[#050505] border border-slate-800">
               <ActivitySquare className="w-4 h-4 text-cyan-500 drop-shadow-[0_0_5px_rgba(6,182,212,0.8)]" />
            </div>
            <div className="flex flex-col">
               <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-slate-500 mb-0.5">Momentum SMA</span>
               <div className="flex items-baseline gap-2">
                 <span className="text-sm font-bold font-mono text-slate-200">{t.momentum}/11</span>
                 <span className="text-[9px] text-cyan-400 font-bold tracking-widest">(ALTA.CONF)</span>
               </div>
            </div>
         </div>
         <div className="flex gap-1 bg-[#050505] p-1.5 border border-slate-800">
            {Array.from({ length: 11 }).map((_, i) => (
              <div key={i} className={`w-1 h-4 ${i < t.momentum ? 'bg-cyan-400 shadow-[0_0_5px_rgba(34,211,238,0.8)]' : 'bg-slate-800'}`} />
            ))}
         </div>
      </div>

      <div className="bg-[#09090b]/90 backdrop-blur-sm border border-slate-800/80 p-2 flex items-center justify-between px-5 shadow-[0_0_15px_rgba(0,0,0,0.5)]">
         <div className="flex items-center gap-4">
            <div className="p-2 bg-[#050505] border border-slate-800">
               <BarChart2 className="w-4 h-4 text-cyan-500 drop-shadow-[0_0_5px_rgba(6,182,212,0.8)]" />
            </div>
            <div className="flex flex-col">
               <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-slate-500 mb-0.5">Vol. Qualificado</span>
               <span className="text-sm font-bold font-mono text-slate-200">{t.volume.multiplier}x REL</span>
            </div>
         </div>
         <Badge variant="success" className="py-1 px-4 shadow-[0_0_10px_rgba(34,211,238,0.2)]">
           {t.volume.status}
         </Badge>
      </div>

      <div className="bg-[#09090b]/90 backdrop-blur-sm border border-slate-800/80 p-2 flex items-center justify-between px-5 shadow-[0_0_15px_rgba(0,0,0,0.5)]">
         <div className="flex items-center gap-4">
            <div className="p-2 bg-[#050505] border border-slate-800">
               <Waves className="w-4 h-4 text-cyan-500 drop-shadow-[0_0_5px_rgba(6,182,212,0.8)]" />
            </div>
            <div className="flex flex-col">
               <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-slate-500 mb-0.5">Estrutura Elliott</span>
               <div className="flex items-baseline gap-2">
                 <span className="text-sm font-bold font-mono text-slate-200 uppercase">{t.elliott}</span>
               </div>
            </div>
         </div>
         <div className="text-[10px] text-slate-600 uppercase tracking-[0.2em] font-bold">
           &lt; CONFIRM &gt;
         </div>
      </div>
    </footer>
  );
}
