import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Plus, 
  RefreshCw, 
  Search, 
  Filter, 
  ShieldAlert, 
  Activity, 
  Terminal, 
  Network 
} from 'lucide-react';

// Common Layout & UI Components
import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { Button } from '../components/common/Button';
import { Spinner } from '../components/common/Spinner';

// Dashboard Components
import { MetricsOverview } from '../components/dashboard/MetricsOverview';
import { IncidentList } from '../components/dashboard/IncidentList';
import { LineageGraphViewer } from '../components/dashboard/LineageGraphViewer';
import { ExecutionLogStream } from '../components/dashboard/ExecutionLogStream';
import { SqlPreviewModal } from '../components/dashboard/SqlPreviewModal';

// Human-in-the-Loop Approval Modals
import { ApprovalModal } from '../components/hitl/ApprovalModal';
import { RejectionModal } from '../components/hitl/RejectionModal';

// State & Data Fetching Hooks
import { useIncidentQueries } from '../queries/useIncidentQueries';
import { useIncidentStore } from '../state/incidentStore';

export const DashboardPage: React.FC = () => {
  // Query incident data from backend (/api/agent/incidents/)
  const { useGetIncidents } = useIncidentQueries();
  const { data: incidents, isLoading, isError, refetch, isRefetching } = useGetIncidents();

  // Local state for filtering and active UI selections
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  
  // Modal toggle state
  const [isApprovalOpen, setIsApprovalOpen] = useState(false);
  const [isRejectionOpen, setIsRejectionOpen] = useState(false);
  const [isSqlModalOpen, setIsSqlModalOpen] = useState(false);

  // Store selection state
  const { selectedIncident, setSelectedIncident } = useIncidentStore();

  // Filter incidents based on user input
  const filteredIncidents = (incidents || []).filter((incident) => {
    const matchesSearch = 
      incident.target_urn.toLowerCase().includes(searchTerm.toLowerCase()) ||
      incident.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = 
      statusFilter === 'ALL' || incident.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const handleSelectIncident = (incident: any) => {
    setSelectedIncident(incident);
  };

  const handleOpenApprove = (incident: any) => {
    setSelectedIncident(incident);
    setIsApprovalOpen(true);
  };

  const handleOpenReject = (incident: any) => {
    setSelectedIncident(incident);
    setIsRejectionOpen(true);
  };

  const handleOpenSqlPreview = (incident: any) => {
    setSelectedIncident(incident);
    setIsSqlModalOpen(true);
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden">
      {/* Primary Sidebar Navigation */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Navbar />

        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Header & Quick Action Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
                Incident Operations
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                  DataHub Connected
                </span>
              </h1>
              <p className="text-sm text-slate-400 mt-1">
                Monitor schema drift, execute LangGraph lineage analysis, and confirm HITL remediations.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => refetch()}
                disabled={isRefetching}
                icon={<RefreshCw className={`w-4 h-4 ${isRefetching ? 'animate-spin' : ''}`} />}
              >
                Sync Status
              </Button>

              <Link to="/agent/run">
                <Button
                  variant="primary"
                  size="sm"
                  icon={<Plus className="w-4 h-4" />}
                >
                  Trigger Incident Analysis
                </Button>
              </Link>
            </div>
          </div>

          {/* High Level Incident Analytics */}
          <MetricsOverview incidents={incidents || []} />

          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl bg-slate-900/60 border border-slate-800">
            {/* Search Input */}
            <div className="relative w-full sm:w-96">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="text"
                placeholder="Filter by URN or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
              />
            </div>

            {/* Status Filter Tabs */}
            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 w-full sm:w-auto overflow-x-auto">
              <Filter className="w-4 h-4 text-slate-500 ml-2 mr-1 hidden sm:block" />
              {['ALL', 'AWAITING_APPROVAL', 'ANALYZING', 'RESOLVED', 'REJECTED'].map((status) => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                    statusFilter === status
                      ? 'bg-slate-800 text-cyan-400 font-semibold shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {status === 'ALL' ? 'All Incidents' : status.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          {/* Split Panel Dashboard View */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Panel: Incident List */}
            <div className="lg:col-span-5 flex flex-col h-[680px] rounded-xl bg-slate-900/80 border border-slate-800 overflow-hidden shadow-xl">
              <div className="p-4 border-b border-slate-800 bg-slate-900/90 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-cyan-400" />
                  <h2 className="text-sm font-semibold text-slate-200">Incident Feed</h2>
                </div>
                <span className="text-xs text-slate-500 font-mono">
                  {filteredIncidents.length} record(s)
                </span>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {isLoading ? (
                  <div className="flex flex-col items-center justify-center h-full space-y-3">
                    <Spinner size="lg" />
                    <p className="text-xs text-slate-400">Querying active incidents...</p>
                  </div>
                ) : isError ? (
                  <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs text-center">
                    Failed to load incidents from backend API. Please check server connectivity.
                  </div>
                ) : filteredIncidents.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center p-6 text-slate-500">
                    <ShieldAlert className="w-10 h-10 mb-2 stroke-1 opacity-50" />
                    <p className="text-sm font-medium">No matching incidents found</p>
                    <p className="text-xs mt-1">Adjust your search parameters or run a new agent inspection.</p>
                  </div>
                ) : (
                  <IncidentList
                    incidents={filteredIncidents}
                    selectedId={selectedIncident?.id}
                    onSelect={handleSelectIncident}
                    onApprove={handleOpenApprove}
                    onReject={handleOpenReject}
                    onPreviewSql={handleOpenSqlPreview}
                  />
                )}
              </div>
            </div>

            {/* Right Panel: DataHub Lineage & Execution Trace Stream */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              {/* DataHub Lineage Snapshot Viewer */}
              <div className="h-[360px] rounded-xl bg-slate-900/80 border border-slate-800 overflow-hidden flex flex-col shadow-xl">
                <div className="p-4 border-b border-slate-800 bg-slate-900/90 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Network className="w-4 h-4 text-cyan-400" />
                    <h2 className="text-sm font-semibold text-slate-200">
                      Lineage Graph Context
                    </h2>
                  </div>
                  {selectedIncident && (
                    <span className="text-xs font-mono text-slate-400 max-w-[280px] truncate">
                      {selectedIncident.target_urn}
                    </span>
                  )}
                </div>

                <div className="flex-1 p-4 overflow-hidden relative">
                  <LineageGraphViewer
                    lineage={selectedIncident?.lineage_snapshot}
                    targetUrn={selectedIncident?.target_urn}
                  />
                </div>
              </div>

              {/* Real-time Agent Execution Log Stream */}
              <div className="h-[296px] rounded-xl bg-slate-900/80 border border-slate-800 overflow-hidden flex flex-col shadow-xl">
                <div className="p-4 border-b border-slate-800 bg-slate-900/90 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-emerald-400" />
                    <h2 className="text-sm font-semibold text-slate-200">
                      LangGraph Execution Logs
                    </h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-xs text-slate-400 font-mono">Live Stream</span>
                  </div>
                </div>

                <div className="flex-1 bg-slate-950 p-4 overflow-y-auto">
                  <ExecutionLogStream incidentId={selectedIncident?.id} />
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Human-in-the-Loop Modals */}
      {selectedIncident && (
        <>
          <ApprovalModal
            isOpen={isApprovalOpen}
            onClose={() => setIsApprovalOpen(false)}
            incident={selectedIncident}
          />

          <RejectionModal
            isOpen={isRejectionOpen}
            onClose={() => setIsRejectionOpen(false)}
            incident={selectedIncident}
          />

          <SqlPreviewModal
            isOpen={isSqlModalOpen}
            onClose={() => setIsSqlModalOpen(false)}
            sql={selectedIncident.generated_sql || ''}
            targetUrn={selectedIncident.target_urn}
          />
        </>
      )}
    </div>
  );
};