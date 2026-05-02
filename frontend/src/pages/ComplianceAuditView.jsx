import React, { useState, useEffect } from 'react';
import { ShieldCheck, FileKey, History, CheckCircle, XCircle, AlertCircle, RefreshCw } from 'lucide-react';

const API_BASE = 'http://localhost:8000/api/v1';

export default function ComplianceAuditView() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard'); // dashboard, audit
  const [running, setRunning] = useState(false);
  const projectId = 1; // Hardcoded for demo

  useEffect(() => {
    fetchComplianceData();
  }, []);

  const fetchComplianceData = async () => {
    try {
      const res = await fetch(`${API_BASE}/compliance/${projectId}/summary`);
      const json = await res.json();
      setData(json);
    } catch (err) {
      console.error("Failed to load compliance data:", err);
    } finally {
      setLoading(false);
    }
  };

  const runChecks = async () => {
    setRunning(true);
    try {
      await fetch(`${API_BASE}/compliance/${projectId}/run-checks`, { method: 'POST' });
      await fetchComplianceData();
    } catch (err) {
      console.error("Failed to run checks:", err);
    } finally {
      setRunning(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-white">Loading compliance data...</div>;
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
            <ShieldCheck className="w-8 h-8 text-indigo-400" />
            Compliance & Audit
          </h1>
          <p className="text-slate-400 mt-2">
            Verify regulatory standards and review tamper-evident audit trails.
          </p>
        </div>
        <button
          onClick={runChecks}
          disabled={running}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg flex items-center gap-2 font-medium transition-colors shadow-lg shadow-indigo-500/20"
        >
          <RefreshCw className={`w-4 h-4 ${running ? 'animate-spin' : ''}`} />
          {running ? 'Running Scan...' : 'Run Compliance Scan'}
        </button>
      </div>

      {/* Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-2xl border border-slate-700/50 flex items-center gap-4">
          <div className={`p-3 rounded-xl ${
            data?.overall_status === 'Pass' ? 'bg-emerald-500/20 text-emerald-400' :
            data?.overall_status === 'Fail' ? 'bg-red-500/20 text-red-400' :
            'bg-amber-500/20 text-amber-400'
          }`}>
            <ShieldCheck className="w-8 h-8" />
          </div>
          <div>
            <div className="text-sm font-medium text-slate-400">Overall Posture</div>
            <div className="text-2xl font-bold text-white">{data?.overall_status || 'Unknown'}</div>
          </div>
        </div>
        <div className="glass-panel p-6 rounded-2xl border border-slate-700/50 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-indigo-500/20 text-indigo-400">
            <FileKey className="w-8 h-8" />
          </div>
          <div>
            <div className="text-sm font-medium text-slate-400">Standards Tracked</div>
            <div className="text-2xl font-bold text-white">{data?.checks?.length || 0}</div>
          </div>
        </div>
        <div className="glass-panel p-6 rounded-2xl border border-slate-700/50 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-blue-500/20 text-blue-400">
            <History className="w-8 h-8" />
          </div>
          <div>
            <div className="text-sm font-medium text-slate-400">Audit Events</div>
            <div className="text-2xl font-bold text-white">{data?.recent_audits?.length || 0}</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 border-b border-slate-800 pb-px">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`px-4 py-2 font-medium text-sm transition-colors relative ${
            activeTab === 'dashboard' ? 'text-indigo-400' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Compliance Dashboard
          {activeTab === 'dashboard' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500 rounded-t-full shadow-[0_0_8px_rgba(99,102,241,0.8)]" />
          )}
        </button>
        <button
          onClick={() => setActiveTab('audit')}
          className={`px-4 py-2 font-medium text-sm transition-colors relative ${
            activeTab === 'audit' ? 'text-indigo-400' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Audit Trail
          {activeTab === 'audit' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500 rounded-t-full shadow-[0_0_8px_rgba(99,102,241,0.8)]" />
          )}
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'dashboard' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {data?.checks?.map(check => (
            <div key={check.id} className="glass-panel p-6 rounded-2xl border border-slate-700/50 hover:border-slate-600/50 transition-colors">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-white">{check.standard_name}</h3>
                  <p className="text-sm text-slate-400 mt-1">Last run: {new Date(check.last_run).toLocaleString()}</p>
                </div>
                {check.status === 'Pass' && <CheckCircle className="w-6 h-6 text-emerald-400" />}
                {check.status === 'Fail' && <XCircle className="w-6 h-6 text-red-400" />}
                {check.status === 'Partial' && <AlertCircle className="w-6 h-6 text-amber-400" />}
                {check.status === 'Pending' && <RefreshCw className="w-6 h-6 text-slate-400" />}
              </div>
              <div className="mt-4 p-4 rounded-xl bg-slate-900/50 border border-slate-800">
                <p className="text-sm text-slate-300">{check.details || 'No details available. Run scan to populate.'}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'audit' && (
        <div className="glass-panel rounded-2xl border border-slate-700/50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-800/50 text-xs uppercase font-medium text-slate-400">
                <tr>
                  <th className="px-6 py-4">Timestamp</th>
                  <th className="px-6 py-4">Event Type</th>
                  <th className="px-6 py-4">Description</th>
                  <th className="px-6 py-4">Signature Hash</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {data?.recent_audits?.map(log => (
                  <tr key={log.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-slate-400">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2.5 py-1 rounded-md text-xs font-medium bg-slate-800 text-slate-300 border border-slate-700">
                        {log.event_type}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {log.description}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-mono text-xs text-slate-500 truncate w-48" title={log.hash_signature}>
                        {log.hash_signature}
                      </div>
                    </td>
                  </tr>
                ))}
                {(!data?.recent_audits || data.recent_audits.length === 0) && (
                  <tr>
                    <td colSpan="4" className="px-6 py-8 text-center text-slate-500">
                      No audit logs recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
