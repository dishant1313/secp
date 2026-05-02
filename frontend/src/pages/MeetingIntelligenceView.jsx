import React, { useState, useEffect } from 'react';
import { MessageSquare, FileText, CheckCircle2, ChevronRight, ChevronDown, RefreshCw, Send, AlertTriangle, Calendar, User } from 'lucide-react';

export default function MeetingIntelligenceView() {
  const [activeTab, setActiveTab] = useState('analyzer');
  const [transcriptInput, setTranscriptInput] = useState('');
  const [titleInput, setTitleInput] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [archive, setArchive] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [syncingId, setSyncingId] = useState(null);

  const projectId = 1;

  useEffect(() => {
    fetchArchive();
  }, []);

  const fetchArchive = async () => {
    try {
      setLoading(true);
      const res = await fetch(`http://localhost:8000/api/v1/projects/${projectId}/meetings/archive`);
      const json = await res.json();
      setArchive(json);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = async () => {
    if (!transcriptInput.trim() || !titleInput.trim()) return;
    
    try {
      setAnalyzing(true);
      const res = await fetch(`http://localhost:8000/api/v1/projects/${projectId}/meetings/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: titleInput,
          raw_text: transcriptInput
        })
      });
      
      const newMeeting = await res.json();
      setArchive(prev => [newMeeting, ...prev]);
      setTranscriptInput('');
      setTitleInput('');
      setExpandedId(newMeeting.id);
      setActiveTab('archive');
    } catch (err) {
      console.error(err);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSyncJira = async (itemId) => {
    try {
      setSyncingId(itemId);
      const res = await fetch(`http://localhost:8000/api/v1/projects/${projectId}/meetings/action-items/${itemId}/sync`, { method: 'POST' });
      const json = await res.json();
      
      // Update local state to reflect sync
      setArchive(prev => prev.map(meeting => ({
        ...meeting,
        action_items: meeting.action_items.map(item => 
          item.id === itemId 
            ? { ...item, jira_synced: true, jira_ticket_key: json.ticket }
            : item
        )
      })));
    } catch (err) {
      console.error(err);
    } finally {
      setSyncingId(null);
    }
  };

  // Extract all action items from all meetings into a single flat array
  const allActionItems = archive.reduce((acc, meeting) => {
    const items = meeting.action_items.map(item => ({
      ...item,
      meeting_title: meeting.title,
      meeting_date: meeting.created_at
    }));
    return [...acc, ...items];
  }, []);

  return (
    <div className="flex-1 overflow-y-auto p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex justify-between items-end bg-slate-900/50 p-6 rounded-2xl border border-slate-800 backdrop-blur-xl">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <MessageSquare className="w-8 h-8 text-sky-400" />
              Meeting Intelligence
            </h1>
            <p className="text-slate-400 mt-2">Extract actionable insights from unstructured transcripts.</p>
          </div>
          
          <div className="flex bg-slate-800/50 p-1 rounded-xl border border-slate-700">
            <button
              onClick={() => setActiveTab('analyzer')}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${activeTab === 'analyzer' ? 'bg-sky-500/20 text-sky-400 shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
            >
              New Analysis
            </button>
            <button
              onClick={() => setActiveTab('archive')}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${activeTab === 'archive' ? 'bg-sky-500/20 text-sky-400 shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
            >
              Archive
            </button>
            <button
              onClick={() => setActiveTab('action_items')}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${activeTab === 'action_items' ? 'bg-sky-500/20 text-sky-400 shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
            >
              Action Items
            </button>
          </div>
        </div>

        {/* Analyzer Tab */}
        {activeTab === 'analyzer' && (
          <div className="space-y-6">
            <div className="glass-panel p-6 rounded-2xl border border-slate-800">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1">Meeting Title</label>
                  <input 
                    type="text" 
                    value={titleInput}
                    onChange={(e) => setTitleInput(e.target.value)}
                    placeholder="e.g. Weekly Engineering Sync" 
                    className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-sky-500/50 focus:ring-1 focus:ring-sky-500/50 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1">Paste Transcript / Notes</label>
                  <textarea 
                    value={transcriptInput}
                    onChange={(e) => setTranscriptInput(e.target.value)}
                    placeholder="Paste the raw text of your meeting here..." 
                    className="w-full h-96 bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-sky-500/50 focus:ring-1 focus:ring-sky-500/50 transition-all resize-none font-mono text-sm"
                  ></textarea>
                </div>
                <div className="flex justify-end">
                  <button 
                    onClick={handleAnalyze}
                    disabled={analyzing || !transcriptInput.trim() || !titleInput.trim()}
                    className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${
                      analyzing || !transcriptInput.trim() || !titleInput.trim()
                        ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                        : 'bg-sky-600 hover:bg-sky-500 text-white shadow-lg shadow-sky-500/20'
                    }`}
                  >
                    {analyzing ? (
                      <><RefreshCw className="w-5 h-5 animate-spin" /> Analyzing via Gemini...</>
                    ) : (
                      <><MessageSquare className="w-5 h-5" /> Analyze Transcript</>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Archive Tab */}
        {activeTab === 'archive' && (
          <div className="space-y-4">
            {loading ? (
              <div className="text-center py-12 text-slate-500">
                <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4" />
                Loading archive...
              </div>
            ) : archive.length === 0 ? (
              <div className="text-center py-12 text-slate-500">
                No meetings found. Start by analyzing a transcript!
              </div>
            ) : (
              archive.map((meeting) => (
                <div key={meeting.id} className="glass-panel border border-slate-800 rounded-2xl overflow-hidden transition-all">
                  <button 
                    onClick={() => setExpandedId(expandedId === meeting.id ? null : meeting.id)}
                    className="w-full flex items-center justify-between p-6 bg-slate-800/20 hover:bg-slate-800/40 transition-colors"
                  >
                    <div className="flex flex-col items-start text-left">
                      <h3 className="text-lg font-semibold text-white">{meeting.title}</h3>
                      <p className="text-sm text-slate-400 mt-1">
                        {new Date(meeting.created_at).toLocaleDateString()} • {meeting.action_items?.length || 0} Action Items • {meeting.decisions?.length || 0} Decisions
                      </p>
                    </div>
                    {expandedId === meeting.id ? <ChevronDown className="w-5 h-5 text-slate-400" /> : <ChevronRight className="w-5 h-5 text-slate-400" />}
                  </button>
                  
                  {expandedId === meeting.id && (
                    <div className="p-6 border-t border-slate-800 bg-slate-900/50 space-y-6">
                      
                      {/* Summary */}
                      <div>
                        <h4 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-2">
                          <FileText className="w-4 h-4 text-sky-400" /> Summary
                        </h4>
                        <p className="text-slate-300 leading-relaxed bg-slate-800/30 p-4 rounded-xl border border-slate-700/50">
                          {meeting.summary}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Decisions */}
                        <div>
                          <h4 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-2">
                            <AlertTriangle className="w-4 h-4 text-amber-400" /> Decisions Made
                          </h4>
                          <ul className="space-y-2">
                            {meeting.decisions?.map((dec, idx) => (
                              <li key={idx} className="flex items-start gap-2 text-slate-300 bg-slate-800/30 p-3 rounded-lg border border-slate-700/50">
                                <div className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-2 shrink-0"></div>
                                {dec.description}
                              </li>
                            ))}
                            {(!meeting.decisions || meeting.decisions.length === 0) && (
                              <li className="text-slate-500 italic">No decisions recorded.</li>
                            )}
                          </ul>
                        </div>

                        {/* Action Items Mini */}
                        <div>
                          <h4 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Action Items
                          </h4>
                          <ul className="space-y-2">
                            {meeting.action_items?.map((item) => (
                              <li key={item.id} className="flex flex-col gap-1 text-slate-300 bg-slate-800/30 p-3 rounded-lg border border-slate-700/50">
                                <div className="flex items-start gap-2">
                                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-2 shrink-0"></div>
                                  <span>{item.description}</span>
                                </div>
                                <div className="flex items-center gap-4 ml-3 mt-1 text-xs text-slate-500">
                                  {item.owner && <span className="flex items-center gap-1"><User className="w-3 h-3" /> {item.owner}</span>}
                                  {item.due_date && <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {item.due_date}</span>}
                                </div>
                              </li>
                            ))}
                            {(!meeting.action_items || meeting.action_items.length === 0) && (
                              <li className="text-slate-500 italic">No action items recorded.</li>
                            )}
                          </ul>
                        </div>
                      </div>

                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* Action Items Tab */}
        {activeTab === 'action_items' && (
          <div className="glass-panel p-6 rounded-2xl border border-slate-800">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              Global Action Item Tracker
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-700 text-slate-400">
                    <th className="p-3 font-medium">Task Description</th>
                    <th className="p-3 font-medium">Source Meeting</th>
                    <th className="p-3 font-medium">Owner</th>
                    <th className="p-3 font-medium">Due Date</th>
                    <th className="p-3 font-medium">Priority</th>
                    <th className="p-3 font-medium">Jira Sync</th>
                  </tr>
                </thead>
                <tbody>
                  {allActionItems.map((item) => (
                    <tr key={item.id} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                      <td className="p-3 text-slate-200">{item.description}</td>
                      <td className="p-3 text-slate-400 text-sm">{item.meeting_title}</td>
                      <td className="p-3 text-slate-300">
                        {item.owner ? (
                           <span className="flex items-center gap-1"><User className="w-3 h-3 text-slate-500" /> {item.owner}</span>
                        ) : '-'}
                      </td>
                      <td className="p-3 text-slate-300">
                        {item.due_date ? (
                           <span className="flex items-center gap-1"><Calendar className="w-3 h-3 text-slate-500" /> {item.due_date}</span>
                        ) : '-'}
                      </td>
                      <td className="p-3">
                         <span className={`px-2 py-1 rounded-md text-xs font-medium border ${
                          item.priority?.toLowerCase() === 'high' ? 'bg-rose-500/20 text-rose-400 border-rose-500/30' :
                          item.priority?.toLowerCase() === 'medium' ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' :
                          'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                        }`}>
                          {item.priority || 'Medium'}
                        </span>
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
                            className="text-xs px-3 py-1.5 bg-sky-600/20 text-sky-400 hover:bg-sky-600/40 rounded-lg transition-colors flex items-center gap-1"
                          >
                            {syncingId === item.id ? <RefreshCw className="w-3 h-3 animate-spin" /> : null}
                            Sync to Jira
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {allActionItems.length === 0 && (
                    <tr>
                      <td colSpan="6" className="p-6 text-center text-slate-500">
                        No action items found across any meetings.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
