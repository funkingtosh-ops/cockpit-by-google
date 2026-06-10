import { useEffect, useState } from 'react';
import { Badge } from './ui';
import { MarketData } from '../types';

export function Header({ data }: { data: MarketData }) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="flex items-center justify-between px-4 py-2 bg-[#050505]/90 backdrop-blur-md border-b border-slate-800 shrink-0 shadow-[0_4px_20px_rgba(0,0,0,0.5)] z-20 relative">
      {/* Decorative top line */}
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />
      
      <div className="flex items-center gap-3">
        <Badge variant={data.status.api ? 'success' : 'danger'} className="flex items-center gap-1.5">
          <div className={`w-1.5 h-1.5 rounded-full ${data.status.api ? 'bg-cyan-400 shadow-[0_0_5px_rgba(34,211,238,1)]' : 'bg-fuchsia-400'}`} />
          API {data.status.api ? 'OK' : 'OFF'}
        </Badge>
        <Badge variant={data.status.feed ? 'success' : 'warning'} className="flex items-center gap-1.5">
          <div className={`w-1.5 h-1.5 rounded-full ${data.status.feed ? 'bg-cyan-400' : 'bg-yellow-400'}`} />
          FEED {data.status.feed ? 'LIVE' : 'STALE'}
        </Badge>
        <Badge variant="accent">
          WATCH {data.status.watchlist}%
        </Badge>
      </div>

      <div className="flex items-center gap-4 border border-slate-800 bg-[#09090b] px-4 py-1.5 relative overflow-hidden">
        <div className="absolute left-0 top-0 bottom-0 w-1 bg-cyan-500/50" />
        <div className="text-sm font-mono font-bold text-slate-200">
          {time.toLocaleTimeString('pt-BR', { hour12: false })}
        </div>
        <div className="w-px h-4 bg-slate-700" />
        <div className="text-xs font-bold text-yellow-400 tracking-widest uppercase drop-shadow-[0_0_5px_rgba(234,179,8,0.6)]">
          {data.window}
        </div>
      </div>

      <div className="flex items-center gap-3 group">
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">Abertura Dia</span>
        <span className="font-mono text-lg font-bold text-cyan-400 drop-shadow-[0_0_5px_rgba(34,211,238,0.5)] group-hover:drop-shadow-[0_0_8px_rgba(34,211,238,0.8)] transition-all">
          {data.openValue.toLocaleString('pt-BR')}
        </span>
      </div>
    </header>
  );
}
