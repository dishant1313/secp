import React, { useState, useEffect } from 'react';
import { Flame, ShieldCheck, AlertTriangle, Coffee, RefreshCw, User, MessageSquare, Clock, GitCommit, Activity } from 'lucide-react';

export default function BurnoutDetectorView() {
  const [developers, setDevelopers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);
  const projectId = 1;

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await fetch(`http://localhost:8000/api/v1/projects/${projectId}/team/burnout`);
      const json = await res.json();
      setDevelopers(json);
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

  const getStatusColor = (status) => {
    switch (status) {
      case 'Red': return 'bg-rose-500 text-white shadow-rose-500/20';
      case 'Orange': return 'bg-orange-500 text-white shadow-orange-500/20';
      case 'Yellow': return 'bg-amber-400 text-slate-900 shadow-amber-400/20';
      default: return 'bg-emerald-500 text-white shadow-emerald-500/20';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Red': return <Flame className="w-5 h-5" />;
      case 'Orange': return <AlertTriangle className="w-5 h-5" />;
      case 'Yellow': return <Coffee className="w-5 h-5" />;
      default: return <ShieldCheck className="w-5 h-5" />;
    }
  };

  if (loading && developers.length === 0) {
    return <div className="flex items-center justify-center h-full text-slate-400"><RefreshCw className="w-8 h-8 animate-spin" /></div>;
  }

  return (
    <div className="flex-1 overflow-y-auto p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex justify-between items-end bg-slate-900/50 p-6 rounded-2xl border border-slate-800 backdrop-blur-xl">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <Activity className="w-8 h-8 text-rose-400" />
              Developer Burnout Detector
            </h1>
            <p className="text-slate-400 mt-2">Monitor workload patterns to proactively prevent team burnout.</p>
          </div>
          <button 
            onClick={handleScan}
            disabled={scanning}
            className="flex items-center gap-2 px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-lg transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${scanning ? 'animate-spin' : ''}`} />
            {scanning ? 'Updating...' : 'Refresh Metrics'}
          </button>
        </div>

        {developers.length === 0 ? (
          <div className="text-center p-12 glass-panel rounded-2xl">
            <p className="text-slate-400">No developer data found. Refresh metrics to run the heuristic engine.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {developers.map((dev) => (
              <div key={dev.id} className="glass-panel border border-slate-800 rounded-2xl overflow-hidden flex flex-col">
                
                {/* Card Header (Status Color Coded) */}
                <div className={`p-4 flex justify-between items-center ${getStatusColor(dev.status)}`}>
                  <div className="flex items-center gap-3">
                    {getStatusIcon(dev.status)}
                    <div>
                      <h3 className="font-bold text-lg leading-tight">{dev.name}</h3>
                      <p className="opacity-80 text-sm">{dev.role}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold">{dev.burnout_risk_score.toFixed(0)}</div>
                    <div className="text-xs uppercase tracking-wider opacity-80">Risk Score</div>
                  </div>
                </div>

                {/* Card Body (Signals) */}
                <div className="p-6 bg-slate-900/50 flex-1 space-y-4">
                  <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-2">Burnout Signals</h4>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-800/50 p-3 rounded-xl border border-slate-700 flex items-start gap-3">
                      <Clock className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                      <div>
                        <div className="text-lg font-semibold text-slate-200">{dev.after_hours_commits}</div>
                        <div className="text-xs text-slate-400 leading-tight">After-hours commits this sprint</div>
                      </div>
                    </div>

                    <div className="bg-slate-800/50 p-3 rounded-xl border border-slate-700 flex items-start gap-3">
                      <Coffee className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                      <div>
                        <div className="text-lg font-semibold text-slate-200">{dev.consecutive_days_no_break}</div>
                        <div className="text-xs text-slate-400 leading-tight">Days worked without a break</div>
                      </div>
                    </div>

                    <div className="bg-slate-800/50 p-3 rounded-xl border border-slate-700 flex items-start gap-3">
                      <GitCommit className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
                      <div>
                        <div className="text-lg font-semibold text-slate-200">{dev.commit_count}</div>
                        <div className="text-xs text-slate-400 leading-tight">Total commits pushed</div>
                      </div>
                    </div>

                    <div className="bg-slate-800/50 p-3 rounded-xl border border-slate-700 flex items-start gap-3">
                      <MessageSquare className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                      <div>
                        <div className="text-lg font-semibold text-slate-200">{dev.prs_reviewed}</div>
                        <div className="text-xs text-slate-400 leading-tight">PRs reviewed & approved</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Footer (Interventions) */}
                <div className="p-4 border-t border-slate-800 bg-slate-800/20">
                  <div className="text-xs font-semibold text-slate-400 mb-2">Suggested Manager Intervention:</div>
                  {dev.status === 'Red' && (
                    <p className="text-sm text-rose-300 font-medium">⚠️ Critical Risk: Schedule immediate 1:1. Grant a focus day and redistribute PR review load.</p>
                  )}
                  {dev.status === 'Orange' && (
                    <p className="text-sm text-orange-300 font-medium">⚠️ High Risk: Monitor workload. Ensure they take the upcoming weekend off.</p>
                  )}
                  {dev.status === 'Yellow' && (
                    <p className="text-sm text-amber-300">Minor fatigue detected. Ask about blockers in next standup.</p>
                  )}
                  {dev.status === 'Green' && (
                    <p className="text-sm text-emerald-300">Healthy workload patterns. No action needed.</p>
                  )}
                </div>

              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
