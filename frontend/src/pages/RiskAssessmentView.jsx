import React, { useState, useEffect } from 'react';
import { AlertTriangle, Clock, Target, ServerCrash, ShieldAlert, Download, Activity, FileText, CheckCircle2 } from 'lucide-react';

export default function RiskAssessmentView() {
  const [priData, setPriData] = useState(null);
  const [risks, setRisks] = useState([]);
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
        
        // Fetch PRI Data
        const priRes = await fetch(`http://localhost:8000/api/v1/projects/${projectId}/risks/pri`);
        if (priRes.ok) {
          const priResult = await priRes.json();
          setPriData(priResult);
        } else {
          setError("Failed to fetch PRI calculation.");
        }

        // Fetch Risk Register
        const riskRes = await fetch(`http://localhost:8000/api/v1/projects/${projectId}/risks/`);
        if (riskRes.ok) {
          const riskResult = await riskRes.json();
          setRisks(riskResult);
        }

      } catch (err) {
        setError("Error connecting to server.");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) return <div className="text-slate-300 p-8 font-medium animate-pulse">Calculating Project Risk Index...</div>;
  if (error) return <div className="text-rose-400 p-8">{error}</div>;
  if (!priData) return null;

  // Visuals for risk levels
  const levelColors = {
    'Critical': 'text-rose-400',
    'Medium': 'text-amber-400',
    'Low': 'text-emerald-400'
  };
  
  const levelBg = {
    'Critical': 'bg-rose-400',
    'Medium': 'bg-amber-400',
    'Low': 'bg-emerald-400'
  };

  const levelColor = levelColors[priData.risk_level] || 'text-slate-400';
  const levelLine = levelBg[priData.risk_level] || 'bg-slate-400';

  return (
    <div className="space-y-6 animate-fade-in p-2 print:p-0 print:text-black">
      
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-indigo-400" />
            Risk Assessment & Mitigation Engine
          </h1>
          <p className="text-slate-400 text-sm mt-1">Real-time Project Risk Index (PRI) and Mitigation strategies.</p>
        </div>
        <button 
          onClick={() => window.print()}
          className="flex items-center gap-2 bg-indigo-500 hover:bg-indigo-600 shadow-lg shadow-indigo-500/20 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          <Download className="w-4 h-4" />
          Export Report
        </button>
      </div>

      {/* Main Score Card */}
      <div className="glass-card rounded-xl p-8 border border-slate-700/50 shadow-xl print:shadow-none print:border-gray-300 relative overflow-hidden">
        <div className="absolute -right-16 -top-16 opacity-5 print:hidden">
          <Activity className="w-64 h-64" />
        </div>
        <div className="flex flex-col lg:flex-row items-center gap-12 relative z-10">
          
          <div className="flex flex-col items-center justify-center shrink-0">
            <div className={`text-6xl font-black ${levelColor} tracking-tighter drop-shadow-md`}>
              {priData.project_risk_index}
            </div>
            <p className="text-slate-400 text-sm uppercase tracking-widest mt-2 font-semibold">PRI Score</p>
          </div>

          <div className="flex-1 w-full space-y-4">
             <div>
                <div className="flex items-center gap-3">
                    <h2 className="text-3xl font-bold text-white print:text-black">{priData.risk_level} Risk Level</h2>
                    {priData.risk_level === 'Critical' && (
                        <span className="px-3 py-1 bg-rose-500/20 border border-rose-500/30 text-rose-400 rounded-full text-xs font-bold uppercase tracking-wider animate-pulse">
                            Action Required
                        </span>
                    )}
                </div>
                <p className="text-slate-400 mt-1">Calculated using live heuristics across Schedule, Scope, and Technical delays.</p>
             </div>
             
             <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
               <div className={`h-full ${levelLine} transition-all duration-1000 ease-out`} style={{ width: `${Math.min(priData.project_risk_index, 100)}%` }}></div>
             </div>
             <div className="flex justify-between text-xs text-slate-500 font-semibold uppercase">
                <span>0 (Safe)</span>
                <span>50 (Warning)</span>
                <span>100 (Critical)</span>
             </div>
          </div>
        </div>
      </div>

      {/* Breakdown Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        <div className="glass-card rounded-xl p-6 border border-slate-700/50">
           <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <Clock className="w-4 h-4 text-sky-400" /> Schedule Risk
              </h3>
              <span className="text-xs font-bold px-2 py-1 bg-slate-800 rounded text-slate-300">Wt: {priData.weights.schedule * 100}%</span>
           </div>
           <div className="text-3xl font-bold text-white mb-1">{priData.breakdown.schedule_risk}%</div>
           <p className="text-xs text-slate-500">Based on sprint velocity shortfalls.</p>
        </div>

        <div className="glass-card rounded-xl p-6 border border-slate-700/50">
           <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <Target className="w-4 h-4 text-emerald-400" /> Scope Risk
              </h3>
              <span className="text-xs font-bold px-2 py-1 bg-slate-800 rounded text-slate-300">Wt: {priData.weights.scope * 100}%</span>
           </div>
           <div className="text-3xl font-bold text-white mb-1">{priData.breakdown.scope_risk}%</div>
           <p className="text-xs text-slate-500">Based on volatile requirements.</p>
        </div>

        <div className="glass-card rounded-xl p-6 border border-slate-700/50">
           <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <ServerCrash className="w-4 h-4 text-rose-400" /> Technical Risk
              </h3>
              <span className="text-xs font-bold px-2 py-1 bg-slate-800 rounded text-slate-300">Wt: {priData.weights.technical_delay * 100}%</span>
           </div>
           <div className="text-3xl font-bold text-white mb-1">{priData.breakdown.technical_delay_risk}%</div>
           <p className="text-xs text-slate-500">Based on unresolved bugs & blockers.</p>
        </div>

      </div>

      {/* Risk Register Table */}
      <div className="glass-card rounded-xl border border-slate-700/50 overflow-hidden">
        <div className="p-6 border-b border-slate-700/50 flex justify-between items-center">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-400" /> Risk Register
            </h3>
            <span className="text-xs bg-indigo-500/20 text-indigo-400 px-2 py-1 rounded font-medium border border-indigo-500/30">
                {risks.length} Identifed Risks
            </span>
        </div>
        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
                <thead className="bg-slate-800/50 text-slate-400">
                    <tr>
                        <th className="px-6 py-4 font-medium">Title</th>
                        <th className="px-6 py-4 font-medium">Category</th>
                        <th className="px-6 py-4 font-medium">Likelihood</th>
                        <th className="px-6 py-4 font-medium">Impact</th>
                        <th className="px-6 py-4 font-medium">Score</th>
                        <th className="px-6 py-4 font-medium">Status</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/50">
                    {risks.length === 0 ? (
                        <tr>
                            <td colSpan="6" className="px-6 py-8 text-center text-slate-500">
                                No manually tracked risks yet. 
                            </td>
                        </tr>
                    ) : (
                        risks.map(risk => (
                            <tr key={risk.id} className="hover:bg-slate-800/30 transition-colors">
                                <td className="px-6 py-4 font-medium text-slate-200">{risk.title}</td>
                                <td className="px-6 py-4 text-slate-400">{risk.category || 'General'}</td>
                                <td className="px-6 py-4 text-slate-400">{risk.likelihood || '-'} / 5</td>
                                <td className="px-6 py-4 text-slate-400">{risk.impact || '-'} / 5</td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 rounded text-xs font-bold ${risk.score >= 12 ? 'bg-rose-500/20 text-rose-400' : 'bg-slate-700 text-slate-300'}`}>
                                        {risk.score || '-'}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <span className="text-emerald-400 flex items-center gap-1 text-xs font-medium bg-emerald-400/10 px-2 py-1 rounded-full w-fit">
                                        <CheckCircle2 className="w-3 h-3" /> {risk.status}
                                    </span>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
      </div>

    </div>
  );
}
