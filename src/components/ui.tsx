import React from 'react';
import { LucideIcon } from 'lucide-react';

export const Card = ({ children, className = '' }: { children: React.ReactNode, className?: string }) => (
  <div className={`bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col shadow-sm ${className}`}>
    {children}
  </div>
);

export const CardHeader = ({ title, description, icon: Icon }: { title: string, description?: string, icon?: LucideIcon }) => (
  <div className="flex flex-col gap-1 mb-4 border-b border-slate-800/50 pb-3">
    <div className="flex items-center gap-2">
      {Icon && <Icon className="w-4 h-4 text-slate-500" />}
      <h2 className="text-sm font-semibold text-slate-200 uppercase tracking-wider">{title}</h2>
    </div>
    {description && <p className="text-xs text-slate-500 pl-6">{description}</p>}
  </div>
);

export const Badge = ({ children, variant = 'neutral', className = '' }: { children: React.ReactNode, variant?: 'success' | 'danger' | 'warning' | 'neutral' | 'accent', className?: string }) => {
  const variants = {
    success: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    danger: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
    warning: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    neutral: 'bg-slate-800 text-slate-300 border-slate-700',
    accent: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
  };
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-semibold border tracking-wide uppercase ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
};
