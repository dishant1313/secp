import React, { useState, useCallback } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useDropzone } from 'react-dropzone';
import { Brain, AlertCircle, FileText, Check, Loader2, UploadCloud, FileType } from 'lucide-react';

export default function NLPEngineerView() {
  const [text, setText] = useState('');
  const [activeTab, setActiveTab] = useState('upload'); // 'upload' or 'text'
  const [uploadedFile, setUploadedFile] = useState(null);

  const API_URL_TEXT = "http://127.0.0.1:8000/api/v1/projects/1/requirements/extract";
  const API_URL_DOC = "http://127.0.0.1:8000/api/v1/projects/1/documents/upload";

  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles?.length > 0) {
      setUploadedFile(acceptedFiles[0]);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    },
    maxFiles: 1
  });

  const mutation = useMutation({
    mutationFn: async () => {
      let res;
      if (activeTab === 'upload' && uploadedFile) {
        const formData = new FormData();
        formData.append('file', uploadedFile);
        res = await fetch(API_URL_DOC, {
          method: 'POST',
          body: formData
        });
      } else {
        res = await fetch(API_URL_TEXT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ raw_text: text })
        });
      }
      
      if (!res.ok) throw new Error('API Error');
      return res.json();
    }
  });

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in relative h-full flex flex-col">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
          <Brain className="text-indigo-400" /> NLP Requirements Extractor
        </h1>
        <p className="text-slate-400 text-sm mt-1">Upload SRS Documents (PDF/Docx) or paste raw text to auto-extract structured requirements.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1">
        {/* Input Panel */}
        <div className="glass-card rounded-xl p-0 flex flex-col h-[600px] overflow-hidden">
          <div className="flex border-b border-slate-700 bg-slate-800/50 shrink-0">
            <button 
              onClick={() => setActiveTab('upload')}
              className={`flex-1 py-3 text-sm font-medium transition-colors ${activeTab === 'upload' ? 'text-indigo-400 border-b-2 border-indigo-500' : 'text-slate-400 hover:text-slate-300'}`}
            >
              Document Upload
            </button>
            <button 
              onClick={() => setActiveTab('text')}
              className={`flex-1 py-3 text-sm font-medium transition-colors ${activeTab === 'text' ? 'text-indigo-400 border-b-2 border-indigo-500' : 'text-slate-400 hover:text-slate-300'}`}
            >
              Raw Text
            </button>
          </div>

          <div className="p-5 flex-1 flex flex-col">
            {activeTab === 'text' ? (
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="flex-1 bg-slate-900 border border-slate-700 rounded-lg p-4 text-slate-200 resize-none focus:outline-none focus:border-indigo-500/50 shadow-inner"
                placeholder="Paste raw requirements text here..."
              />
            ) : (
                <div 
                  {...getRootProps()} 
                  className={`flex-1 border-2 border-dashed rounded-xl flex flex-col items-center justify-center p-6 text-center transition-all cursor-pointer
                    ${isDragActive ? 'border-indigo-500 bg-indigo-500/10' : 'border-slate-700 bg-slate-900 hover:border-slate-500 hover:bg-slate-800/80'}
                    ${uploadedFile ? 'border-indigo-500/50 bg-indigo-500/5' : ''}
                  `}
                >
                  <input {...getInputProps()} />
                  {uploadedFile ? (
                    <>
                      <FileType className="w-16 h-16 text-indigo-400 mb-4" />
                      <p className="text-slate-200 font-medium text-lg">{uploadedFile.name}</p>
                      <p className="text-slate-400 text-sm mt-2">{(uploadedFile.size / 1024).toFixed(1)} KB</p>
                      <p className="text-indigo-400 text-sm mt-4 font-medium hover:underline">Click to change file</p>
                    </>
                  ) : (
                    <>
                      <UploadCloud className="w-16 h-16 text-slate-500 mb-4" />
                      <p className="text-slate-300 text-lg font-medium">Drag & drop your SRS document here</p>
                      <p className="text-slate-500 text-sm mt-2">Supports .PDF and .DOCX files</p>
                      <span className="mt-6 bg-slate-800 text-slate-300 px-4 py-2 rounded border border-slate-700 text-sm font-medium">Browse Files</span>
                    </>
                  )}
                </div>
            )}

            <button
              onClick={() => mutation.mutate()}
              disabled={mutation.isPending || (activeTab === 'text' ? !text : !uploadedFile)}
              className="mt-4 w-full bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white py-3 rounded-lg font-medium shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2 disabled:opacity-50 transition-all shrink-0"
            >
              {mutation.isPending ? <Loader2 className="animate-spin w-5 h-5" /> : <Brain className="w-5 h-5" />}
              {mutation.isPending ? 'Processing NLP Pipeline...' : 'Extract Requirements ->'}
            </button>
          </div>
        </div>

        {/* Output Panel */}
        <div className="glass-panel border-slate-700 rounded-xl p-5 overflow-y-auto h-[600px] relative">
          <div className="sticky top-0 bg-slate-800/90 backdrop-blur pb-3 mb-2 z-10">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-300">Extracted Candidates</span>
              {mutation.data?.requirements && (
                <span className="bg-indigo-500/20 text-indigo-300 px-2.5 py-1 rounded-full text-xs font-semibold">
                  {mutation.data.requirements.length} Found
                </span>
              )}
            </div>
            {/* Summary Stats Bar */}
            {mutation.data?.requirements?.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {['Functional', 'Non-Functional', 'Constraint', 'Assumption'].map(type => {
                  const count = mutation.data.requirements.filter(r => r.type === type).length;
                  if (count === 0) return null;
                  return (
                    <span key={type} className="text-[10px] bg-slate-900 text-slate-400 px-2 py-1 rounded border border-slate-700">
                      {type}: {count}
                    </span>
                  );
                })}
                <span className="text-[10px] bg-slate-900 text-emerald-400 px-2 py-1 rounded border border-emerald-500/20">
                  Avg Confidence: {(mutation.data.requirements.reduce((sum, r) => sum + (r.confidence_score || 0), 0) / mutation.data.requirements.length).toFixed(1)}%
                </span>
              </div>
            )}
          </div>

          {!mutation.data && !mutation.isPending && (
            <div className="h-full flex flex-col items-center justify-center text-slate-500 pb-20">
              <Brain className="w-12 h-12 mb-3 opacity-20" />
              <p>Awaiting text or document upload</p>
            </div>
          )}

          <div className="space-y-4">
            {mutation.data?.requirements?.map((req, i) => (
              <div key={i} className="bg-slate-800 border border-slate-700 p-4 rounded-lg hover:border-slate-600 transition-colors animate-fade-in" style={{animationDelay: `${i * 100}ms`}}>
                <div className="flex justify-between items-start mb-2">
                  <span className="bg-slate-900 px-2 py-1 rounded text-xs font-mono text-slate-400 border border-slate-700">
                    {req.proposed_id}
                  </span>
                  <div className="flex gap-2 flex-wrap justify-end">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                      req.type === 'Functional' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' :
                      req.type === 'Non-Functional' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' :
                      req.type === 'Constraint' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                      'bg-teal-500/10 text-teal-400 border border-teal-500/20'
                    }`}>
                      {req.type}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                      req.priority === 'Must Have' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                      req.priority === 'Should Have' ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20' :
                      'bg-slate-700/50 text-slate-400 border border-slate-600/50'
                    }`}>
                      {req.priority}
                    </span>
                    {req.risk_level && (
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                        req.risk_level === 'High' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                        req.risk_level === 'Medium' ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20' :
                        'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      }`}>
                        Risk: {req.risk_level}
                      </span>
                    )}
                    <span className="bg-slate-700/50 px-2 py-0.5 rounded text-xs text-slate-300 border border-slate-600/50">
                      Conf: {typeof req.confidence_score === 'number' ? req.confidence_score.toFixed(1) : req.confidence_score}%
                    </span>
                  </div>
                </div>

                {req.title && (
                  <h4 className="text-sm font-semibold text-white mt-2">{req.title}</h4>
                )}
                
                <p className="text-slate-300 text-sm my-2 leading-relaxed">{req.description}</p>

                {/* Source Hint */}
                {req.source_hint && req.source_hint !== 'General' && (
                  <div className="flex items-center gap-1.5 mt-1">
                    <FileText className="w-3 h-3 text-slate-500" />
                    <span className="text-[11px] text-slate-500">Source: {req.source_hint}</span>
                  </div>
                )}

                {/* Dependencies */}
                {req.dependencies && req.dependencies.length > 0 && (
                  <div className="mt-2 flex items-center gap-2 flex-wrap">
                    <span className="text-[11px] text-slate-500">Depends on:</span>
                    {req.dependencies.map((dep, di) => (
                      <span key={di} className="text-[11px] bg-indigo-500/10 text-indigo-300 px-2 py-0.5 rounded border border-indigo-500/20">
                        {dep}
                      </span>
                    ))}
                  </div>
                )}
                
                {req.is_ambiguous && (
                  <div className="mt-3 bg-rose-500/10 border border-rose-500/20 p-2.5 rounded-md flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs text-rose-300 font-medium">Ambiguous Language Detected</p>
                      <p className="text-xs text-rose-400/80 mt-0.5">Vague terms: {req.ambiguous_terms?.join(', ')}</p>
                    </div>
                  </div>
                )}
                
                <div className="mt-4 flex justify-end">
                  <button className="text-xs bg-indigo-500 hover:bg-indigo-600 text-white px-3 py-1.5 rounded flex items-center gap-1 transition-colors">
                    <Check className="w-3 h-3" /> Approve & Save
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
