import React from 'react';
import { Bot, Radio } from 'lucide-react';

export function Header({ status }) {
  // Helper to construct the status badge classes and text
  const getStatusConfig = () => {
    switch (status) {
      case 'listening':
        return {
          text: 'Listening',
          badgeClass: 'bg-coral/10 text-brand-coral border-brand-coral/20',
          dotClass: 'bg-brand-coral animate-ping',
        };
      case 'processing':
        return {
          text: 'Processing',
          badgeClass: 'bg-brand-cyan/10 text-brand-cyan border-brand-cyan/20',
          dotClass: 'bg-brand-cyan animate-pulse',
        };
      case 'speaking':
        return {
          text: 'Speaking',
          badgeClass: 'bg-violet-500/10 text-violet-400 border-violet-500/20',
          dotClass: 'bg-violet-400 animate-pulse',
        };
      case 'error':
        return {
          text: 'Connection Error',
          badgeClass: 'bg-red-500/10 text-red-400 border-red-500/20',
          dotClass: 'bg-red-400',
        };
      case 'idle':
      default:
        return {
          text: 'System Ready',
          badgeClass: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
          dotClass: 'bg-emerald-400',
        };
    }
  };

  const config = getStatusConfig();

  return (
    <header className="w-full flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-4 px-6 glass-card rounded-2xl border-white/5 relative overflow-hidden shrink-0">
      {/* Background ambient lighting */}
      <div className="absolute top-0 left-0 w-32 h-full radial-glow-cyan opacity-40 pointer-events-none"></div>
      
      <div className="flex items-center gap-4 z-10">
        <div className="relative p-3 bg-gradient-to-tr from-brand-coral to-brand-cyan rounded-2xl shadow-lg shadow-brand-cyan/20">
          <Bot className="w-6 h-6 text-slate-950 font-bold" />
          <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-brand-cyan rounded-full border-2 border-slate-950"></div>
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl md:text-2xl font-extrabold font-sans bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-slate-400 tracking-tight">
              SwarConnect AI
            </h1>
            <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-white/10 text-white/60 border border-white/5">
              v1.2
            </span>
          </div>
          <p className="text-xs md:text-sm text-slate-400 font-medium">
            Hindi + Telugu Multilingual Interactive Voice Assistant
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 z-10">
        {/* Status Badge */}
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-semibold uppercase tracking-wider backdrop-blur-md ${config.badgeClass}`}>
          <span className="relative flex h-2 w-2">
            <span className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${config.dotClass}`}></span>
            <span className={`relative inline-flex rounded-full h-2 w-2 ${config.dotClass.split(' ')[0]}`}></span>
          </span>
          {config.text}
        </div>

        {/* Browser indicator */}
        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900/50 border border-slate-800 text-slate-400 text-xs font-medium">
          <Radio className="w-3.5 h-3.5" />
          <span>Web Speech API</span>
        </div>
      </div>
    </header>
  );
}
export default Header;
