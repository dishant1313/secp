import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer } from 'recharts';
import { Activity, Target, Clock, AlertTriangle, Loader2 } from 'lucide-react';

export default function SprintHealthView() {
  const PROJECT_ID = 1;

  const { data: healthData, isLoading: healthLoading } = useQuery({
    queryKey: ['sprint-health', PROJECT_ID],
    queryFn: async () => {
      const res = await fetch(`http://127.0.0.1:8000/api/v1/projects/${PROJECT_ID}/sprints/current/health`);
      if (!res.ok) throw new Error('Failed to fetch health data');
      return res.json();
    },
    refetchInterval: 15 * 60 * 1000 // 15 mins
  });

  const { data: velocityData, isLoading: velocityLoading } = useQuery({
    queryKey: ['sprint-velocity', PROJECT_ID],
    queryFn: async () => {
      const res = await fetch(`http://127.0.0.1:8000/api/v1/projects/${PROJECT_ID}/sprints/velocity`);
      if (!res.ok) throw new Error('Failed to fetch velocity data');
      return res.json();
    }
  });

  if (healthLoading || velocityLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin mb-4" />
        <p>Calculating Sprint Metrics...</p>
      </div>
    );
  }

  const getScoreColor = (score) => {
    if (score >= 80) return "text-emerald-400";
    if (score >= 60) return "text-amber-400";
    return "text-red-400";
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-in p-2">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
          <Activity className="text-emerald-400" /> Sprint Health Dashboard
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Real-time visibility into sprint progress, team velocity, and bottlenecks.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="glass-card p-5 rounded-xl border border-slate-700/50 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <p className="text-slate-400 text-sm font-medium">Project Health Score</p>
            <Activity className="w-5 h-5 text-slate-500" />
          </div>
          <div className="mt-4">
            <h3 className={`text-3xl font-bold ${getScoreColor(healthData?.project_health_score)}`}>
              {healthData?.project_health_score}/100
            </h3>
            <span className="text-xs text-slate-500 font-medium">{healthData?.health_status}</span>
          </div>
        </div>

        <div className="glass-card p-5 rounded-xl border border-slate-700/50 flex flex-col justify-between md:col-span-2">
          <div className="flex justify-between items-start">
            <p className="text-slate-400 text-sm font-medium">Current Sprint Goal</p>
            <Target className="w-5 h-5 text-slate-500" />
          </div>
          <div className="mt-4">
            <h3 className="text-lg font-bold text-white truncate" title={healthData?.goal}>
              {healthData?.goal}
            </h3>
            <div className="w-full bg-slate-800 rounded-full h-2 mt-2">
              <div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${healthData?.goal_completion}%` }}></div>
            </div>
            <span className="text-xs text-slate-400 font-medium">{healthData?.goal_completion}% Completed</span>
          </div>
        </div>

        <div className="glass-card p-5 rounded-xl border border-slate-700/50 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <p className="text-slate-400 text-sm font-medium">Bottlenecks</p>
            <AlertTriangle className="w-5 h-5 text-rose-400" />
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-bold text-rose-400">
              {healthData?.bottlenecks}
            </h3>
            <span className="text-xs text-slate-500 font-medium">Active Blockers</span>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card rounded-xl p-6 border border-slate-700/50">
          <h3 className="text-lg font-semibold text-white mb-6">Sprint Burndown</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={healthData?.burndown}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#f8fafc' }}
                  itemStyle={{ color: '#f8fafc' }}
                />
                <Legend />
                <Line type="monotone" dataKey="value1" name="Ideal Tasks" stroke="#64748b" strokeWidth={2} dot={false} strokeDasharray="5 5" />
                <Line type="monotone" dataKey="value2" name="Remaining Tasks" stroke="#10b981" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card rounded-xl p-6 border border-slate-700/50">
          <h3 className="text-lg font-semibold text-white mb-6 flex justify-between items-center">
            <span>Historical Velocity</span>
            <span className="text-sm font-normal text-slate-400">Avg: {velocityData?.avg_velocity} pts</span>
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={velocityData?.velocity_chart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#f8fafc' }}
                  cursor={{fill: '#334155'}}
                />
                <Legend />
                <Bar dataKey="value1" name="Committed" fill="#64748b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="value2" name="Completed" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Task Distribution */}
      <div className="glass-card rounded-xl p-6 border border-slate-700/50">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-white">Task Distribution</h3>
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <Clock className="w-4 h-4" /> Est. Cycle Time: <span className="text-white font-medium">{healthData?.cycle_time} days</span>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-4">
          {healthData?.task_distribution.map((dist, i) => (
            <div key={i} className="flex-1 min-w-[150px] bg-slate-800/50 rounded-lg p-4 border border-slate-700/50">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-slate-300">{dist.name}</span>
                <span className="text-lg font-bold" style={{ color: dist.color }}>{dist.value}</span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-1.5">
                <div className="h-1.5 rounded-full" style={{ width: '100%', backgroundColor: dist.color, opacity: 0.8 }}></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
