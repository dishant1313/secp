import React, { useState, useEffect } from 'react';
import { Users, AlertCircle, RefreshCw, BarChart2, ShieldAlert } from 'lucide-react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function TeamHealthView() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);
  const projectId = 1;

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await fetch(`http://localhost:8000/api/v1/projects/${projectId}/team/health`);
      const json = await res.json();
      setData(json);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleScan = async () => {
    try {
      setScanning(true);
      await fetch(`http://localhost:8000/api/v1/projects/${projectId}/team/scan`, { method: 'POST' });
      await fetchData();
    } catch (err) {
      console.error(err);
    } finally {
      setScanning(false);
    }
  };

  if (loading && !data) {
    return <div className="flex items-center justify-center h-full text-slate-400"><RefreshCw className="w-8 h-8 animate-spin" /></div>;
  }

  // Format data for Radar chart
  const radarData = data ? [
    { subject: 'Knowledge Dist.', A: data.knowledge_distribution_score, fullMark: 100 },
    { subject: 'Responsiveness', A: data.responsiveness_score, fullMark: 100 },
    { subject: 'Cross-team Collab', A: data.cross_team_collaboration_score, fullMark: 100 },
    { subject: 'Comm Frequency', A: data.communication_frequency_score, fullMark: 100 },
    { subject: 'Review Partic.', A: data.review_participation_score, fullMark: 100 },
  ] : [];

  return (
    <div className="flex-1 overflow-y-auto p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex justify-between items-end bg-slate-900/50 p-6 rounded-2xl border border-slate-800 backdrop-blur-xl">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <Users className="w-8 h-8 text-indigo-400" />
              Team Collaboration Health
            </h1>
            <p className="text-slate-400 mt-2">Analyze communication patterns and identify bottlenecks or knowledge silos.</p>
          </div>
          <button 
            onClick={handleScan}
            disabled={scanning}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${scanning ? 'animate-spin' : ''}`} />
            {scanning ? 'Running Analysis...' : 'Run Team Analysis'}
          </button>
        </div>

        {data && data.developers.length === 0 ? (
          <div className="text-center p-12 glass-panel rounded-2xl">
            <p className="text-slate-400">No team data found. Run a team analysis to simulate/fetch data.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* TCI Score & Radar */}
            <div className="glass-panel p-6 rounded-2xl border border-slate-800 lg:col-span-1 flex flex-col items-center">
              <h2 className="text-lg font-semibold text-white mb-4 w-full text-left">Team Collaboration Index (TCI)</h2>
              <div className="relative w-48 h-48 flex items-center justify-center rounded-full border-8 border-slate-800 mb-6">
                <div className="text-center">
                  <div className="text-5xl font-bold text-indigo-400">{data?.team_collaboration_index.toFixed(0)}</div>
                  <div className="text-sm text-slate-500 uppercase tracking-widest mt-1">Score</div>
                </div>
                {/* Simulated circular progress */}
                <svg className="absolute top-0 left-0 w-full h-full transform -rotate-90">
                  <circle cx="96" cy="96" r="88" fill="transparent" stroke="currentColor" strokeWidth="8" className="text-indigo-500" strokeDasharray={`${(data?.team_collaboration_index / 100) * 553} 553`} />
                </svg>
              </div>

              <div className="w-full h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                    <PolarGrid stroke="#334155" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                    <Radar name="Team" dataKey="A" stroke="#818cf8" fill="#818cf8" fillOpacity={0.5} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b' }} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Silos and Bottlenecks */}
            <div className="glass-panel p-6 rounded-2xl border border-slate-800 lg:col-span-2 space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-rose-400" />
                  Knowledge Silos Detected
                </h2>
                {data?.silos.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {data.silos.map((silo, idx) => (
                      <div key={idx} className="bg-slate-800/50 border border-rose-500/20 p-4 rounded-xl flex justify-between items-center">
                        <span className="text-rose-200 font-medium">{silo.module}</span>
                        <span className="text-xs px-2 py-1 bg-rose-500/20 text-rose-400 rounded-md">Only known by {silo.owner}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-400 text-sm">No knowledge silos detected. Great job cross-training!</p>
                )}
              </div>

              <div className="h-px bg-slate-800 w-full" />

              <div>
                <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-amber-400" />
                  Bottleneck Developers
                </h2>
                {data?.bottlenecks.length > 0 ? (
                  <div className="space-y-4">
                    {data.bottlenecks.map((dev) => (
                      <div key={dev.id} className="bg-amber-900/10 border border-amber-500/20 p-4 rounded-xl">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="text-amber-300 font-medium">{dev.name} <span className="text-slate-500 text-sm">({dev.role})</span></h3>
                            <p className="text-sm text-slate-400 mt-1">Reviewing {dev.prs_reviewed} PRs — high single-point-of-failure risk.</p>
                          </div>
                          <div className="text-right">
                            <span className="block text-xl font-bold text-amber-400">{dev.review_participation_score.toFixed(0)}%</span>
                            <span className="text-xs text-slate-500 uppercase">Review Load</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-400 text-sm">No bottleneck developers detected. Review load is balanced.</p>
                )}
              </div>
            </div>

            {/* Developer Activity Overview */}
            <div className="glass-panel p-6 rounded-2xl border border-slate-800 lg:col-span-3">
              <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                <BarChart2 className="w-5 h-5 text-sky-400" />
                Team Collaboration & Review Activity
              </h2>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data?.developers} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                    <XAxis dataKey="name" stroke="#64748b" tick={{ fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <YAxis stroke="#64748b" tick={{ fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <Tooltip 
                      cursor={{ fill: '#1e293b' }}
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px' }}
                    />
                    <Bar dataKey="collaboration_score" name="Collaboration Score" fill="#818cf8" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="prs_reviewed" name="PRs Reviewed" fill="#38bdf8" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}
