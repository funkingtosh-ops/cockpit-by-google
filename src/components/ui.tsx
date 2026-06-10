import React from 'react';
import { LucideIcon } from 'lucide-react';

export const Card = ({ children, className = '' }: { children: React.ReactNode, className?: string }) => (
  <div className={`bg-[#09090b]/90 backdrop-blur-sm border border-slate-800/80 p-4 flex flex-col relative shadow-[0_0_15px_rgba(0,0,0,0.5)] ${className}`}>
    {/* Decorative corner clip */}
    <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-cyan-500/50" />
    <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-cyan-500/50" />
    {children}
  </div>
);

export const CardHeader = ({ title, description, icon: Icon }: { title: string, description?: string, icon?: LucideIcon }) => (
  <div className="flex flex-col gap-1 mb-4 border-b border-slate-800/50 pb-3">
    <div className="flex items-center gap-2">
      {Icon && <Icon className="w-4 h-4 text-cyan-400 drop-shadow-[0_0_5px_rgba(34,211,238,0.8)]" />}
      <h2 className="text-sm font-bold text-slate-100 uppercase tracking-[0.2em]">{title}</h2>
    </div>
    {description && <p className="text-[10px] text-slate-500 pl-6 font-mono uppercase tracking-wider">{description}</p>}
  </div>
);

export const Badge = ({ children, variant = 'neutral', className = '' }: { children: React.ReactNode, variant?: 'success' | 'danger' | 'warning' | 'neutral' | 'accent', className?: string }) => {
  const variants = {
    success: 'bg-cyan-950/40 text-cyan-400 border-cyan-500/50 shadow-[0_0_10px_rgba(34,211,238,0.2)]',
    danger: 'bg-fuchsia-950/40 text-fuchsia-400 border-fuchsia-500/50 shadow-[0_0_10px_rgba(217,70,239,0.2)]',
    warning: 'bg-yellow-950/40 text-yellow-400 border-yellow-500/50 shadow-[0_0_10px_rgba(234,179,8,0.2)]',
    neutral: 'bg-slate-900 text-slate-300 border-slate-700',
    accent: 'bg-purple-950/40 text-purple-400 border-purple-500/50 shadow-[0_0_10px_rgba(168,85,247,0.2)]',
  };
  return (
    <span className={`px-2 py-0.5 text-[10px] font-mono font-bold border tracking-widest uppercase ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
};
