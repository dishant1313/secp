import React, { useState, useEffect } from 'react';
import { Bell, Mail, Hash, Smartphone, Save, Play, RefreshCw, Plus, X, CheckCircle2 } from 'lucide-react';

export default function NotificationSettingsView() {
  const [pref, setPref] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [triggering, setTriggering] = useState(false);
  const [triggerResult, setTriggerResult] = useState(null);
  const [newEmail, setNewEmail] = useState('');

  const projectId = 1;

  useEffect(() => {
    fetchPreferences();
  }, []);

  const fetchPreferences = async () => {
    try {
      setLoading(true);
      const res = await fetch(`http://localhost:8000/api/v1/projects/${projectId}/notifications/preferences`);
      const json = await res.json();
      setPref(json);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const savePreferences = async () => {
    try {
      setSaving(true);
      const res = await fetch(`http://localhost:8000/api/v1/projects/${projectId}/notifications/preferences`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pref)
      });
      const json = await res.json();
      setPref(json);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const triggerScan = async () => {
    try {
      setTriggering(true);
      setTriggerResult(null);
      const res = await fetch(`http://localhost:8000/api/v1/projects/${projectId}/notifications/trigger-scan`, {
        method: 'POST'
      });
      const json = await res.json();
      setTriggerResult(json);
      setTimeout(() => setTriggerResult(null), 5000);
    } catch (err) {
      console.error(err);
    } finally {
      setTriggering(false);
    }
  };

  const addEmail = () => {
    if (newEmail && !pref.alert_emails.includes(newEmail)) {
      setPref({ ...pref, alert_emails: [...pref.alert_emails, newEmail] });
      setNewEmail('');
    }
  };

  const removeEmail = (emailToRemove) => {
    setPref({ ...pref, alert_emails: pref.alert_emails.filter(e => e !== emailToRemove) });
  };

  if (loading || !pref) {
    return <div className="flex items-center justify-center h-full text-slate-400"><RefreshCw className="w-8 h-8 animate-spin" /></div>;
  }

  return (
    <div className="flex-1 overflow-y-auto p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex justify-between items-end bg-slate-900/50 p-6 rounded-2xl border border-slate-800 backdrop-blur-xl">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <Bell className="w-8 h-8 text-amber-400" />
              Alert Routing & Configuration
            </h1>
            <p className="text-slate-400 mt-2">Manage how critical project events are delivered to your team.</p>
          </div>
          <button 
            onClick={savePreferences}
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-lg transition-colors font-medium shadow-lg shadow-amber-500/20"
          >
            {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Settings
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Channels Configuration */}
          <div className="space-y-6">
            
            {/* In-App */}
            <div className={`p-6 rounded-2xl border transition-colors ${pref.in_app_enabled ? 'bg-slate-800/80 border-slate-700' : 'bg-slate-900/50 border-slate-800'}`}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${pref.in_app_enabled ? 'bg-indigo-500/20 text-indigo-400' : 'bg-slate-800 text-slate-500'}`}>
                    <Smartphone className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-200">In-App Notification Center</h3>
                    <p className="text-sm text-slate-400">View alerts directly in DevLens.</p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" checked={pref.in_app_enabled} onChange={(e) => setPref({...pref, in_app_enabled: e.target.checked})} />
                  <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                </label>
              </div>
            </div>

            {/* Email */}
            <div className={`p-6 rounded-2xl border transition-colors ${pref.email_enabled ? 'bg-slate-800/80 border-slate-700' : 'bg-slate-900/50 border-slate-800'}`}>
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${pref.email_enabled ? 'bg-sky-500/20 text-sky-400' : 'bg-slate-800 text-slate-500'}`}>
                    <Mail className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-200">Email Delivery</h3>
                    <p className="text-sm text-slate-400">Send alerts to configured recipients.</p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" checked={pref.email_enabled} onChange={(e) => setPref({...pref, email_enabled: e.target.checked})} />
                  <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                </label>
              </div>
              
              {pref.email_enabled && (
                <div className="space-y-3 pl-12 border-l-2 border-slate-700 ml-4">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Recipient List</label>
                  <div className="space-y-2">
                    {pref.alert_emails.map(email => (
                      <div key={email} className="flex justify-between items-center bg-slate-900 border border-slate-700 px-3 py-2 rounded-lg">
                        <span className="text-slate-300 text-sm">{email}</span>
                        <button onClick={() => removeEmail(email)} className="text-slate-500 hover:text-rose-400"><X className="w-4 h-4" /></button>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input 
                      type="email" 
                      placeholder="Add email address..." 
                      value={newEmail}
                      onChange={e => setNewEmail(e.target.value)}
                      className="flex-1 bg-slate-900 border border-slate-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-amber-500"
                    />
                    <button onClick={addEmail} className="bg-slate-700 text-white px-3 rounded-lg hover:bg-slate-600"><Plus className="w-4 h-4" /></button>
                  </div>
                </div>
              )}
            </div>

            {/* Slack */}
            <div className={`p-6 rounded-2xl border transition-colors ${pref.slack_enabled ? 'bg-slate-800/80 border-slate-700' : 'bg-slate-900/50 border-slate-800'}`}>
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${pref.slack_enabled ? 'bg-rose-500/20 text-rose-400' : 'bg-slate-800 text-slate-500'}`}>
                    <Hash className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-200">Slack Integration</h3>
                    <p className="text-sm text-slate-400">Post alerts directly to a Slack channel.</p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" checked={pref.slack_enabled} onChange={(e) => setPref({...pref, slack_enabled: e.target.checked})} />
                  <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                </label>
              </div>

              {pref.slack_enabled && (
                <div className="space-y-3 pl-12 border-l-2 border-slate-700 ml-4">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Webhook URL</label>
                  <input 
                    type="text" 
                    placeholder="https://hooks.slack.com/services/..." 
                    value={pref.slack_webhook_url || ''}
                    onChange={e => setPref({...pref, slack_webhook_url: e.target.value})}
                    className="w-full bg-slate-900 border border-slate-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-amber-500"
                  />
                  <p className="text-xs text-slate-500">Use "mock" for testing without a real workspace.</p>
                </div>
              )}
            </div>

          </div>

          {/* Test & Triggers Panel */}
          <div>
            <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800 sticky top-8">
              <h3 className="font-bold text-slate-200 mb-2">Simulate System Alerts</h3>
              <p className="text-sm text-slate-400 mb-6">
                Trigger the DevLens alert engine to scan current metrics and dispatch notifications based on your routing preferences above.
              </p>
              
              <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 mb-6 text-sm text-slate-300 space-y-2">
                <p><strong>Heuristics Evaluated:</strong></p>
                <ul className="list-disc pl-5 space-y-1 text-slate-400">
                  <li>Developer Burnout Thresholds</li>
                  <li>Sprint Burndown Deviations</li>
                  <li>Critical Security Vulnerabilities</li>
                </ul>
              </div>

              <button 
                onClick={triggerScan}
                disabled={triggering}
                className="w-full flex justify-center items-center gap-2 px-4 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition-all shadow-lg shadow-indigo-500/20 font-bold"
              >
                {triggering ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Play className="w-5 h-5" />}
                Run System Scan & Dispatch Alerts
              </button>

              {triggerResult && (
                <div className="mt-4 p-4 bg-emerald-900/30 border border-emerald-800 rounded-xl flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-emerald-300">Scan Complete</p>
                    <p className="text-xs text-emerald-400/80 mt-1">Generated and dispatched {triggerResult.alerts_generated} alerts. Check your terminal or Inbox.</p>
                  </div>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
