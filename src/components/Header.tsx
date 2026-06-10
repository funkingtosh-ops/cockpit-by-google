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
    <header className="flex items-center justify-between px-4 py-2 bg-slate-900 border-b border-slate-800 shrink-0 shadow-sm z-10">
      <div className="flex items-center gap-3">
        <Badge variant={data.status.api ? 'success' : 'danger'}>
          API {data.status.api ? 'OK' : 'OFF'}
        </Badge>
        <Badge variant={data.status.feed ? 'success' : 'warning'}>
          FEED {data.status.feed ? 'LIVE' : 'STALE'}
        </Badge>
        <Badge variant="accent">
          WATCH {data.status.watchlist}%
        </Badge>
      </div>

      <div className="flex items-center gap-4 border border-slate-700 bg-slate-950 rounded-lg px-4 py-1.5 shadow-inner">
        <div className="text-sm font-mono font-medium text-slate-300">
          {time.toLocaleTimeString('pt-BR', { hour12: false })}
        </div>
        <div className="w-px h-4 bg-slate-600" />
        <div className="text-xs font-bold text-blue-400 tracking-widest uppercase">
          {data.window}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Abertura Dia</span>
        <span className="font-mono text-lg font-bold text-slate-200">{data.openValue.toLocaleString('pt-BR')}</span>
      </div>
    </header>
  );
}
