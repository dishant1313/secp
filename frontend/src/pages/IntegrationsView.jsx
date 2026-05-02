import React, { useState, useEffect } from 'react';
import { GitCompare, GitBranch, Layout, Plus, RefreshCw, Key, Link as LinkIcon, Database, Terminal, FileJson, Trash2, Code2, Webhook, UploadCloud, Copy, CheckCircle2, Network } from 'lucide-react';

export default function IntegrationsView() {
  const [projectId, setProjectId] = useState(null);
  const [integrations, setIntegrations] = useState([]);
  const [apiKeys, setApiKeys] = useState([]);
  const [webhooks, setWebhooks] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  
  const [activeTab, setActiveTab] = useState('apps'); // apps, keys, webhooks, import

  // Form states
  const [newKeyName, setNewKeyName] = useState('');
  const [newWebhookUrl, setNewWebhookUrl] = useState('');
  const [importFile, setImportFile] = useState(null);
  
  // Manual config state
  const [showManualConfig, setShowManualConfig] = useState(null);
  const [manualConfigForm, setManualConfigForm] = useState({
    target_entity_id: '',
    api_token: '',
    base_url: ''
  });

  useEffect(() => {
    init();
  }, []);

  async function init() {
    try {
      const pRes = await fetch('http://localhost:8000/api/v1/projects');
      const projects = await pRes.json();
      if (projects && projects.length > 0) {
        const pid = projects[0].id;
        setProjectId(pid);
        await Promise.all([
          fetchIntegrations(pid),
          fetchApiKeys(pid),
          fetchWebhooks(pid)
        ]);
      } else {
        setMessage({ text: 'Please create a project first.', type: 'error' });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const fetchIntegrations = async (pId) => {
    const res = await fetch(`http://localhost:8000/api/v1/projects/${pId}/integrations`);
    setIntegrations(await res.json());
  };

  const fetchApiKeys = async (pId) => {
    const res = await fetch(`http://localhost:8000/api/v1/projects/${pId}/api-keys`);
    setApiKeys(await res.json());
  };

  const fetchWebhooks = async (pId) => {
    const res = await fetch(`http://localhost:8000/api/v1/projects/${pId}/webhooks`);
    setWebhooks(await res.json());
  };

  const showMessage = (text, type = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 5000);
  };

  // --- ACTIONS ---

  const handleOAuthConnect = (provider) => {
    // Redirects browser to backend OAuth login route
    window.location.href = `http://localhost:8000/api/v1/projects/${projectId}/integrations/oauth/login/${provider}`;
  };

  const triggerSync = async () => {
    setSyncing(true);
    try {
      await fetch(`http://localhost:8000/api/v1/projects/${projectId}/integrations/sync`, { method: 'POST' });
      showMessage('Background sync triggered.');
      setTimeout(() => fetchIntegrations(projectId), 2000);
    } finally {
      setSyncing(false);
    }
  };

  const saveManualConfig = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`http://localhost:8000/api/v1/projects/${projectId}/integrations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: showManualConfig,
          ...manualConfigForm
        })
      });
      if (res.ok) {
        setShowManualConfig(null);
        fetchIntegrations(projectId);
        showMessage(`${showManualConfig} connected successfully!`);
      } else {
        const err = await res.json().catch(() => ({}));
        showMessage(err.detail || 'Error saving configuration.', 'error');
      }
    } catch (err) {
      showMessage('Network error saving configuration.', 'error');
    }
  };

  const createApiKey = async (e) => {
    e.preventDefault();
    try {
      await fetch(`http://localhost:8000/api/v1/projects/${projectId}/api-keys`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newKeyName })
      });
      setNewKeyName('');
      fetchApiKeys(projectId);
      showMessage('API Key generated.');
    } catch (err) {
      showMessage('Error generating key.', 'error');
    }
  };

  const revokeApiKey = async (id) => {
    await fetch(`http://localhost:8000/api/v1/projects/${projectId}/api-keys/${id}`, { method: 'DELETE' });
    fetchApiKeys(projectId);
  };

  const createWebhook = async (e) => {
    e.preventDefault();
    try {
      await fetch(`http://localhost:8000/api/v1/projects/${projectId}/webhooks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: newWebhookUrl, events: ["scan_completed"] })
      });
      setNewWebhookUrl('');
      fetchWebhooks(projectId);
      showMessage('Webhook registered.');
    } catch (err) {
      showMessage('Error creating webhook.', 'error');
    }
  };

  const deleteWebhook = async (id) => {
    await fetch(`http://localhost:8000/api/v1/projects/${projectId}/webhooks/${id}`, { method: 'DELETE' });
    fetchWebhooks(projectId);
  };

  const handleFileUpload = async (e) => {
    e.preventDefault();
    if (!importFile) return;
    try {
      await fetch(`http://localhost:8000/api/v1/projects/${projectId}/import`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ file_name: importFile.name })
      });
      showMessage(`Successfully imported data from ${importFile.name}.`);
      setImportFile(null);
    } catch (err) {
      showMessage('Upload failed.', 'error');
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    showMessage('Copied to clipboard!');
  };

  if (loading) return <div className="p-8 text-slate-400 flex justify-center"><RefreshCw className="animate-spin w-8 h-8" /></div>;

  return (
    <div className="h-full flex flex-col bg-slate-950 overflow-hidden">
      
      {/* Header */}
      <div className="shrink-0 p-8 border-b border-slate-800 bg-slate-900/50">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
              <Network className="w-8 h-8 text-sky-400" />
              API Gateway & Integrations
            </h1>
            <p className="text-slate-400 mt-2">Connect third-party apps, manage CI/CD access, and configure webhooks.</p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-6 mt-8 border-b border-slate-800">
          <button onClick={() => setActiveTab('apps')} className={`pb-3 font-medium text-sm flex items-center gap-2 border-b-2 transition-colors ${activeTab === 'apps' ? 'border-sky-500 text-sky-400' : 'border-transparent text-slate-400 hover:text-slate-300'}`}>
            <Database className="w-4 h-4" /> App Connections
          </button>
          <button onClick={() => setActiveTab('keys')} className={`pb-3 font-medium text-sm flex items-center gap-2 border-b-2 transition-colors ${activeTab === 'keys' ? 'border-sky-500 text-sky-400' : 'border-transparent text-slate-400 hover:text-slate-300'}`}>
            <Key className="w-4 h-4" /> API Keys
          </button>
          <button onClick={() => setActiveTab('webhooks')} className={`pb-3 font-medium text-sm flex items-center gap-2 border-b-2 transition-colors ${activeTab === 'webhooks' ? 'border-sky-500 text-sky-400' : 'border-transparent text-slate-400 hover:text-slate-300'}`}>
            <Webhook className="w-4 h-4" /> Outbound Webhooks
          </button>
          <button onClick={() => setActiveTab('import')} className={`pb-3 font-medium text-sm flex items-center gap-2 border-b-2 transition-colors ${activeTab === 'import' ? 'border-sky-500 text-sky-400' : 'border-transparent text-slate-400 hover:text-slate-300'}`}>
            <UploadCloud className="w-4 h-4" /> Manual Import
          </button>
        </div>
      </div>

      {message.text && (
        <div className={`mx-8 mt-6 p-4 rounded-xl flex items-center gap-3 font-medium text-sm border
          ${message.type === 'error' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'}`}>
          <CheckCircle2 className="w-5 h-5" /> {message.text}
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-8">
        <div className="max-w-5xl">

          {/* TAB: APPS */}
          {activeTab === 'apps' && (
            <div className="space-y-8 animate-fade-in">
              <div className="flex justify-between items-center bg-slate-900 border border-slate-800 p-4 rounded-xl">
                <div>
                  <h3 className="font-bold text-white">Active Integrations</h3>
                  <p className="text-sm text-slate-400">Tools currently streaming telemetry into DevLens.</p>
                </div>
                <button onClick={triggerSync} disabled={syncing || integrations.length === 0} className="flex items-center gap-2 px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-lg transition-colors text-sm font-medium disabled:opacity-50">
                  <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} /> Force Sync
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {['github', 'jira'].map(provider => {
                  const isActive = integrations.some(i => i.provider === provider);
                  return (
                    <div key={provider} className={`border rounded-2xl p-6 transition-colors ${isActive ? 'bg-slate-800/80 border-sky-500/50' : 'bg-slate-900 border-slate-800'}`}>
                      <div className="flex justify-between items-start mb-6">
                        <div className="flex items-center gap-4">
                          <div className={`p-3 rounded-xl ${provider === 'github' ? 'bg-white text-slate-900' : 'bg-blue-600 text-white'}`}>
                            {provider === 'github' ? <GitBranch className="w-8 h-8" /> : <Layout className="w-8 h-8" />}
                          </div>
                          <div>
                            <h3 className="text-xl font-bold text-white capitalize">{provider}</h3>
                            <p className="text-sm text-slate-400">{provider === 'github' ? 'Code & PRs' : 'Issues & Sprints'}</p>
                          </div>
                        </div>
                        {isActive && <span className="bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">Connected</span>}
                      </div>
                      
                      {!isActive ? (
                        <div className="flex flex-col gap-2">
                          <button onClick={() => handleOAuthConnect(provider)} className="w-full flex justify-center items-center gap-2 py-3 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white rounded-xl font-medium transition-colors">
                            <LinkIcon className="w-4 h-4" /> Connect with OAuth
                          </button>
                          <button onClick={() => {
                            setShowManualConfig(provider);
                            setManualConfigForm({
                              target_entity_id: provider === 'github' ? 'owner/repo' : 'BOARD_ID',
                              api_token: '',
                              base_url: provider === 'github' ? 'https://api.github.com' : 'https://your-domain.atlassian.net'
                            });
                          }} className="w-full flex justify-center items-center gap-2 py-3 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 rounded-xl font-medium transition-colors text-sm">
                            <Terminal className="w-4 h-4" /> Connect Manually
                          </button>
                        </div>
                      ) : (
                        <div className="flex flex-col gap-2">
                          <div className="text-sm text-slate-400 bg-slate-950 p-2 rounded-lg border border-slate-800 mb-2 font-mono flex items-center justify-between">
                            <span className="truncate">Target: {integrations.find(i => i.provider === provider)?.target_entity_id || 'Not set'}</span>
                          </div>
                          <button className="w-full py-3 bg-slate-950 border border-slate-800 text-rose-400 rounded-xl font-medium hover:bg-rose-950/30 transition-colors">
                            Disconnect
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {showManualConfig && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50" onClick={() => setShowManualConfig(null)}>
                  <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-xl font-bold text-white capitalize">Connect {showManualConfig}</h2>
                      <button onClick={() => setShowManualConfig(null)} className="text-slate-400 hover:text-white transition-colors">
                        ✕
                      </button>
                    </div>
                    <form onSubmit={saveManualConfig} className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Target Entity (Repo / Project Key) *</label>
                        <input
                          type="text"
                          required
                          value={manualConfigForm.target_entity_id}
                          onChange={e => setManualConfigForm({ ...manualConfigForm, target_entity_id: e.target.value })}
                          className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Base URL *</label>
                        <input
                          type="url"
                          required
                          value={manualConfigForm.base_url}
                          onChange={e => setManualConfigForm({ ...manualConfigForm, base_url: e.target.value })}
                          className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Personal Access Token *</label>
                        <input
                          type="password"
                          required
                          value={manualConfigForm.api_token}
                          onChange={e => setManualConfigForm({ ...manualConfigForm, api_token: e.target.value })}
                          className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                        />
                      </div>
                      <div className="flex gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => setShowManualConfig(null)}
                          className="flex-1 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-sm font-medium transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="flex-1 px-4 py-2.5 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-sm font-medium transition-colors"
                        >
                          Save Connection
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB: API KEYS */}
          {activeTab === 'keys' && (
            <div className="space-y-8 animate-fade-in">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <h3 className="text-lg font-bold text-white mb-2">Generate CI/CD API Key</h3>
                <p className="text-sm text-slate-400 mb-6">Use these keys in your GitHub Actions or Jenkins pipelines to trigger DevLens scans.</p>
                <form onSubmit={createApiKey} className="flex gap-4">
                  <input 
                    type="text" 
                    placeholder="e.g. Jenkins Production Pipeline" 
                    value={newKeyName}
                    onChange={e => setNewKeyName(e.target.value)}
                    required
                    className="flex-1 bg-slate-950 border border-slate-800 text-white rounded-xl px-4 py-2 focus:outline-none focus:border-sky-500"
                  />
                  <button type="submit" className="flex items-center gap-2 px-6 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-xl font-medium transition-colors">
                    <Plus className="w-4 h-4" /> Generate Key
                  </button>
                </form>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-slate-950 border-b border-slate-800 text-xs font-bold text-slate-500 uppercase tracking-widest">
                    <tr>
                      <th className="p-4">Key Name</th>
                      <th className="p-4">Token</th>
                      <th className="p-4">Last Used</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/50">
                    {apiKeys.filter(k => k.is_active).length === 0 ? (
                      <tr><td colSpan={4} className="p-8 text-center text-slate-500">No active API keys.</td></tr>
                    ) : (
                      apiKeys.filter(k => k.is_active).map(key => (
                        <tr key={key.id} className="hover:bg-slate-800/20">
                          <td className="p-4 font-medium text-slate-200">{key.name}</td>
                          <td className="p-4">
                            <div className="flex items-center gap-2">
                              <code className="text-xs bg-slate-950 text-sky-400 px-2 py-1 rounded font-mono border border-slate-800">
                                {key.key_value.substring(0, 12)}...
                              </code>
                              <button onClick={() => copyToClipboard(key.key_value)} className="text-slate-500 hover:text-white transition-colors"><Copy className="w-4 h-4" /></button>
                            </div>
                          </td>
                          <td className="p-4 text-sm text-slate-400">{key.last_used_at ? new Date(key.last_used_at).toLocaleDateString() : 'Never'}</td>
                          <td className="p-4 text-right">
                            <button onClick={() => revokeApiKey(key.id)} className="text-rose-400 hover:text-rose-300 text-sm font-medium px-3 py-1 bg-rose-500/10 rounded-lg">Revoke</button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB: WEBHOOKS */}
          {activeTab === 'webhooks' && (
            <div className="space-y-8 animate-fade-in">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <h3 className="text-lg font-bold text-white mb-2">Register Webhook</h3>
                <p className="text-sm text-slate-400 mb-6">DevLens will send an HTTP POST to this URL when critical project events occur.</p>
                <form onSubmit={createWebhook} className="flex gap-4">
                  <input 
                    type="url" 
                    placeholder="https://your-service.com/webhook" 
                    value={newWebhookUrl}
                    onChange={e => setNewWebhookUrl(e.target.value)}
                    required
                    className="flex-1 bg-slate-950 border border-slate-800 text-white rounded-xl px-4 py-2 focus:outline-none focus:border-sky-500"
                  />
                  <button type="submit" className="flex items-center gap-2 px-6 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-xl font-medium transition-colors">
                    <Plus className="w-4 h-4" /> Add Webhook
                  </button>
                </form>
              </div>

              <div className="space-y-3">
                {webhooks.length === 0 ? (
                  <div className="p-8 text-center text-slate-500 bg-slate-900 border border-slate-800 rounded-2xl">No webhooks registered.</div>
                ) : (
                  webhooks.map(wh => (
                    <div key={wh.id} className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex justify-between items-center">
                      <div>
                        <code className="text-sm text-slate-300 font-mono">{wh.url}</code>
                        <div className="flex gap-2 mt-2">
                          <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded uppercase tracking-wider border border-slate-700">Events: All</span>
                        </div>
                      </div>
                      <button onClick={() => deleteWebhook(wh.id)} className="p-2 text-slate-500 hover:text-rose-400 transition-colors"><Trash2 className="w-5 h-5" /></button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB: MANUAL IMPORT */}
          {activeTab === 'import' && (
            <div className="animate-fade-in max-w-2xl mx-auto">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center">
                <FileJson className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-white mb-2">Manual Data Import</h3>
                <p className="text-slate-400 mb-8 text-sm">Upload CSV or JSON files containing offline Jira issues or custom metric dumps.</p>
                
                <form onSubmit={handleFileUpload} className="space-y-6">
                  <div className="border-2 border-dashed border-slate-700 hover:border-sky-500 bg-slate-950 p-8 rounded-xl transition-colors relative">
                    <input 
                      type="file" 
                      accept=".csv,.json"
                      onChange={e => setImportFile(e.target.files[0])}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      required
                    />
                    <p className="text-slate-300 font-medium">
                      {importFile ? importFile.name : 'Click to select or drag and drop a file'}
                    </p>
                    <p className="text-xs text-slate-500 mt-2">Supports .CSV, .JSON</p>
                  </div>
                  
                  <button type="submit" disabled={!importFile} className="w-full flex justify-center items-center gap-2 py-3 bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white rounded-xl font-medium transition-colors">
                    <UploadCloud className="w-5 h-5" /> Process Import File
                  </button>
                </form>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
