import React, { useState, useEffect } from 'react';
import { Download, GitPullRequest, Gauge, CheckCircle2, AlertTriangle, Layers, Activity } from 'lucide-react';

export default function ProcessAnalyzerView() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const pRes = await fetch('http://localhost:8000/api/v1/projects');
        const projects = await pRes.json();
        
        if (!projects || projects.length === 0) {
          setError("No projects found. Please link a repository/project first.");
          setLoading(false);
          return;
        }

        const projectId = projects[0].id;
        const res = await fetch(`http://localhost:8000/api/v1/projects/${projectId}/process-analysis`);
        
        if (res.ok) {
          const result = await res.json();
          setData(result);
        } else {
          setError("Failed to fetch process analysis. Check backend.");
        }
      } catch (err) {
        setError("Error connecting to server.");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) return <div className="text-slate-300 p-8 font-medium animate-pulse">Computing ML Heuristics from Telemetry...</div>;
  if (error) return <div className="text-rose-400 p-8">{error}</div>;
  if (!data) return null;

  const scoreColor = data.score >= 70 ? 'text-emerald-400' : data.score >= 40 ? 'text-amber-400' : 'text-rose-400';
  const scoreLine = data.score >= 70 ? 'bg-emerald-400' : data.score >= 40 ? 'bg-amber-400' : 'bg-rose-400';

  return (
    <div className="space-y-6 animate-fade-in p-2 print:p-0 print:text-black">
      
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <GitPullRequest className="w-6 h-6 text-indigo-400" />
            Process Maturity Analyzer
          </h1>
          <p className="text-slate-400 text-sm mt-1">Real-time evaluation based on Github/Jira activity patterns.</p>
        </div>
        <button 
          onClick={() => window.print()}
          className="flex items-center gap-2 bg-indigo-500 hover:bg-indigo-600 shadow-lg shadow-indigo-500/20 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          <Download className="w-4 h-4" />
          Export PDF
        </button>
      </div>

      {/* Main Score Card */}
      <div className="glass-card rounded-xl p-8 border border-slate-700/50 shadow-xl print:shadow-none print:border-gray-300 relative overflow-hidden">
        <div className="absolute -right-16 -top-16 opacity-5 print:hidden">
          <Gauge className="w-64 h-64" />
        </div>
        <div className="flex flex-col lg:flex-row items-center gap-12 relative z-10">
          
          <div className="flex flex-col items-center justify-center shrink-0">
            <div className={`text-6xl font-black ${scoreColor} tracking-tighter drop-shadow-md`}>
              {data.score}
            </div>
            <p className="text-slate-400 text-sm uppercase tracking-widest mt-2 font-semibold">Maturity Score</p>
          </div>

          <div className="flex-1 w-full space-y-4">
             <div>
                <h2 className="text-3xl font-bold text-white print:text-black">{data.classification}</h2>
                <p className="text-slate-400 mt-1">Based on telemetry logic gathered across {data.metrics.sprint_count} milestones/sprints.</p>
             </div>
             
             <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
               <div className={`h-full ${scoreLine} transition-all duration-1000 ease-out`} style={{ width: `${data.score}%` }}></div>
             </div>
             <div className="flex justify-between text-xs text-slate-500 font-semibold uppercase">
                <span>0 (Waterfall)</span>
                <span>50 (Hybrid)</span>
                <span>100 (Agile)</span>
             </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Metrics Column */}
        <div className="glass-card rounded-xl p-6 border border-slate-700/50 print:border-gray-200">
           <h3 className="text-lg font-semibold text-white print:text-black mb-4 flex items-center gap-2">
             <Activity className="w-5 h-5 text-indigo-400" /> Key Metrics
           </h3>
           <div className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-slate-700/50">
                <span className="text-sm font-medium text-slate-400">Avg Cycle Time</span>
                <span className="text-sm font-bold text-white">{data.metrics.avg_sprint_duration_days} days</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-700/50">
                <span className="text-sm font-medium text-slate-400">Variance Pct</span>
                <span className="text-sm font-bold text-white">{data.metrics.completion_variance_pct}%</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-700/50">
                <span className="text-sm font-medium text-slate-400">Tracked Commits</span>
                <span className="text-sm font-bold text-white">{data.metrics.sprint_count} sprints</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-sm font-medium text-slate-400">Ceremony Score</span>
                <span className="text-sm font-bold text-white">{data.metrics.ceremony_frequency_score.toFixed(2)}</span>
              </div>
           </div>
        </div>

        {/* AI Recommendations Column */}
        <div className="md:col-span-2 glass-card rounded-xl p-6 border border-slate-700/50 print:border-gray-200">
           <h3 className="text-lg font-semibold text-white print:text-black mb-4 flex items-center gap-2">
             <Layers className="w-5 h-5 text-indigo-400" /> Strategic Recommendations
           </h3>
           <div className="space-y-3">
             {data.recommendations && data.recommendations.length > 0 ? (
               data.recommendations.map((rec, i) => (
                 <div key={i} className="flex gap-3 bg-indigo-500/5 p-4 rounded-lg border border-indigo-500/10 items-start">
                   {data.score > 60 ? (
                     <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                   ) : (
                     <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                   )}
                   <p className="text-sm text-slate-300 print:text-gray-800 leading-relaxed font-medium">
                     {rec}
                   </p>
                 </div>
               ))
             ) : (
                <div className="text-sm text-slate-400">No specific warnings at this time.</div>
             )}
           </div>
        </div>
      </div>

    </div>
  );
}
