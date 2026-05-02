import React, { useState, useEffect } from 'react';
import { Activity, Bug, Layers, FastForward, Plus, X } from 'lucide-react';

// Temporary icon definition for Dashboard since Target wasn't imported
function Target(props) {
  return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>
}

const ICON_MAP = {
  Layers: Layers,
  Target: Target,
  Bug: Bug,
  FastForward: FastForward,
  Activity: Activity
};

export default function Dashboard() {
  const [data, setData] = useState({ stats: [], anomalies: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', type: 'Web', sdlc_model: 'Agile' });

  const fetchData = async () => {
    try {
      const projectRes = await fetch('http://localhost:8000/api/v1/projects');
      const projects = await projectRes.json();
      
      if (!projects || projects.length === 0) {
        setError(null);
        setData({ stats: [], anomalies: [], noProjects: true });
        setLoading(false);
        return;
      }

      const projectId = projects[0].id;
      const statsRes = await fetch(`http://localhost:8000/api/v1/projects/${projectId}/dashboard/stats`);
      const statsData = await statsRes.json();
      
      setData({ ...statsData, noProjects: false });
      setError(null);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleCreateProject = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch('http://localhost:8000/api/v1/projects/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, org_id: 1 })
      });
      if (res.ok) {
        setShowModal(false);
        setForm({ name: '', description: '', type: 'Web', sdlc_model: 'Agile' });
        setLoading(true);
        await fetchData();
      } else {
        const err = await res.json().catch(() => ({}));
        alert(err.detail || 'Failed to create project');
      }
    } catch {
      alert('Network error');
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return <div className="text-white p-6">Loading dashboard data...</div>;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">SDLC Intelligence</h1>
          <p className="text-slate-400 text-sm mt-1">Cross-project analytics and AI insights</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-indigo-500 hover:bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-lg shadow-indigo-500/20 flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          New Project
        </button>
      </div>

      {/* No projects state */}
      {data.noProjects && (
        <div className="glass-card rounded-xl p-12 text-center border border-slate-700/50">
          <Layers className="w-12 h-12 text-slate-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-white mb-2">No projects yet</h3>
          <p className="text-slate-400 mb-6">Create your first project to get started with SDLC Intelligence.</p>
          <button
            onClick={() => setShowModal(true)}
            className="bg-indigo-500 hover:bg-indigo-600 text-white px-6 py-2.5 rounded-lg text-sm font-medium transition-colors"
          >
            Create Project
          </button>
        </div>
      )}

      {error && <div className="text-red-400 p-4 glass-card rounded-xl border border-red-500/20">{error}</div>}

      {/* Stats cards */}
      {!data.noProjects && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {data.stats && data.stats.map((stat, i) => {
              const IconComp = ICON_MAP[stat.iconType] || Activity;
              return (
                <div key={i} className="glass-card p-5 rounded-xl border border-slate-700/50">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                      <IconComp className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-slate-400 text-sm font-medium">{stat.title}</p>
                      <div className="flex items-baseline gap-2">
                        <h3 className="text-2xl font-bold text-white">{stat.value}</h3>
                        <span className="text-xs text-emerald-400 font-medium">{stat.trend}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 glass-card rounded-xl p-6 h-96">
              <h3 className="text-lg font-semibold text-white mb-4">Sprint Velocity Mapping</h3>
              <div className="flex h-full items-center justify-center border-2 border-dashed border-slate-700/50 rounded-lg">
                <span className="text-slate-500">Chart Visualization Space</span>
              </div>
            </div>
            <div className="glass-card rounded-xl p-6 h-96 flex flex-col">
              <h3 className="text-lg font-semibold text-white mb-4">Recent Audit Anomalies</h3>
              <div className="flex-1 space-y-3 overflow-y-auto pr-2">
                {data.anomalies && data.anomalies.map((anomaly, i) => (
                  <div key={i} className="bg-slate-800/50 p-3 rounded-lg border border-slate-700/50 flex gap-3">
                    <div className="w-2 h-2 mt-1.5 rounded-full bg-amber-400 shrink-0"></div>
                    <div>
                      <p className="text-sm text-slate-200">{anomaly.message}</p>
                      <p className="text-xs text-slate-500 mt-1">{anomaly.time_ago}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {/* New Project Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50" onClick={() => setShowModal(false)}>
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">New Project</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateProject} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Project Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="My Awesome Project"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Description</label>
                <textarea
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  placeholder="Brief description of the project..."
                  rows={3}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Type</label>
                  <select
                    value={form.type}
                    onChange={e => setForm({ ...form, type: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option>Web</option>
                    <option>Mobile</option>
                    <option>API</option>
                    <option>Desktop</option>
                    <option>Embedded</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">SDLC Model</label>
                  <select
                    value={form.sdlc_model}
                    onChange={e => setForm({ ...form, sdlc_model: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option>Agile</option>
                    <option>Waterfall</option>
                    <option>Scrum</option>
                    <option>Kanban</option>
                    <option>DevOps</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-sm font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="flex-1 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white rounded-lg text-sm font-medium transition-colors"
                >
                  {creating ? 'Creating...' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
