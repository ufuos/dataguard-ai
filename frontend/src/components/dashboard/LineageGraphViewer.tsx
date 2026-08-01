import React, { useState } from 'react';
import { 
  Database, 
  GitBranch, 
  ArrowRight, 
  AlertTriangle, 
  CheckCircle2, 
  Server, 
  Layers, 
  RefreshCw, 
  ExternalLink,
  ShieldAlert
} from 'lucide-react';

export interface LineageContext {
  urn?: string;
  name?: string;
  platform?: string;
  upstream?: string[];
  downstream?: string[];
  is_live_datahub?: boolean;
  schema_fields?: Array<{ name: string; type: string; status?: string }>;
}

interface LineageGraphViewerProps {
  targetUrn: string;
  context?: LineageContext | null;
  isLoading?: boolean;
  onRefresh?: () => void;
  status?: 'DETECTED' | 'ANALYZING' | 'AWAITING_APPROVAL' | 'RESOLVED' | 'REJECTED';
}

export const LineageGraphViewer: React.FC<LineageGraphViewerProps> = ({
  targetUrn,
  context,
  isLoading = false,
  onRefresh,
  status = 'DETECTED',
}) => {
  const [selectedNode, setSelectedNode] = useState<string | null>(null);

  // Fallbacks if context data is loading or minimal
  const platform = context?.platform || 'Snowflake';
  const datasetName = context?.name || targetUrn.split(':').pop() || 'target_dataset';
  const upstreamList = context?.upstream?.length 
    ? context.upstream 
    : ['raw_postgres.public.orders', 'kafka.events.user_checkouts'];
  const downstreamList = context?.downstream?.length 
    ? context.downstream 
    : ['analytics_db.marts.fct_daily_sales', 'bi_tool.dashboards.executive_rev'];

  const isLive = context?.is_live_datahub ?? true;

  return (
    <div className="w-full bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow-xl backdrop-blur-md flex flex-col">
      {/* Header Bar */}
      <div className="flex items-center justify-between p-4 px-6 border-b border-slate-800 bg-slate-950/50">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <GitBranch className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
              DataHub End-to-End Lineage Visualizer
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-mono border ${
                  isLive
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                    : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                }`}
              >
                {isLive ? 'LIVE DATAHUB' : 'SIMULATED LINEAGE'}
              </span>
            </h3>
            <p className="text-xs text-slate-400 font-mono truncate max-w-md">
              {targetUrn}
            </p>
          </div>
        </div>

        {onRefresh && (
          <button
            onClick={onRefresh}
            disabled={isLoading}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Sync Lineage</span>
          </button>
        )}
      </div>

      {/* Main Canvas Node View */}
      <div className="p-6 overflow-x-auto min-h-[320px] flex items-center justify-center bg-slate-950/30 relative">
        {isLoading ? (
          <div className="flex flex-col items-center gap-3 text-slate-400 py-12">
            <RefreshCw className="w-8 h-8 animate-spin text-cyan-400" />
            <p className="text-sm">Fetching catalog lineage from DataHub...</p>
          </div>
        ) : (
          <div className="flex items-center gap-8 min-w-max py-4">
            {/* 1. UPSTREAM SOURCES COLUMN */}
            <div className="flex flex-col gap-4">
              <div className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase flex items-center gap-1.5 px-1">
                <Server className="w-3.5 h-3.5 text-blue-400" />
                <span>Upstream Sources ({upstreamList.length})</span>
              </div>
              {upstreamList.map((item, idx) => (
                <div
                  key={idx}
                  onClick={() => setSelectedNode(item)}
                  className={`p-3 rounded-xl bg-slate-900 border transition-all cursor-pointer w-64 ${
                    selectedNode === item
                      ? 'border-blue-400 ring-2 ring-blue-400/20 shadow-lg'
                      : 'border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Database className="w-4 h-4 text-blue-400 shrink-0" />
                    <span className="text-xs font-medium text-slate-200 truncate" title={item}>
                      {item.split('.').pop()}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono truncate">{item}</div>
                </div>
              ))}
            </div>

            {/* Connecting Arrow */}
            <div className="flex items-center text-slate-600">
              <ArrowRight className="w-6 h-6 animate-pulse text-slate-500" />
            </div>

            {/* 2. TARGET INCIDENT DATASET NODE */}
            <div className="flex flex-col gap-2">
              <div className="text-[11px] font-semibold tracking-wider text-amber-400 uppercase flex items-center gap-1.5 px-1">
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Target Node (Drifted)</span>
              </div>
              <div
                onClick={() => setSelectedNode(datasetName)}
                className={`p-4 rounded-xl bg-gradient-to-b from-slate-900 to-slate-950 border-2 transition-all cursor-pointer w-72 shadow-2xl relative ${
                  status === 'RESOLVED'
                    ? 'border-emerald-500/80 shadow-emerald-500/10'
                    : 'border-amber-500/80 shadow-amber-500/10'
                }`}
              >
                {/* Status Indicator Chip */}
                <div className="absolute -top-3 right-3 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-950 border border-slate-700 flex items-center gap-1">
                  {status === 'RESOLVED' ? (
                    <>
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      <span className="text-emerald-400">Healed</span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-3 h-3 text-amber-400" />
                      <span className="text-amber-400">{status}</span>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-2.5 mb-2">
                  <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
                    <Layers className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-100">{datasetName}</h4>
                    <span className="text-[10px] text-slate-400 font-mono uppercase">{platform}</span>
                  </div>
                </div>

                {/* Schema Snippet */}
                <div className="mt-3 p-2.5 rounded-lg bg-slate-950/80 border border-slate-800 text-[11px] font-mono space-y-1">
                  <div className="flex justify-between text-slate-400 border-b border-slate-800 pb-1 mb-1">
                    <span>Field Name</span>
                    <span>Status</span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>user_id</span>
                    <span className="text-red-400">Drifted/Type</span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>order_total</span>
                    <span className="text-emerald-400">Valid</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Connecting Arrow */}
            <div className="flex items-center text-slate-600">
              <ArrowRight className="w-6 h-6 animate-pulse text-slate-500" />
            </div>

            {/* 3. DOWNSTREAM DEPENDENCIES COLUMN */}
            <div className="flex flex-col gap-4">
              <div className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase flex items-center gap-1.5 px-1">
                <GitBranch className="w-3.5 h-3.5 text-cyan-400" />
                <span>Downstream Impacted ({downstreamList.length})</span>
              </div>
              {downstreamList.map((item, idx) => (
                <div
                  key={idx}
                  onClick={() => setSelectedNode(item)}
                  className={`p-3 rounded-xl bg-slate-900 border transition-all cursor-pointer w-64 ${
                    selectedNode === item
                      ? 'border-cyan-400 ring-2 ring-cyan-400/20 shadow-lg'
                      : 'border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Database className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span className="text-xs font-medium text-slate-200 truncate" title={item}>
                      {item.split('.').pop()}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono truncate">{item}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Lineage Details Footer Drawer */}
      {selectedNode && (
        <div className="p-4 px-6 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-400">Selected Lineage Node:</span>
            <span className="text-xs font-mono font-semibold text-cyan-400 bg-cyan-950/40 px-2.5 py-1 rounded border border-cyan-800/40">
              {selectedNode}
            </span>
          </div>
          <a
            href={`#datahub-explore?urn=${encodeURIComponent(selectedNode)}`}
            className="text-xs text-slate-400 hover:text-cyan-400 flex items-center gap-1 transition-colors"
          >
            <span>Inspect in DataHub Catalog</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      )}
    </div>
  );
};