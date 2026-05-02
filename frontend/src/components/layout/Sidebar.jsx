import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, BrainCircuit, Activity, Settings, GitCompare, Network, Gauge, AlertTriangle, Calculator, HeartPulse, ShieldAlert, MessageSquare, Users, Flame, RefreshCcw, FileBarChart, Bell, ShieldCheck } from 'lucide-react';

export default function Sidebar() {
  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'NLP Requirements', path: '/nlp', icon: BrainCircuit },
    { name: 'AI Architecture', path: '/uml', icon: Network },
    { name: 'SDLC Predictor', path: '/sdlc', icon: Activity },
    { name: 'Process Analyser', path: '/process', icon: Gauge },
    { name: 'Risk Engine', path: '/risks', icon: AlertTriangle },
    { name: 'Effort Estimator', path: '/estimations', icon: Calculator },
    { name: 'Sprint Health', path: '/sprints', icon: HeartPulse },
    { name: 'Tech Debt Tracker', path: '/debt', icon: ShieldAlert },
    { name: 'Meeting Intel', path: '/meetings', icon: MessageSquare },
    { name: 'Sprint Retro', path: '/retro', icon: RefreshCcw },
    { name: 'Exec Reports', path: '/reports', icon: FileBarChart },
    { name: 'Compliance & Audit', path: '/compliance', icon: ShieldCheck },
    { name: 'Team Health', path: '/team-health', icon: Users },
    { name: 'Burnout Detector', path: '/burnout', icon: Flame },
    { name: 'Alert Config', path: '/notifications/settings', icon: Settings },
    { name: 'Alert Inbox', path: '/notifications/inbox', icon: Bell },
    { name: 'Integrations', path: '/integrations', icon: GitCompare },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <div className="w-64 glass-panel flex flex-col h-full z-10 border-r border-slate-800">
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-indigo-500/20">
          D
        </div>
        <span className="text-xl font-semibold tracking-tight text-glow text-white">DevLens</span>
      </div>

      <div className="px-4 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
        Modules
      </div>

      <nav className="flex-1 px-4 space-y-1 mt-2 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent" style={{ scrollbarWidth: 'thin', scrollbarColor: '#334155 transparent' }}>
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`
            }
          >
            <item.icon className="w-5 h-5" />
            {item.name}
          </NavLink>
        ))}
      </nav>
      
      <div className="p-4 m-4 rounded-xl bg-gradient-to-br from-slate-800 to-slate-800/50 border border-slate-700/50">
        <div className="text-sm font-medium text-white mb-1">Project Phoenix</div>
        <div className="flex items-center gap-2">
          <div className="flex-1 bg-slate-700 rounded-full h-1.5">
            <div className="bg-indigo-500 h-1.5 rounded-full w-[45%]"></div>
          </div>
          <span className="text-xs text-slate-400">45%</span>
        </div>
      </div>
    </div>
  );
}
