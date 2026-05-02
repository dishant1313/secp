import React, { useState, useEffect } from 'react';
import { ShieldAlert, RefreshCw, Layers, TrendingUp, AlertTriangle, Bug, Code, FileText, CheckCircle2 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer } from 'recharts';

export default function TechDebtTrackerView() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [syncingId, setSyncingId] = useState(null);
  const projectId = 1;

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const res = await fetch(`http://localhost:8000/api/v1/projects/${projectId}/debt/dashboard`);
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
      await fetch(`http://localhost:8000/api/v1/projects/${projectId}/debt/scan`, { method: 'POST' });
      await fetchDashboard();
    } catch (err) {
      console.error(err);
    } finally {
      setScanning(false);
    }
  };

  const handleSyncJira = async (itemId) => {
    try {
      setSyncingId(itemId);
      const res = await fetch(`http://localhost:8000/api/v1/projects/${projectId}/debt/jira-sync/${itemId}`, { method: 'POST' });
      const json = await res.json();
      
      // Update local state to reflect sync
      setData(prev => ({
        ...prev,
        backlog: prev.backlog.map(item => 
          item.id === itemId 
            ? { ...item, jira_synced: true, jira_ticket_key: json.ticket }
            : item
        )
      }));
    } catch (err) {
      console.error(err);
    } finally {
      setSyncingId(null);
    }
  };

  const getHeatmapColor = (score) => {
    if (score < 20) return 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400';
    if (score < 50) return 'bg-amber-500/20 border-amber-500/50 text-amber-400';
    if (score < 100) return 'bg-orange-500/20 border-orange-500/50 text-orange-400';
    return 'bg-rose-500/20 border-rose-500/50 text-rose-400';
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'Code': return <Code className="w-4 h-4 text-blue-400" />;
      case 'Design': return <Layers className="w-4 h-4 text-purple-400" />;
      case 'Test': return <CheckCircle2 className="w-4 h-4 text-emerald-400" />;
      case 'Documentation': return <FileText className="w-4 h-4 text-slate-400" />;
      default: return <Bug className="w-4 h-4 text-orange-400" />;
    }
  };

  if (loading && !data) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <RefreshCw className="w-8 h-8 text-indigo-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex justify-between items-center bg-slate-900/50 p-6 rounded-2xl border border-slate-800 backdrop-blur-xl">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <ShieldAlert className="w-8 h-8 text-rose-500" />
              Technical Debt Tracker
            </h1>
            <p className="text-slate-400 mt-2">Continuously measure and prioritize code health.</p>
          </div>
          <button 
            onClick={handleScan}
            disabled={scanning}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${
              scanning 
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20'
            }`}
          >
            <RefreshCw className={`w-5 h-5 ${scanning ? 'animate-spin' : ''}`} />
            {scanning ? 'Scanning Codebase...' : 'Trigger Deep Scan'}
          </button>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col items-center justify-center text-center">
            <h3 className="text-slate-400 font-medium mb-2">Technical Debt Ratio (TDR)</h3>
            <div className={`text-5xl font-bold ${data?.tdr_percentage > 5 ? 'text-rose-500' : 'text-emerald-500'}`}>
              {data?.tdr_percentage || 0}%
            </div>
            <p className="text-sm text-slate-500 mt-2">Remediation vs. Dev Cost</p>
          </div>
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col items-center justify-center text-center">
            <h3 className="text-slate-400 font-medium mb-2">Total Remediation Time</h3>
            <div className="text-5xl font-bold text-amber-500">
              {data?.total_remediation_hours || 0}
              <span className="text-xl ml-1">hrs</span>
            </div>
            <p className="text-sm text-slate-500 mt-2">Estimated effort to clear debt</p>
          </div>
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col items-center justify-center text-center">
            <h3 className="text-slate-400 font-medium mb-2">Detected Debt Items</h3>
            <div className="text-5xl font-bold text-blue-500">
              {data?.total_debt_items || 0}
            </div>
            <p className="text-sm text-slate-500 mt-2">Active issues in backlog</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Heatmap */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-400" />
              Module Debt Heatmap
            </h2>
            <div className="grid grid-cols-2 gap-4">
              {data?.heatmap?.map((node, idx) => (
                <div key={idx} className={`p-4 rounded-xl border ${getHeatmapColor(node.debt_score)}`}>
                  <div className="font-semibold">{node.module}</div>
                  <div className="text-sm mt-2 flex justify-between">
                    <span>Score: {Math.round(node.debt_score)}</span>
                    <span className="flex items-center gap-1">
                      {node.critical_issues > 0 && <AlertTriangle className="w-4 h-4" />}
                      {node.critical_issues} Critical
                    </span>
                  </div>
                </div>
              ))}
              {(!data?.heatmap || data.heatmap.length === 0) && (
                <div className="col-span-2 text-center text-slate-500 py-8">No data. Run a scan.</div>
              )}
            </div>
          </div>

          {/* Trend Chart */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-400" />
              Debt Accumulation Trend
            </h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data?.trend || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis dataKey="sprint" stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <RechartsTooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f8fafc' }}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="net_debt" name="Net Debt" stroke="#ef4444" strokeWidth={3} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="paid_down" name="Paid Down" stroke="#10b981" strokeWidth={2} />
                  <Line type="monotone" dataKey="accrued" name="New Accrued" stroke="#f59e0b" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Backlog */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800">
           <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-indigo-400" />
            Prioritized Debt Backlog
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-700 text-slate-400">
                  <th className="p-3 font-medium">Issue</th>
                  <th className="p-3 font-medium">Module</th>
                  <th className="p-3 font-medium">Severity</th>
                  <th className="p-3 font-medium">Effort (hrs)</th>
                  <th className="p-3 font-medium">Impact Score</th>
                  <th className="p-3 font-medium">Jira Sync</th>
                </tr>
              </thead>
              <tbody>
                {data?.backlog?.map((item) => (
                  <tr key={item.id} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                    <td className="p-3">
                      <div className="flex items-center gap-2 text-slate-200">
                        {getCategoryIcon(item.category)}
                        {item.title}
                      </div>
                    </td>
                    <td className="p-3 text-slate-400">{item.module}</td>
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded-md text-xs font-medium border ${
                        item.severity === 'Critical' ? 'bg-rose-500/20 text-rose-400 border-rose-500/30' :
                        item.severity === 'High' ? 'bg-orange-500/20 text-orange-400 border-orange-500/30' :
                        item.severity === 'Medium' ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' :
                        'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                      }`}>
                        {item.severity}
                      </span>
                    </td>
                    <td className="p-3 text-slate-300 font-mono">{item.remediation_hours}h</td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <div className="w-full bg-slate-700 rounded-full h-1.5 max-w-[60px]">
                          <div 
                            className={`h-1.5 rounded-full ${item.impact_score > 70 ? 'bg-rose-500' : 'bg-amber-500'}`}
                            style={{ width: `${item.impact_score}%` }}
                          ></div>
                        </div>
                        <span className="text-xs text-slate-400">{item.impact_score}</span>
                      </div>
                    </td>
                    <td className="p-3">
                      {item.jira_synced ? (
                        <span className="text-emerald-400 text-sm font-medium flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4" />
                          {item.jira_ticket_key}
                        </span>
                      ) : (
                        <button 
                          onClick={() => handleSyncJira(item.id)}
                          disabled={syncingId === item.id}
                          className="text-xs px-3 py-1.5 bg-indigo-600/20 text-indigo-400 hover:bg-indigo-600/40 rounded-lg transition-colors flex items-center gap-1"
                        >
                          {syncingId === item.id ? <RefreshCw className="w-3 h-3 animate-spin" /> : null}
                          Sync to Jira
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {(!data?.backlog || data.backlog.length === 0) && (
                  <tr>
                    <td colSpan="6" className="p-6 text-center text-slate-500">
                      No technical debt issues found. Clean codebase!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
