import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Activity, GitMerge, CheckCircle, Bug, Clock, Cpu } from 'lucide-react';

export default function SDLCPredictorView() {
  const [metrics, setMetrics] = useState({
    completion_rate: 45.0,
    bug_count: 5,
    dev_time_days: 14,
    estimation_variance: 20.0,
    code_quality_score: 85.0
  });

  const API_URL = "http://127.0.0.1:8000/api/v1/projects/1/sdlc/classify";

  // Using useQuery to fetch predict since sliders act as inputs and we want to auto-recompute
  const { data, isFetching } = useQuery({
    queryKey: ['sdlc-prediction', metrics],
    queryFn: async () => {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(metrics)
      });
      if (!res.ok) throw new Error('API Error');
      return res.json();
    },
    // Adding a small debounce logic naturally via react query would be ideal but for prototype instant is fine
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setMetrics(prev => ({
      ...prev,
      [name]: parseFloat(value)
    }));
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in flex flex-col h-full">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
          <Activity className="text-indigo-400" /> SDLC Phase Classifier
        </h1>
        <p className="text-slate-400 text-sm mt-1">Adjust project metrics below to see how the mathematical heuristic classifies the current lifecycle stage.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1">
        
        {/* Sliders Panel */}
        <div className="glass-card rounded-xl p-6 lg:col-span-2">
          <h3 className="text-lg font-semibold text-white mb-6 border-b border-slate-700 pb-2">Project Metrics Simulator</h3>
          
          <div className="space-y-8">
            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm">
                <label className="text-slate-300 font-medium flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-400"/> Completion Rate</label>
                <span className="bg-slate-800 border border-slate-700 px-2 py-0.5 rounded text-indigo-300 font-mono">{metrics.completion_rate}%</span>
              </div>
              <input type="range" name="completion_rate" min="0" max="100" value={metrics.completion_rate} onChange={handleChange} className="w-full accent-indigo-500" />
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm">
                <label className="text-slate-300 font-medium flex items-center gap-2"><Bug className="w-4 h-4 text-rose-400"/> Current Bug Count</label>
                <span className="bg-slate-800 border border-slate-700 px-2 py-0.5 rounded text-indigo-300 font-mono">{metrics.bug_count}</span>
              </div>
              <input type="range" name="bug_count" min="0" max="50" value={metrics.bug_count} onChange={handleChange} className="w-full accent-rose-500" />
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm">
                <label className="text-slate-300 font-medium flex items-center gap-2"><Clock className="w-4 h-4 text-amber-400"/> Dev Time (Days)</label>
                <span className="bg-slate-800 border border-slate-700 px-2 py-0.5 rounded text-indigo-300 font-mono">{metrics.dev_time_days}</span>
              </div>
              <input type="range" name="dev_time_days" min="0" max="120" value={metrics.dev_time_days} onChange={handleChange} className="w-full accent-amber-500" />
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm">
                <label className="text-slate-300 font-medium flex items-center gap-2"><GitMerge className="w-4 h-4 text-blue-400"/> Estimation Variance</label>
                <span className="bg-slate-800 border border-slate-700 px-2 py-0.5 rounded text-indigo-300 font-mono">{metrics.estimation_variance}%</span>
              </div>
              <input type="range" name="estimation_variance" min="0" max="60" value={metrics.estimation_variance} onChange={handleChange} className="w-full accent-blue-500" />
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm">
                <label className="text-slate-300 font-medium flex items-center gap-2"><Cpu className="w-4 h-4 text-purple-400"/> Code Quality Score</label>
                <span className="bg-slate-800 border border-slate-700 px-2 py-0.5 rounded text-indigo-300 font-mono">{metrics.code_quality_score}/100</span>
              </div>
              <input type="range" name="code_quality_score" min="0" max="100" value={metrics.code_quality_score} onChange={handleChange} className="w-full accent-purple-500" />
            </div>
          </div>
        </div>

        {/* Prediction Display */}
        <div className="glass-panel border-slate-700 rounded-xl p-6 flex flex-col justify-center items-center relative overflow-hidden">
          {/* Decorative background glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-indigo-500/20 blur-3xl rounded-full pointer-events-none"></div>
          
          <h3 className="text-slate-400 text-sm font-medium uppercase tracking-widest mb-2 z-10">Predicted Phase</h3>
          
          <div className={`text-4xl font-bold text-center z-10 text-glow my-6 ${isFetching ? 'opacity-50' : ''}`}>
            {data ? data.predicted_phase : '...'}
          </div>

          <div className="w-full px-4 z-10">
            <div className="flex justify-between text-xs text-slate-400 mb-1">
              <span>Confidence Model</span>
              <span className="text-indigo-300 font-bold">{data ? data.confidence_score : 0}%</span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-indigo-500 to-violet-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${data ? data.confidence_score : 0}%` }}
              ></div>
            </div>
          </div>

          {data && (
            <div className="mt-8 p-3 rounded bg-slate-800/80 border border-slate-700 w-full text-xs text-slate-300 leading-relaxed z-10">
              <span className="text-indigo-400 font-semibold mr-2">Analysis:</span>
              {data.analysis_message}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
