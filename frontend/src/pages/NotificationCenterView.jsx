import React, { useState, useEffect } from 'react';
import { Bell, ShieldAlert, Flame, Activity, CheckCircle2, XCircle, Clock, Smartphone, Mail, Hash, RefreshCw } from 'lucide-react';

export default function NotificationCenterView() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const projectId = 1;

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const res = await fetch(`http://localhost:8000/api/v1/projects/${projectId}/notifications/logs`);
      const json = await res.json();
      setLogs(json);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
    // Refresh logs every 10 seconds to simulate a live inbox
    const interval = setInterval(fetchLogs, 10000);
    return () => clearInterval(interval);
  }, []);

  const getAlertIcon = (type) => {
    switch (type.toLowerCase()) {
      case 'burnout': return <Flame className="w-5 h-5 text-rose-500" />;
      case 'security': return <ShieldAlert className="w-5 h-5 text-red-500" />;
      case 'risk': return <Activity className="w-5 h-5 text-amber-500" />;
      default: return <Bell className="w-5 h-5 text-indigo-500" />;
    }
  };

  const getChannelIcon = (channel) => {
    switch (channel.toLowerCase()) {
      case 'inapp': return <Smartphone className="w-4 h-4" />;
      case 'email': return <Mail className="w-4 h-4" />;
      case 'slack': return <Hash className="w-4 h-4" />;
      default: return <Bell className="w-4 h-4" />;
    }
  };

  if (loading && logs.length === 0) {
    return <div className="flex items-center justify-center h-full text-slate-400"><RefreshCw className="w-8 h-8 animate-spin" /></div>;
  }

  return (
    <div className="flex-1 overflow-y-auto p-8 bg-slate-950">
      <div className="max-w-4xl mx-auto">
        
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <Bell className="w-6 h-6 text-amber-400" />
              Notification Inbox
            </h1>
            <p className="text-slate-400 mt-1">History of all alerts dispatched by DevLens.</p>
          </div>
          <button onClick={fetchLogs} className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors text-sm font-medium border border-slate-700">
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
        </div>

        {logs.length === 0 ? (
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-12 text-center">
            <Bell className="w-12 h-12 text-slate-600 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-bold text-slate-300">No Notifications</h3>
            <p className="text-slate-500 mt-2">Your inbox is clean. System scans have not triggered any recent alerts.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {logs.map((log) => (
              <div key={log.id} className="bg-slate-900 border border-slate-800 p-5 rounded-xl flex gap-4 hover:border-slate-700 transition-colors group">
                
                {/* Icon Column */}
                <div className="shrink-0 mt-1 bg-slate-950 p-2 rounded-lg border border-slate-800">
                  {getAlertIcon(log.alert_type)}
                </div>
                
                {/* Content Column */}
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start mb-1">
                    <h4 className="font-bold text-slate-200 capitalize">{log.alert_type} Alert</h4>
                    <span className="text-xs text-slate-500 flex items-center gap-1 shrink-0">
                      <Clock className="w-3 h-3" />
                      {new Date(log.created_at).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-slate-400 text-sm leading-relaxed mb-3 pr-4">
                    {log.message}
                  </p>
                  
                  {/* Footer Meta */}
                  <div className="flex items-center gap-4">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-slate-800 text-slate-300 border border-slate-700">
                      {getChannelIcon(log.channel)}
                      {log.channel}
                    </span>
                    
                    {log.status === 'Sent' ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Delivered
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-rose-400">
                        <XCircle className="w-3.5 h-3.5" /> Failed
                      </span>
                    )}
                  </div>
                </div>

              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
