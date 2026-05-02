import React from 'react';
import { Bell, Search, UserCircle } from 'lucide-react';

export default function Header() {
  return (
    <header className="h-16 glass-panel border-b border-slate-800 flex items-center justify-between px-6 z-10 sticky top-0">
      <div className="flex items-center">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search projects, requirements..." 
            className="pl-9 pr-4 py-1.5 bg-slate-800/50 border border-slate-700/50 rounded-full text-sm focus:outline-none focus:border-indigo-500/50 focus:bg-slate-800 text-slate-200 w-64 transition-all"
          />
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        <button className="relative p-2 text-slate-400 hover:text-slate-200 transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-indigo-500 rounded-full opacity-80 animate-pulse"></span>
        </button>
        <div className="h-6 w-px bg-slate-700 mx-1"></div>
        <button className="flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-white transition-colors">
          <UserCircle className="w-7 h-7 text-indigo-400" />
          <span>Alex Architect</span>
        </button>
      </div>
    </header>
  );
}
