import React, { useState, useEffect } from 'react';
import { FileText, RefreshCw, Printer, AlertCircle, Save, CheckCircle2, TrendingUp, TrendingDown, Target, ThumbsUp, ThumbsDown, BrainCircuit } from 'lucide-react';

export default function SprintRetroView() {
  const [sprints, setSprints] = useState([]);
  const [selectedSprintId, setSelectedSprintId] = useState('');
  const [retroData, setRetroData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  
  // Edit mode state
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    summary: '',
    what_went_well: '',
    what_didnt_go_well: '',
    root_causes: ''
  });

  const projectId = 1;

  useEffect(() => {
    fetchSprints();
  }, []);

  const fetchSprints = async () => {
    try {
      setLoading(true);
      const res = await fetch(`http://localhost:8000/api/v1/projects/${projectId}/sprints`);
      const json = await res.json();
      setSprints(json);
      if (json.length > 0) {
        setSelectedSprintId(json[0].id);
        fetchRetro(json[0].id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchRetro = async (sprintId) => {
    try {
      setLoading(true);
      const res = await fetch(`http://localhost:8000/api/v1/projects/${projectId}/sprints/${sprintId}/retro`);
      if (res.ok) {
        const json = await res.json();
        setRetroData(json);
        setEditForm({
          summary: json.summary,
          what_went_well: json.what_went_well,
          what_didnt_go_well: json.what_didnt_go_well,
          root_causes: json.root_causes
        });
      } else {
        setRetroData(null);
      }
    } catch (err) {
      console.error(err);
      setRetroData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSprintChange = (e) => {
    const sid = e.target.value;
    setSelectedSprintId(sid);
    if (sid) fetchRetro(sid);
  };

  const generateRetro = async () => {
    if (!selectedSprintId) return;
    try {
      setGenerating(true);
      const res = await fetch(`http://localhost:8000/api/v1/projects/${projectId}/sprints/${selectedSprintId}/retro/generate`, {
        method: 'POST'
      });
      const json = await res.json();
      setRetroData(json);
      setEditForm({
        summary: json.summary,
        what_went_well: json.what_went_well,
        what_didnt_go_well: json.what_didnt_go_well,
        root_causes: json.root_causes
      });
      setIsEditing(false);
    } catch (err) {
      console.error(err);
    } finally {
      setGenerating(false);
    }
  };

  const saveRetro = async () => {
    try {
      setSaving(true);
      const res = await fetch(`http://localhost:8000/api/v1/projects/${projectId}/sprints/${selectedSprintId}/retro`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm)
      });
      const json = await res.json();
      setRetroData(json);
      setIsEditing(false);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const currentSprint = sprints.find(s => s.id.toString() === selectedSprintId?.toString());

  return (
    <div className="flex-1 overflow-y-auto p-8 bg-slate-950 retro-print-container">
      <div className="max-w-5xl mx-auto space-y-6">
        
        {/* Header - Hidden in Print */}
        <div className="flex justify-between items-center bg-slate-900/50 p-6 rounded-2xl border border-slate-800 backdrop-blur-xl print-hidden">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <FileText className="w-8 h-8 text-fuchsia-400" />
              Sprint Retrospective
            </h1>
            <p className="text-slate-400 mt-2">AI-generated, data-driven sprint reviews.</p>
          </div>
          
          <div className="flex items-center gap-4">
            <select 
              value={selectedSprintId} 
              onChange={handleSprintChange}
              className="bg-slate-800 border border-slate-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:border-fuchsia-500"
            >
              <option value="">Select a Sprint</option>
              {sprints.map(s => (
                <option key={s.id} value={s.id}>{s.name} ({s.status})</option>
              ))}
            </select>
            
            {retroData && (
              <button 
                onClick={handlePrint}
                className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors border border-slate-700"
              >
                <Printer className="w-4 h-4" /> Export PDF
              </button>
            )}
          </div>
        </div>

        {/* Loading / Empty State (Hidden in Print) */}
        {!selectedSprintId && (
          <div className="text-center p-12 glass-panel rounded-2xl print-hidden">
            <p className="text-slate-400">Please select a sprint to view or generate its retrospective.</p>
          </div>
        )}
        
        {selectedSprintId && !retroData && !loading && (
          <div className="text-center p-16 glass-panel rounded-2xl border border-dashed border-slate-700 print-hidden">
            <BrainCircuit className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-white mb-2">No Retrospective Found</h2>
            <p className="text-slate-400 mb-6 max-w-md mx-auto">Click below to aggregate metrics from Jira/GitHub and use Gemini to generate a narrative sprint review.</p>
            <button 
              onClick={generateRetro}
              disabled={generating}
              className="flex items-center gap-2 px-6 py-3 bg-fuchsia-600 hover:bg-fuchsia-500 text-white rounded-xl transition-all shadow-lg shadow-fuchsia-500/20 mx-auto"
            >
              {generating ? <RefreshCw className="w-5 h-5 animate-spin" /> : <RefreshCw className="w-5 h-5" />}
              {generating ? 'Aggregating Data & AI Processing...' : 'Generate AI Retrospective'}
            </button>
          </div>
        )}

        {/* The Document View (Visible in Print) */}
        {retroData && (
          <div className="bg-white text-slate-900 rounded-2xl p-10 shadow-2xl relative">
            
            {/* Print Only Header */}
            <div className="hidden print-block mb-8 border-b-2 border-slate-200 pb-4">
              <h1 className="text-3xl font-black text-slate-900">Sprint Retrospective</h1>
              <p className="text-slate-500 font-medium">Generated by DevLens AI</p>
            </div>

            {/* Document Toolbar (Hidden in Print) */}
            <div className="absolute top-6 right-6 flex items-center gap-2 print-hidden">
              {isEditing ? (
                <>
                  <button onClick={() => setIsEditing(false)} className="px-3 py-1.5 text-sm font-medium text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-md transition-colors">Cancel</button>
                  <button 
                    onClick={saveRetro} 
                    disabled={saving}
                    className="flex items-center gap-2 px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium rounded-md transition-colors"
                  >
                    {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    Save Changes
                  </button>
                </>
              ) : (
                <>
                   <button 
                    onClick={generateRetro} 
                    disabled={generating}
                    title="Regenerate with AI"
                    className="p-2 text-slate-400 hover:text-fuchsia-600 hover:bg-fuchsia-50 rounded-md transition-colors"
                  >
                    <RefreshCw className={`w-4 h-4 ${generating ? 'animate-spin' : ''}`} />
                  </button>
                  <button onClick={() => setIsEditing(true)} className="px-4 py-1.5 border border-slate-300 text-slate-700 hover:bg-slate-50 text-sm font-medium rounded-md transition-colors">
                    Edit Narrative
                  </button>
                </>
              )}
            </div>

            <div className="space-y-10">
              {/* Title & Meta */}
              <div>
                <h2 className="text-4xl font-black tracking-tight mb-2">{currentSprint?.name || 'Sprint'} Retro</h2>
                <div className="flex gap-6 text-sm font-medium text-slate-500">
                  <span className="flex items-center gap-1"><Target className="w-4 h-4" /> Goal: {currentSprint?.goal || 'Not specified'}</span>
                  <span>Date: {new Date(retroData.created_at).toLocaleDateString()}</span>
                </div>
              </div>

              {/* Summary */}
              <div className="bg-slate-50 p-6 rounded-xl border border-slate-100">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-3">Executive Summary</h3>
                {isEditing ? (
                  <textarea 
                    value={editForm.summary} 
                    onChange={e => setEditForm({...editForm, summary: e.target.value})}
                    className="w-full bg-white border border-slate-300 rounded p-3 text-slate-700 focus:outline-none focus:ring-2 focus:ring-fuchsia-500" 
                    rows={3}
                  />
                ) : (
                  <p className="text-lg leading-relaxed text-slate-800 font-medium">{retroData.summary}</p>
                )}
              </div>

              {/* Key Metrics Dashboard */}
              <div>
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Key Metrics</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="border border-slate-200 p-4 rounded-xl flex flex-col items-center justify-center text-center">
                    <span className="text-3xl font-black text-indigo-600 mb-1">{retroData.key_metrics.completed_points} / {retroData.key_metrics.planned_points}</span>
                    <span className="text-xs font-semibold text-slate-500 uppercase">Points Delivered</span>
                  </div>
                  <div className="border border-slate-200 p-4 rounded-xl flex flex-col items-center justify-center text-center">
                    <span className="text-3xl font-black text-emerald-600 mb-1">{retroData.key_metrics.prs_merged}</span>
                    <span className="text-xs font-semibold text-slate-500 uppercase">PRs Merged</span>
                  </div>
                  <div className="border border-slate-200 p-4 rounded-xl flex flex-col items-center justify-center text-center">
                    <span className="text-3xl font-black text-rose-600 mb-1">{retroData.key_metrics.bugs_introduced}</span>
                    <span className="text-xs font-semibold text-slate-500 uppercase">Bugs Introduced</span>
                  </div>
                  <div className="border border-slate-200 p-4 rounded-xl flex flex-col items-center justify-center text-center">
                    <span className="text-3xl font-black text-amber-600 mb-1">{retroData.key_metrics.blocked_tasks_count}</span>
                    <span className="text-xs font-semibold text-slate-500 uppercase">Tasks Blocked</span>
                  </div>
                </div>
              </div>

              {/* Narrative Sections */}
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-lg font-bold text-emerald-700 flex items-center gap-2 mb-3">
                    <ThumbsUp className="w-5 h-5" /> What Went Well
                  </h3>
                  {isEditing ? (
                    <textarea 
                      value={editForm.what_went_well} 
                      onChange={e => setEditForm({...editForm, what_went_well: e.target.value})}
                      className="w-full bg-white border border-slate-300 rounded p-3 text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500" 
                      rows={5}
                    />
                  ) : (
                    <p className="text-slate-600 leading-relaxed bg-emerald-50/50 p-4 rounded-xl border border-emerald-100">{retroData.what_went_well}</p>
                  )}
                </div>

                <div>
                  <h3 className="text-lg font-bold text-rose-700 flex items-center gap-2 mb-3">
                    <ThumbsDown className="w-5 h-5" /> What Didn't Go Well
                  </h3>
                  {isEditing ? (
                    <textarea 
                      value={editForm.what_didnt_go_well} 
                      onChange={e => setEditForm({...editForm, what_didnt_go_well: e.target.value})}
                      className="w-full bg-white border border-slate-300 rounded p-3 text-slate-700 focus:outline-none focus:ring-2 focus:ring-rose-500" 
                      rows={5}
                    />
                  ) : (
                    <p className="text-slate-600 leading-relaxed bg-rose-50/50 p-4 rounded-xl border border-rose-100">{retroData.what_didnt_go_well}</p>
                  )}
                </div>
              </div>

              {/* Root Causes */}
              <div>
                <h3 className="text-lg font-bold text-amber-700 flex items-center gap-2 mb-3">
                  <AlertCircle className="w-5 h-5" /> Root Cause Analysis
                </h3>
                {isEditing ? (
                  <textarea 
                    value={editForm.root_causes} 
                    onChange={e => setEditForm({...editForm, root_causes: e.target.value})}
                    className="w-full bg-white border border-slate-300 rounded p-3 text-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-500" 
                    rows={4}
                  />
                ) : (
                  <p className="text-slate-600 leading-relaxed bg-amber-50/50 p-4 rounded-xl border border-amber-100">{retroData.root_causes}</p>
                )}
              </div>

              {/* Action Items */}
              <div>
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 border-b border-slate-200 pb-2">AI Suggested Action Items for Next Sprint</h3>
                <ul className="space-y-3">
                  {retroData.action_items?.map((item) => (
                    <li key={item.id} className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg border border-slate-200">
                      <CheckCircle2 className="w-5 h-5 text-slate-300 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-slate-700 font-medium">{item.description}</p>
                        <p className="text-xs font-semibold text-slate-500 mt-1 uppercase">Owner: <span className="text-indigo-600">{item.owner}</span></p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

            </div>
          </div>
        )}
      </div>

      {/* Print Specific CSS included inline to avoid touching global CSS for this prototype */}
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          body * { visibility: hidden; }
          .retro-print-container, .retro-print-container * { visibility: visible; }
          .retro-print-container {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            height: 100%;
            padding: 0 !important;
            background: white !important;
          }
          .print-hidden { display: none !important; }
          .print-block { display: block !important; }
          .shadow-2xl { box-shadow: none !important; }
        }
      `}} />
    </div>
  );
}
