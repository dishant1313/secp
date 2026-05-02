import React, { useState, useEffect, useRef } from 'react';
import { FileBarChart, RefreshCw, Printer, Send, Settings, CheckCircle2, AlertTriangle, TrendingUp, Mail, Plus, X } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function StakeholderReportView() {
  const [reports, setReports] = useState([]);
  const [selectedReportId, setSelectedReportId] = useState('');
  const [reportData, setReportData] = useState(null);
  
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [emailing, setEmailing] = useState(false);
  const [emailSuccess, setEmailSuccess] = useState(false);

  // Form State
  const [reportType, setReportType] = useState('Monthly Executive Summary');
  const [reportTitle, setReportTitle] = useState('April 2026 Update');
  const [config, setConfig] = useState({
    companyName: 'Acme Corp',
    primaryColor: '#4f46e5', // Indigo 600
    sections: {
      executiveSummary: true,
      healthAndProgress: true,
      riskForecast: true,
      velocityChart: true
    }
  });

  const [recipients, setRecipients] = useState(['stakeholder@acmecorp.com']);
  const [newEmail, setNewEmail] = useState('');

  const projectId = 1;
  const printRef = useRef(null);

  // Mock chart data for the report
  const velocityData = [
    { name: 'Sprint 1', points: 30 },
    { name: 'Sprint 2', points: 35 },
    { name: 'Sprint 3', points: 32 },
    { name: 'Sprint 4', points: 40 },
    { name: 'Sprint 5', points: 38 },
  ];

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const res = await fetch(`http://localhost:8000/api/v1/projects/${projectId}/reports`);
      const json = await res.json();
      setReports(json);
      if (json.length > 0) {
        setSelectedReportId(json[0].id);
        fetchReportData(json[0].id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchReportData = async (id) => {
    try {
      setLoading(true);
      const res = await fetch(`http://localhost:8000/api/v1/projects/${projectId}/reports/${id}`);
      if (res.ok) {
        const json = await res.json();
        setReportData(json);
        setConfig(json.config);
      } else {
        setReportData(null);
      }
    } catch (err) {
      console.error(err);
      setReportData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleReportChange = (e) => {
    const rid = e.target.value;
    setSelectedReportId(rid);
    if (rid) fetchReportData(rid);
  };

  const generateReport = async () => {
    try {
      setGenerating(true);
      const res = await fetch(`http://localhost:8000/api/v1/projects/${projectId}/reports/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          report_type: reportType,
          title: reportTitle,
          config: config
        })
      });
      const json = await res.json();
      setReportData(json);
      setSelectedReportId(json.id);
      // Refresh list
      fetchReports();
    } catch (err) {
      console.error(err);
    } finally {
      setGenerating(false);
    }
  };

  const addRecipient = () => {
    if (newEmail && !recipients.includes(newEmail)) {
      setRecipients([...recipients, newEmail]);
      setNewEmail('');
    }
  };

  const removeRecipient = (email) => {
    setRecipients(recipients.filter(e => e !== email));
  };

  const emailReport = async () => {
    if (!reportData || recipients.length === 0) return;
    
    try {
      setEmailing(true);
      // For the prototype, we send the raw HTML of the print area (simplified)
      // In a real app, the backend would render a PDF or a proper HTML email template.
      const htmlContent = printRef.current ? printRef.current.innerHTML : "<p>Report content</p>";
      
      const res = await fetch(`http://localhost:8000/api/v1/projects/${projectId}/reports/${selectedReportId}/email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipients: recipients,
          html_content: `<html><body><h1>${reportData.title}</h1><br/>${htmlContent}</body></html>`
        })
      });
      
      if (res.ok) {
        setEmailSuccess(true);
        setTimeout(() => setEmailSuccess(false), 3000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setEmailing(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const toggleSection = (section) => {
    setConfig({
      ...config,
      sections: {
        ...config.sections,
        [section]: !config.sections[section]
      }
    });
  };

  return (
    <div className="flex h-full bg-slate-950 overflow-hidden print:overflow-visible">
      
      {/* Configuration Sidebar - Hidden in Print */}
      <div className="w-80 bg-slate-900 border-r border-slate-800 flex flex-col h-full print:hidden shrink-0">
        <div className="p-6 border-b border-slate-800">
          <h2 className="text-xl font-bold text-white flex items-center gap-2 mb-1">
            <FileBarChart className="w-6 h-6 text-indigo-400" />
            Report Config
          </h2>
          <p className="text-xs text-slate-400">Translate tech metrics to business impact.</p>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Report Details</h3>
            
            <div>
              <label className="block text-xs text-slate-500 mb-1">Report Type</label>
              <select 
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="Weekly Status">Weekly Status</option>
                <option value="Sprint Review">Sprint Review</option>
                <option value="Monthly Executive Summary">Monthly Executive Summary</option>
                <option value="Risk Summary">Risk Summary</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-500 mb-1">Report Title</label>
              <input 
                type="text" 
                value={reportTitle}
                onChange={(e) => setReportTitle(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Branding</h3>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Company Name</label>
              <input 
                type="text" 
                value={config.companyName}
                onChange={(e) => setConfig({...config, companyName: e.target.value})}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Primary Color</label>
              <div className="flex items-center gap-2">
                <input 
                  type="color" 
                  value={config.primaryColor}
                  onChange={(e) => setConfig({...config, primaryColor: e.target.value})}
                  className="w-8 h-8 rounded cursor-pointer border-0 p-0"
                />
                <span className="text-sm font-mono text-slate-400">{config.primaryColor}</span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Sections</h3>
            <label className="flex items-center gap-3 cursor-pointer group">
              <input type="checkbox" checked={config.sections.executiveSummary} onChange={() => toggleSection('executiveSummary')} className="w-4 h-4 rounded border-slate-700 bg-slate-800 text-indigo-500 focus:ring-offset-slate-900" />
              <span className="text-sm text-slate-300 group-hover:text-white transition-colors">Executive Summary</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer group">
              <input type="checkbox" checked={config.sections.healthAndProgress} onChange={() => toggleSection('healthAndProgress')} className="w-4 h-4 rounded border-slate-700 bg-slate-800 text-indigo-500 focus:ring-offset-slate-900" />
              <span className="text-sm text-slate-300 group-hover:text-white transition-colors">Health & Progress</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer group">
              <input type="checkbox" checked={config.sections.riskForecast} onChange={() => toggleSection('riskForecast')} className="w-4 h-4 rounded border-slate-700 bg-slate-800 text-indigo-500 focus:ring-offset-slate-900" />
              <span className="text-sm text-slate-300 group-hover:text-white transition-colors">Risk Forecast</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer group">
              <input type="checkbox" checked={config.sections.velocityChart} onChange={() => toggleSection('velocityChart')} className="w-4 h-4 rounded border-slate-700 bg-slate-800 text-indigo-500 focus:ring-offset-slate-900" />
              <span className="text-sm text-slate-300 group-hover:text-white transition-colors">Velocity Chart</span>
            </label>
          </div>

        </div>
        
        <div className="p-6 border-t border-slate-800 bg-slate-900/50">
          <button 
            onClick={generateReport}
            disabled={generating}
            className="w-full flex justify-center items-center gap-2 px-4 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition-all shadow-lg shadow-indigo-500/20 font-semibold"
          >
            {generating ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Settings className="w-5 h-5" />}
            Generate New Report
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden print:overflow-visible bg-slate-100">
        
        {/* Top Action Bar - Hidden in print */}
        <div className="h-16 bg-white border-b border-slate-200 flex justify-between items-center px-8 shrink-0 print:hidden z-10 shadow-sm">
          <div className="flex items-center gap-4">
            <span className="text-sm font-semibold text-slate-500 uppercase tracking-widest">History:</span>
            <select 
              value={selectedReportId}
              onChange={handleReportChange}
              className="bg-slate-50 border border-slate-200 text-slate-700 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-indigo-500 min-w-[250px]"
            >
              <option value="">-- Select Past Report --</option>
              {reports.map(r => (
                <option key={r.id} value={r.id}>{r.title} ({new Date(r.created_at).toLocaleDateString()})</option>
              ))}
            </select>
          </div>
          
          <div className="flex items-center gap-3">
            <button 
              onClick={handlePrint}
              disabled={!reportData}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-medium rounded-lg transition-colors disabled:opacity-50"
            >
              <Printer className="w-4 h-4" /> Export PDF
            </button>
            
            <div className="relative group">
              <button 
                disabled={!reportData}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50 shadow-md"
              >
                <Mail className="w-4 h-4" /> Email Report
              </button>
              
              {/* Email Dropdown Tool */}
              {reportData && (
                <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-xl shadow-2xl border border-slate-200 p-4 hidden group-hover:block hover:block z-50">
                  <h4 className="font-bold text-slate-800 mb-3">Distribute Report</h4>
                  <div className="space-y-2 mb-4">
                    {recipients.map(email => (
                      <div key={email} className="flex justify-between items-center bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg text-sm">
                        <span className="text-slate-600 truncate">{email}</span>
                        <button onClick={() => removeRecipient(email)} className="text-slate-400 hover:text-rose-500"><X className="w-4 h-4" /></button>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2 mb-4">
                    <input 
                      type="email" 
                      placeholder="Add email..." 
                      value={newEmail}
                      onChange={e => setNewEmail(e.target.value)}
                      className="flex-1 border border-slate-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-indigo-500"
                    />
                    <button onClick={addRecipient} className="bg-slate-800 text-white p-2 rounded-lg hover:bg-slate-700"><Plus className="w-4 h-4" /></button>
                  </div>
                  
                  <button 
                    onClick={emailReport}
                    disabled={emailing || recipients.length === 0}
                    className="w-full flex justify-center items-center gap-2 bg-indigo-600 text-white py-2 rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50"
                  >
                    {emailing ? <RefreshCw className="w-4 h-4 animate-spin" /> : (emailSuccess ? <CheckCircle2 className="w-4 h-4" /> : <Send className="w-4 h-4" />)}
                    {emailing ? 'Sending via SMTP...' : (emailSuccess ? 'Sent!' : 'Send Now')}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* The Report Document Container */}
        <div className="flex-1 overflow-y-auto p-8 print:p-0">
          {!reportData ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 print:hidden">
              <FileBarChart className="w-16 h-16 mb-4 opacity-20" />
              <p>Configure and generate an executive report to view it here.</p>
            </div>
          ) : (
            <div 
              ref={printRef}
              className="max-w-[800px] mx-auto bg-white shadow-2xl print:shadow-none min-h-[1056px] (A4 approximate) p-12 print:p-0 report-document"
              style={{ '--brand-color': config.primaryColor }}
            >
              
              {/* Brand Header */}
              <div className="flex justify-between items-end border-b-4 pb-6 mb-8" style={{ borderBottomColor: 'var(--brand-color)' }}>
                <div>
                  <h1 className="text-4xl font-black text-slate-900 tracking-tight">{reportData.title}</h1>
                  <p className="text-lg font-medium mt-1" style={{ color: 'var(--brand-color)' }}>{reportData.report_type}</p>
                </div>
                <div className="text-right">
                  <h2 className="text-2xl font-bold text-slate-300 uppercase tracking-widest">{config.companyName}</h2>
                  <p className="text-sm font-semibold text-slate-500 mt-1">{new Date(reportData.created_at).toLocaleDateString()}</p>
                </div>
              </div>

              <div className="space-y-10">
                {/* Executive Summary */}
                {config.sections.executiveSummary && (
                  <section>
                    <h3 className="flex items-center gap-2 text-xl font-bold text-slate-800 mb-4 border-b border-slate-100 pb-2">
                      <TrendingUp className="w-5 h-5" style={{ color: 'var(--brand-color)' }} />
                      Executive Summary
                    </h3>
                    <p className="text-slate-700 leading-relaxed text-justify">
                      {reportData.generated_content?.executive_summary}
                    </p>
                  </section>
                )}

                {/* Velocity Chart */}
                {config.sections.velocityChart && (
                  <section>
                    <h3 className="flex items-center gap-2 text-xl font-bold text-slate-800 mb-4 border-b border-slate-100 pb-2">
                      <FileBarChart className="w-5 h-5" style={{ color: 'var(--brand-color)' }} />
                      Delivery Velocity Trend
                    </h3>
                    <div className="h-64 w-full bg-slate-50 rounded-xl p-4 border border-slate-100">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={velocityData}>
                          <defs>
                            <linearGradient id="colorPoints" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor={config.primaryColor} stopOpacity={0.3}/>
                              <stop offset="95%" stopColor={config.primaryColor} stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                          <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                          <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dx={-10} />
                          <Tooltip 
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                          />
                          <Area type="monotone" dataKey="points" stroke={config.primaryColor} strokeWidth={3} fillOpacity={1} fill="url(#colorPoints)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </section>
                )}

                {/* Health & Progress */}
                {config.sections.healthAndProgress && (
                  <section>
                    <h3 className="flex items-center gap-2 text-xl font-bold text-slate-800 mb-4 border-b border-slate-100 pb-2">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                      Health & Progress
                    </h3>
                    <div className="bg-slate-50 p-5 rounded-xl border-l-4" style={{ borderLeftColor: 'var(--brand-color)' }}>
                      <p className="text-slate-700 leading-relaxed">
                        {reportData.generated_content?.health_and_progress}
                      </p>
                    </div>
                  </section>
                )}

                {/* Risk Forecast */}
                {config.sections.riskForecast && (
                  <section>
                    <h3 className="flex items-center gap-2 text-xl font-bold text-slate-800 mb-4 border-b border-slate-100 pb-2">
                      <AlertTriangle className="w-5 h-5 text-rose-500" />
                      Risk Forecast & Impact
                    </h3>
                    <div className="bg-rose-50 p-5 rounded-xl border border-rose-100">
                      <p className="text-slate-800 leading-relaxed font-medium">
                        {reportData.generated_content?.risk_forecast}
                      </p>
                    </div>
                  </section>
                )}
              </div>

              {/* Footer */}
              <div className="mt-16 pt-6 border-t border-slate-200 text-center text-sm font-semibold text-slate-400 uppercase tracking-widest">
                Generated securely via DevLens AI
              </div>

            </div>
          )}
        </div>
      </div>
      
      {/* Print CSS */}
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          body * { visibility: hidden; }
          .report-document, .report-document * { visibility: visible; }
          .report-document {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            height: 100%;
            margin: 0 !important;
            padding: 2cm !important;
          }
        }
      `}} />
    </div>
  );
}
