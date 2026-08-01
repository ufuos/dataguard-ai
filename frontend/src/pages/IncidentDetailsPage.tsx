import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  Clock,
  Play,
  Database,
  Terminal,
  Code2,
  GitBranch,
  RefreshCw,
  AlertTriangle,
  UserCheck,
} from 'lucide-react';
import SyntaxHighlighter from 'react-syntax-highlighter';
import { vs2015 } from 'react-syntax-highlighter/dist/esm/styles/hljs';

import { useIncidentQueries } from '../queries/useIncidentQueries';
import { useAgentMutations } from '../queries/useAgentMutations';
import { useSSELogStream } from '../hooks/useSSELogStream';

import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Spinner } from '../components/common/Spinner';
import { LineageGraphViewer } from '../components/dashboard/LineageGraphViewer';
import { ExecutionLogStream } from '../components/dashboard/ExecutionLogStream';
import { ApprovalModal } from '../components/hitl/ApprovalModal';
import { RejectionModal } from '../components/hitl/RejectionModal';

export const IncidentDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // State Modals
  const [isApproveModalOpen, setIsApproveModalOpen] = useState(false);
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'lineage' | 'sql' | 'logs'>('lineage');

  // React Query Hooks
  const { useIncidentDetails } = useIncidentQueries();
  const { data: incident, isLoading, isError, refetch } = useIncidentDetails(id || '');
  const { triggerAgent, isTriggering } = useAgentMutations();

  // SSE Stream for live execution logs
  const { logs: liveLogs, isConnected: isLogStreaming } = useSSELogStream(id || '');

  if (isLoading) {
    return (
      <div className="flex h-screen bg-slate-950 text-slate-100">
        <Sidebar />
        <div className="flex flex-1 flex-col overflow-hidden">
          <Navbar />
          <main className="flex flex-1 items-center justify-center p-6">
            <div className="flex flex-col items-center gap-4">
              <Spinner size="lg" />
              <p className="text-sm text-slate-400">Loading DataHub incident context...</p>
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (isError || !incident) {
    return (
      <div className="flex h-screen bg-slate-950 text-slate-100">
        <Sidebar />
        <div className="flex flex-1 flex-col overflow-hidden">
          <Navbar />
          <main className="flex flex-1 items-center justify-center p-6">
            <div className="flex flex-col items-center gap-4 text-center max-w-md">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10 text-red-400 border border-red-500/20">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <h2 className="text-xl font-bold">Incident Not Found</h2>
              <p className="text-sm text-slate-400">
                The requested incident ID could not be loaded or has been deleted from the registry.
              </p>
              <Button onClick={() => navigate('/dashboard')} variant="secondary">
                Return to Dashboard
              </Button>
            </div>
          </main>
        </div>
      </div>
    );
  }

  const handleTriggerFix = async () => {
    if (!id) return;
    try {
      await triggerAgent.mutateAsync(id);
      refetch();
    } catch (error) {
      console.error('Failed to trigger agent resolution:', error);
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status.toUpperCase()) {
      case 'RESOLVED':
        return 'success';
      case 'AWAITING_APPROVAL':
        return 'warning';
      case 'ANALYZING':
      case 'RUNNING':
        return 'info';
      case 'REJECTED':
      case 'FAILED':
        return 'danger';
      default:
        return 'default';
    }
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden">
      <Sidebar />

      <div className="flex flex-1 flex-col overflow-hidden">
        <Navbar />

        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Breadcrumbs & Navigation Header */}
          <div className="flex items-center justify-between">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-cyan-400 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Incidents</span>
            </Link>

            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => refetch()}
                className="gap-2 border-slate-800 text-slate-300 hover:bg-slate-900"
              >
                <RefreshCw className="w-4 h-4" />
                Refresh
              </Button>

              {incident.status === 'DETECTED' && (
                <Button
                  onClick={handleTriggerFix}
                  disabled={isTriggering}
                  className="gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/20"
                >
                  <Play className="w-4 h-4 fill-current" />
                  {isTriggering ? 'Running Agent...' : 'Trigger Autonomous Fix'}
                </Button>
              )}
            </div>
          </div>

          {/* Incident Summary Banner */}
          <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-6 backdrop-blur-md">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="text-xs font-mono px-2.5 py-1 rounded-md bg-slate-800 text-cyan-400 border border-slate-700">
                    {incident.id}
                  </span>
                  <Badge variant={getStatusBadgeVariant(incident.status)}>
                    {incident.status.replace('_', ' ')}
                  </Badge>
                  <span className="text-xs text-slate-400 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    Detected: {new Date(incident.createdAt).toLocaleString()}
                  </span>
                </div>

                <h1 className="text-2xl font-bold text-slate-100 tracking-tight">
                  {incident.title || 'Schema Drift Incident'}
                </h1>
                <p className="text-sm text-slate-400 max-w-3xl">
                  {incident.description}
                </p>
              </div>

              {/* DataHub Target Meta */}
              <div className="flex flex-col sm:flex-row gap-4 p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 shrink-0">
                <div className="space-y-1">
                  <div className="text-xs text-slate-500 uppercase font-mono">Target URN</div>
                  <div className="text-xs font-mono text-slate-200 flex items-center gap-1.5">
                    <Database className="w-3.5 h-3.5 text-cyan-400" />
                    {incident.targetUrn}
                  </div>
                </div>
                <div className="h-full w-[1px] bg-slate-800 hidden sm:block" />
                <div className="space-y-1">
                  <div className="text-xs text-slate-500 uppercase font-mono">Platform</div>
                  <div className="text-xs font-semibold text-slate-300">
                    {incident.platform || 'Snowflake'}
                  </div>
                </div>
              </div>
            </div>

            {/* Human-in-the-Loop (HITL) Action Prompt */}
            {incident.status === 'AWAITING_APPROVAL' && (
              <div className="mt-6 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <UserCheck className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-semibold text-amber-300">
                      Human-in-the-Loop Approval Required
                    </h4>
                    <p className="text-xs text-amber-400/80">
                      The AI agent has generated a schema remediation script. Review the SQL query below and approve to write back to DataHub.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <Button
                    onClick={() => setIsRejectModalOpen(true)}
                    variant="outline"
                    className="border-red-500/40 text-red-400 hover:bg-red-500/10"
                  >
                    <XCircle className="w-4 h-4" />
                    Reject
                  </Button>
                  <Button
                    onClick={() => setIsApproveModalOpen(true)}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Approve & Apply
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Details Tabs Navigation */}
          <div className="border-b border-slate-800 flex gap-6">
            <button
              onClick={() => setActiveTab('lineage')}
              className={`flex items-center gap-2 py-3 px-1 text-sm font-medium border-b-2 transition-colors cursor-pointer ${
                activeTab === 'lineage'
                  ? 'border-cyan-400 text-cyan-400'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <GitBranch className="w-4 h-4" />
              DataHub Lineage Graph
            </button>

            <button
              onClick={() => setActiveTab('sql')}
              className={`flex items-center gap-2 py-3 px-1 text-sm font-medium border-b-2 transition-colors cursor-pointer ${
                activeTab === 'sql'
                  ? 'border-cyan-400 text-cyan-400'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Code2 className="w-4 h-4" />
              Generated SQL Fix
              {incident.generatedSql && (
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              )}
            </button>

            <button
              onClick={() => setActiveTab('logs')}
              className={`flex items-center gap-2 py-3 px-1 text-sm font-medium border-b-2 transition-colors cursor-pointer ${
                activeTab === 'logs'
                  ? 'border-cyan-400 text-cyan-400'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Terminal className="w-4 h-4" />
              Execution Logs & Traces
              {isLogStreaming && (
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              )}
            </button>
          </div>

          {/* Tab Views Content */}
          <div className="min-h-[400px]">
            {/* Tab 1: Lineage Graph */}
            {activeTab === 'lineage' && (
              <div className="rounded-2xl bg-slate-900 border border-slate-800 p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-base font-semibold text-slate-200">
                    Impact & Lineage Tree
                  </h3>
                  <span className="text-xs text-slate-500">
                    Extracted from DataHub Metadata Service
                  </span>
                </div>
                <LineageGraphViewer lineageData={incident.lineageSnapshot} />
              </div>
            )}

            {/* Tab 2: SQL Fix Preview */}
            {activeTab === 'sql' && (
              <div className="rounded-2xl bg-slate-900 border border-slate-800 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-slate-200">
                    AI-Synthesized Remediation Query
                  </h3>
                  <span className="text-xs font-mono text-slate-400">
                    Target View / Migration
                  </span>
                </div>

                {incident.generatedSql ? (
                  <div className="rounded-xl overflow-hidden border border-slate-800">
                    <SyntaxHighlighter
                      language="sql"
                      style={vs2015}
                      customStyle={{
                        padding: '1.25rem',
                        fontSize: '0.875rem',
                        backgroundColor: '#090d16',
                        borderRadius: '0.75rem',
                      }}
                    >
                      {incident.generatedSql}
                    </SyntaxHighlighter>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-16 text-center border border-dashed border-slate-800 rounded-xl bg-slate-950/40">
                    <Code2 className="w-8 h-8 text-slate-600 mb-2" />
                    <p className="text-slate-400 text-sm">No remediation script generated yet.</p>
                    <p className="text-xs text-slate-500 mt-1">
                      Trigger the AI agent to run lineage analysis and generate a zero-hallucination fix.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Tab 3: Execution Logs */}
            {activeTab === 'logs' && (
              <div className="rounded-2xl bg-slate-900 border border-slate-800 p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-base font-semibold text-slate-200">
                    LangGraph Step Execution Trace
                  </h3>
                  {isLogStreaming && (
                    <span className="text-xs text-emerald-400 flex items-center gap-1.5 font-mono">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      Live Stream Active
                    </span>
                  )}
                </div>
                <ExecutionLogStream logs={liveLogs.length > 0 ? liveLogs : incident.logs || []} />
              </div>
            )}
          </div>
        </main>
      </div>

      {/* HITL Action Modals */}
      <ApprovalModal
        isOpen={isApproveModalOpen}
        onClose={() => setIsApproveModalOpen(false)}
        incidentId={incident.id}
        targetUrn={incident.targetUrn}
        onSuccess={() => {
          setIsApproveModalOpen(false);
          refetch();
        }}
      />

      <RejectionModal
        isOpen={isRejectModalOpen}
        onClose={() => setIsRejectModalOpen(false)}
        incidentId={incident.id}
        onSuccess={() => {
          setIsRejectModalOpen(false);
          refetch();
        }}
      />
    </div>
  );
};