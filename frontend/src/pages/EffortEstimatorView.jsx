import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Calculator, ListTodo, Brain, Users, DollarSign, Database, LineChart, Network, Layers } from 'lucide-react';

export default function EffortEstimatorView() {
  const [params, setParams] = useState({
    features_count: 10,
    complexity: 5,
    team_size: 3,
    hourly_rate: 50.0
  });

  const API_URL = "http://127.0.0.1:8000/api/v1/projects/1/estimations/predict";

  const { data, isFetching } = useQuery({
    queryKey: ['estimation-prediction', params],
    queryFn: async () => {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params)
      });
      if (!res.ok) throw new Error('API Error');
      return res.json();
    },
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setParams(prev => ({
      ...prev,
      [name]: parseFloat(value)
    }));
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);
  };

  return (
    <div className="space-y-6 animate-fade-in flex flex-col h-full max-w-7xl mx-auto p-2 print:p-0 print:text-black">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
          <Calculator className="text-indigo-400 w-6 h-6" /> ML-Based Effort & Cost Estimator
        </h1>
        <p className="text-slate-400 text-sm mt-1">Simulate multiple cost estimation models (COCOMO II, Use Case Points, Random Forest) side-by-side.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 flex-1">
        
        {/* Sliders Panel */}
        <div className="glass-card rounded-xl p-6 xl:col-span-1 border border-slate-700/50">
          <h3 className="text-lg font-semibold text-white mb-6 border-b border-slate-700 pb-2">Project Parameters</h3>
          
          <div className="space-y-8">
            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm">
                <label className="text-slate-300 font-medium flex items-center gap-2">
                    <ListTodo className="w-4 h-4 text-emerald-400"/> Features / Stories
                </label>
                <span className="bg-slate-800 border border-slate-700 px-2 py-0.5 rounded text-indigo-300 font-mono">{params.features_count}</span>
              </div>
              <input type="range" name="features_count" min="1" max="100" value={params.features_count} onChange={handleChange} className="w-full accent-indigo-500" />
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm">
                <label className="text-slate-300 font-medium flex items-center gap-2">
                    <Brain className="w-4 h-4 text-rose-400"/> Avg. Complexity
                </label>
                <span className="bg-slate-800 border border-slate-700 px-2 py-0.5 rounded text-indigo-300 font-mono">{params.complexity} / 10</span>
              </div>
              <input type="range" name="complexity" min="1" max="10" value={params.complexity} onChange={handleChange} className="w-full accent-rose-500" />
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm">
                <label className="text-slate-300 font-medium flex items-center gap-2">
                    <Users className="w-4 h-4 text-amber-400"/> Team Size
                </label>
                <span className="bg-slate-800 border border-slate-700 px-2 py-0.5 rounded text-indigo-300 font-mono">{params.team_size}</span>
              </div>
              <input type="range" name="team_size" min="1" max="20" value={params.team_size} onChange={handleChange} className="w-full accent-amber-500" />
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm">
                <label className="text-slate-300 font-medium flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-blue-400"/> Hourly Blended Rate
                </label>
                <span className="bg-slate-800 border border-slate-700 px-2 py-0.5 rounded text-indigo-300 font-mono">${params.hourly_rate}</span>
              </div>
              <input type="range" name="hourly_rate" min="10" max="250" step="5" value={params.hourly_rate} onChange={handleChange} className="w-full accent-blue-500" />
            </div>
          </div>
        </div>

        {/* Prediction Display */}
        <div className="xl:col-span-2 space-y-6">
            
            {/* Main Ensemble Card */}
            <div className="glass-card rounded-xl p-8 border border-slate-700/50 shadow-xl relative overflow-hidden">
                <div className="absolute -right-12 -top-12 opacity-5 pointer-events-none">
                    <LineChart className="w-64 h-64" />
                </div>
                
                <h3 className="text-slate-400 text-sm font-medium uppercase tracking-widest mb-4 z-10 flex items-center gap-2">
                    <Layers className="w-4 h-4 text-indigo-400" /> Ensemble Prediction (Consensus)
                </h3>
                
                <div className={`grid grid-cols-1 md:grid-cols-2 gap-8 z-10 relative transition-opacity duration-300 ${isFetching ? 'opacity-50' : 'opacity-100'}`}>
                    <div>
                        <div className="text-5xl font-black text-indigo-400 tracking-tight text-glow">
                            {data ? data.ensemble.hours.toLocaleString() : '...'} <span className="text-lg text-slate-400 font-medium tracking-normal">hrs</span>
                        </div>
                        <p className="text-slate-500 text-sm mt-2 font-medium">Estimated Total Effort</p>
                    </div>
                    <div>
                        <div className="text-5xl font-black text-emerald-400 tracking-tight text-glow">
                            {data ? formatCurrency(data.ensemble.cost) : '...'}
                        </div>
                        <p className="text-slate-500 text-sm mt-2 font-medium">Estimated Total Cost</p>
                    </div>
                </div>
            </div>

            {/* Individual Models */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* COCOMO II */}
                <div className="glass-card rounded-xl p-6 border border-slate-700/50">
                    <div className="flex justify-between items-center mb-4">
                        <h4 className="text-white font-semibold flex items-center gap-2"><Database className="w-4 h-4 text-sky-400"/> COCOMO II</h4>
                    </div>
                    <div className="space-y-2">
                        <div className="flex justify-between items-end border-b border-slate-700/50 pb-2">
                            <span className="text-slate-400 text-sm">Effort</span>
                            <span className="text-white font-bold text-lg">{data ? data.cocomo.hours : '-'}h</span>
                        </div>
                        <div className="flex justify-between items-end">
                            <span className="text-slate-400 text-sm">Cost</span>
                            <span className="text-emerald-400 font-bold text-lg">{data ? formatCurrency(data.cocomo.cost) : '-'}</span>
                        </div>
                    </div>
                </div>

                {/* Use Case Points */}
                <div className="glass-card rounded-xl p-6 border border-slate-700/50">
                    <div className="flex justify-between items-center mb-4">
                        <h4 className="text-white font-semibold flex items-center gap-2"><ListTodo className="w-4 h-4 text-amber-400"/> UCP</h4>
                    </div>
                    <div className="space-y-2">
                        <div className="flex justify-between items-end border-b border-slate-700/50 pb-2">
                            <span className="text-slate-400 text-sm">Effort</span>
                            <span className="text-white font-bold text-lg">{data ? data.ucp.hours : '-'}h</span>
                        </div>
                        <div className="flex justify-between items-end">
                            <span className="text-slate-400 text-sm">Cost</span>
                            <span className="text-emerald-400 font-bold text-lg">{data ? formatCurrency(data.ucp.cost) : '-'}</span>
                        </div>
                    </div>
                </div>

                {/* Random Forest */}
                <div className="glass-card rounded-xl p-6 border border-slate-700/50">
                    <div className="flex justify-between items-center mb-4">
                        <h4 className="text-white font-semibold flex items-center gap-2"><Network className="w-4 h-4 text-rose-400"/> Random Forest</h4>
                    </div>
                    <div className="space-y-2">
                        <div className="flex justify-between items-end border-b border-slate-700/50 pb-2">
                            <span className="text-slate-400 text-sm">Effort</span>
                            <span className="text-white font-bold text-lg">{data ? data.random_forest.hours : '-'}h</span>
                        </div>
                        <div className="flex justify-between items-end">
                            <span className="text-slate-400 text-sm">Cost</span>
                            <span className="text-emerald-400 font-bold text-lg">{data ? formatCurrency(data.random_forest.cost) : '-'}</span>
                        </div>
                    </div>
                </div>

            </div>

        </div>

      </div>
    </div>
  );
}
