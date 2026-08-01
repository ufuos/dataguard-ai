import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Bot, 
  Play, 
  Database, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  Sparkles, 
  Code, 
  Terminal, 
  RotateCcw,
  ArrowRight,
  ShieldAlert
} from 'lucide-react';
import { useAgentExecution } from '../hooks/useAgentExecution';
import { SqlPreviewModal } from '../components/dashboard/SqlPreviewModal';
import { ExecutionLogStream } from '../components/dashboard/ExecutionLogStream';

// DataHub Dataset URN Quick Presets
const DATASET_PRESETS = [
  {
    name: 'Production Orders Table',
    urn: 'urn:li:dataset:(urn:li:dataPlatform:postgres,production.public.orders,PROD)',
    description: 'Schema drift detected: Column `customer_id` renamed to `user_id`.',
  },
  {
    name: 'Customer Analytics View',
    urn: 'urn:li:dataset:(urn:li:dataPlatform:snowflake,analytics.marts.dim_customers,PROD)',
    description: 'Upstream null values violating data quality constraints.',
  },
  {
    name: 'Financial Transactions Pipeline',
    urn: 'urn:li:dataset:(urn:li:dataPlatform:bigquery,finance.raw_payments,PROD)',
    description: 'Missing timestamp column breaks downstream reconciliation models.',
  },
];

export const RunAgentPage: React.FC = () => {
  const navigate = useNavigate();
  const { runAgent, isExecuting, activeIncident, executionLogs, resetExecution } = useAgentExecution();

  const [targetUrn, setTargetUrn] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState<boolean>(false);

  const handleApplyPreset = (preset: typeof DATASET_PRESETS[0]) => {
    setTargetUrn(preset.urn);
    setDescription(preset.description);
    setValidationError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetUrn.trim()) {
      setValidationError('DataHub Target URN is required.');
      return;
    }
    if (!description.trim()) {
      setValidationError('Please provide an incident description or symptom.');
      return;
    }

    setValidationError(null);
    try {
      await runAgent({
        targetUrn: targetUrn.trim(),
        description: description.trim(),
      });
    } catch (err: any) {
      setValidationError(err.message || 'Failed to trigger agent workflow.');
    }
  };

  const handleReset = () => {
    resetExecution();
    setTargetUrn('');
    setDescription('');
    setValidationError(null);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 lg:p-10">
      {/* Page Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
          <div>
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
                <Bot className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
                  Execute Remediation Agent
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                    LangGraph Powered
                  </span>
                </h1>
                <p className="text-sm text-slate-400 mt-1">
                  Trigger autonomous schema analysis, DataHub lineage context retrieval, and zero-hallucination SQL fix generation.
                </p>
              </div>
            </div>
          </div>

          {activeIncident && (
            <button
              onClick={handleReset}
              className="self-start sm:self-auto flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-300 text-sm transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>New Incident Trigger</span>
            </button>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Input Form & Quick Presets */}
        <div className="lg:col-span-5 space-y-6">
          {/* Preset Selector */}
          <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              Quick Fill Presets
            </h2>
            <div className="space-y-2">
              {DATASET_PRESETS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleApplyPreset(preset)}
                  disabled={isExecuting}
                  className="w-full text-left p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 hover:border-cyan-500/40 hover:bg-slate-800/40 transition-all disabled:opacity-50 cursor-pointer group"
                >
                  <div className="flex items-center justify-between font-medium text-xs text-slate-200 group-hover:text-cyan-400">
                    <span>{preset.name}</span>
                    <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <p className="text-xs text-slate-400 mt-1 truncate">{preset.description}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Trigger Form */}
          <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl">
            <form onSubmit={handleSubmit} className="space-y-5">
              {validationError && (
                <div className="flex items-center gap-3 p-3.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>{validationError}</span>
                </div>
              )}

              {/* Target URN */}
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-slate-300 mb-2">
                  DataHub Target Dataset URN *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-500">
                    <Database className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={targetUrn}
                    onChange={(e) => setTargetUrn(e.target.value)}
                    disabled={isExecuting}
                    placeholder="urn:li:dataset:(urn:li:dataPlatform:postgres,production.public.orders,PROD)"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all disabled:opacity-50"
                  />
                </div>
              </div>

              {/* Incident Description */}
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-slate-300 mb-2">
                  Incident Description / Schema Drift Symptom *
                </label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  disabled={isExecuting}
                  placeholder="e.g., Upstream service modified user table column name from customer_id to user_id, breaking downstream aggregated views."
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all disabled:opacity-50 resize-none"
                />
              </div>

              {/* Action Button */}
              <button
                type="submit"
                disabled={isExecuting}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-medium text-sm shadow-lg shadow-cyan-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {isExecuting ? (
                  <>
                    <Clock className="w-4 h-4 animate-spin text-cyan-200" />
                    <span>Executing Agent Workflow...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    <span>Run DataGuard Agent</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Active Workflow Execution State & SSE Live Logs */}
        <div className="lg:col-span-7 space-y-6">
          {/* Agent Pipeline Visualizer */}
          <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl">
            <h2 className="text-sm font-semibold text-slate-200 mb-4 flex items-center gap-2">
              <Terminal className="w-4 h-4 text-cyan-400" />
              LangGraph Execution Pipeline Status
            </h2>

            <div className="grid grid-cols-3 gap-3 mb-6">
              {/* Node 1 */}
              <div
                className={`p-3.5 rounded-xl border flex flex-col items-center text-center transition-all ${
                  activeIncident
                    ? 'bg-slate-950 border-cyan-500/40 text-cyan-400'
                    : 'bg-slate-950/40 border-slate-800/80 text-slate-500'
                }`}
              >
                <Database className="w-5 h-5 mb-1.5" />
                <span className="text-xs font-semibold">1. Read Context</span>
                <span className="text-[10px] text-slate-400 mt-0.5">DataHub Lineage</span>
              </div>

              {/* Node 2 */}
              <div
                className={`p-3.5 rounded-xl border flex flex-col items-center text-center transition-all ${
                  activeIncident?.generated_sql
                    ? 'bg-slate-950 border-cyan-500/40 text-cyan-400'
                    : 'bg-slate-950/40 border-slate-800/80 text-slate-500'
                }`}
              >
                <Code className="w-5 h-5 mb-1.5" />
                <span className="text-xs font-semibold">2. Generate Fix</span>
                <span className="text-[10px] text-slate-400 mt-0.5">GPT-4o SQL Engine</span>
              </div>

              {/* Node 3 */}
              <div
                className={`p-3.5 rounded-xl border flex flex-col items-center text-center transition-all ${
                  activeIncident?.status === 'RESOLVED'
                    ? 'bg-slate-950 border-emerald-500/40 text-emerald-400'
                    : activeIncident?.status === 'REJECTED'
                    ? 'bg-slate-950 border-red-500/40 text-red-400'
                    : 'bg-slate-950/40 border-slate-800/80 text-slate-500'
                }`}
              >
                <CheckCircle2 className="w-5 h-5 mb-1.5" />
                <span className="text-xs font-semibold">3. Write Back</span>
                <span className="text-[10px] text-slate-400 mt-0.5">DataHub Tag Write</span>
              </div>
            </div>

            {/* Incident Summary Card if Active */}
            {activeIncident && (
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 mb-6 flex items-center justify-between">
                <div>
                  <div className="text-xs text-slate-400">Incident Reference</div>
                  <div className="text-sm font-mono font-medium text-slate-200 mt-0.5">
                    {activeIncident.id}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {activeIncident.generated_sql && (
                    <button
                      onClick={() => setIsPreviewModalOpen(true)}
                      className="px-3 py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 hover:bg-cyan-500/20 text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5"
                    >
                      <Code className="w-3.5 h-3.5" />
                      <span>View SQL Fix</span>
                    </button>
                  )}
                  <button
                    onClick={() => navigate(`/incidents/${activeIncident.id}`)}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors cursor-pointer"
                  >
                    Incident Details
                  </button>
                </div>
              </div>
            )}

            {/* Execution Log Stream */}
            <ExecutionLogStream logs={executionLogs} isExecuting={isExecuting} />
          </div>
        </div>
      </div>

      {/* SQL Preview Modal */}
      {activeIncident?.generated_sql && (
        <SqlPreviewModal
          isOpen={isPreviewModalOpen}
          onClose={() => setIsPreviewModalOpen(false)}
          sql={activeIncident.generated_sql}
          incidentId={activeIncident.id}
        />
      )}
    </div>
  );
};