import { BarChart2, Waves, ActivitySquare } from 'lucide-react';
import { Badge } from './ui';
import { MarketData } from '../types';

export function Footer({ data }: { data: MarketData }) {
  const t = data.technical;
  
  return (
    <footer className="grid grid-cols-3 gap-2 px-2 pb-2 shrink-0 h-16 w-full">
      <div className="bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-between px-5 shadow-sm">
         <div className="flex items-center gap-4">
            <div className="p-2 bg-slate-950 rounded-lg border border-slate-800/50">
               <ActivitySquare className="w-5 h-5 text-slate-400" />
            </div>
            <div className="flex flex-col">
               <span className="text-[9px] font-bold uppercase tracking-widest text-slate-500 mb-0.5">Momentum (SMA)</span>
               <div className="flex items-baseline gap-2">
                 <span className="text-sm font-bold font-mono text-slate-200">{t.momentum}/11</span>
                 <span className="text-[10px] text-emerald-400 font-semibold tracking-wide">(Alta Confiança)</span>
               </div>
            </div>
         </div>
         <div className="flex gap-1 bg-slate-950 p-1.5 rounded-lg border border-slate-800/50">
            {Array.from({ length: 11 }).map((_, i) => (
              <div key={i} className={`w-1.5 h-5 rounded-sm ${i < t.momentum ? 'bg-emerald-500 shadow-[0_0_5px_rgba(16,185,129,0.5)]' : 'bg-slate-800'}`} />
            ))}
         </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-between px-5 shadow-sm">
         <div className="flex items-center gap-4">
            <div className="p-2 bg-slate-950 rounded-lg border border-slate-800/50">
               <BarChart2 className="w-5 h-5 text-slate-400" />
            </div>
            <div className="flex flex-col">
               <span className="text-[9px] font-bold uppercase tracking-widest text-slate-500 mb-0.5">Volume Qualificado</span>
               <span className="text-sm font-bold font-mono text-slate-200">{t.volume.multiplier}x Relativo</span>
            </div>
         </div>
         <Badge variant="success" className="py-1.5 px-4 font-bold tracking-widest shadow-sm">
           {t.volume.status}
         </Badge>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-between px-5 shadow-sm">
         <div className="flex items-center gap-4">
            <div className="p-2 bg-slate-950 rounded-lg border border-slate-800/50">
               <Waves className="w-5 h-5 text-slate-400" />
            </div>
            <div className="flex flex-col">
               <span className="text-[9px] font-bold uppercase tracking-widest text-slate-500 mb-0.5">Estrutura Elliott</span>
               <div className="flex items-baseline gap-2">
                 <span className="text-sm font-bold font-mono text-slate-200">{t.elliott}</span>
               </div>
            </div>
         </div>
         <div className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">
           Confirmador
         </div>
      </div>
    </footer>
  );
}
