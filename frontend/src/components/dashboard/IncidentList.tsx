import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  RefreshCw, 
  AlertTriangle, 
  LayoutGrid, 
  List, 
  SlidersHorizontal 
} from 'lucide-react';
import { IncidentCard } from './IncidentCard';
import { Spinner } from '../common/Spinner';

export interface Incident {
  id: string;
  target_urn: string;
  dataset_name: string;
  status: 'PENDING' | 'ANALYZING' | 'AWAITING_APPROVAL' | 'RESOLVED' | 'REJECTED';
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  description: string;
  created_at: string;
  updated_at: string;
  generated_sql?: string;
}

interface IncidentListProps {
  incidents: Incident[];
  isLoading: boolean;
  isRefetching?: boolean;
  onRefresh: () => void;
  onSelectIncident: (incident: Incident) => void;
}

type ViewMode = 'grid' | 'list';
type StatusFilter = 'ALL' | Incident['status'];
type SeverityFilter = 'ALL' | Incident['severity'];

export const IncidentList: React.FC<IncidentListProps> = ({
  incidents,
  isLoading,
  isRefetching = false,
  onRefresh,
  onSelectIncident,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>('ALL');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');

  // Filtered and searched incidents
  const filteredIncidents = useMemo(() => {
    return incidents.filter((incident) => {
      const matchesSearch =
        incident.dataset_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        incident.target_urn.toLowerCase().includes(searchQuery.toLowerCase()) ||
        incident.description.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus =
        statusFilter === 'ALL' || incident.status === statusFilter;

      const matchesSeverity =
        severityFilter === 'ALL' || incident.severity === severityFilter;

      return matchesSearch && matchesStatus && matchesSeverity;
    });
  }, [incidents, searchQuery, statusFilter, severityFilter]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] border border-slate-800/80 bg-slate-900/40 rounded-2xl p-8 text-slate-400">
        <Spinner size="lg" className="mb-4 text-cyan-400" />
        <p className="text-sm font-medium">Fetching active incident reports from DataHub...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Controls Bar: Search, Filters, and View Toggles */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-xl bg-slate-900/90 border border-slate-800 shadow-xl backdrop-blur-md">
        
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search datasets, URNs, or descriptions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-950/80 border border-slate-800 rounded-lg text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500/80 focus:ring-1 focus:ring-cyan-500/30 transition-all"
          />
        </div>

        {/* Filters and Action Group */}
        <div className="flex flex-wrap items-center gap-3">
          
          {/* Status Filter */}
          <div className="flex items-center gap-1.5 bg-slate-950/80 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className="bg-transparent text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="ALL" className="bg-slate-900">All Statuses</option>
              <option value="PENDING" className="bg-slate-900">Pending</option>
              <option value="ANALYZING" className="bg-slate-900">Analyzing</option>
              <option value="AWAITING_APPROVAL" className="bg-slate-900">Awaiting HITL</option>
              <option value="RESOLVED" className="bg-slate-900">Resolved</option>
              <option value="REJECTED" className="bg-slate-900">Rejected</option>
            </select>
          </div>

          {/* Severity Filter */}
          <div className="flex items-center gap-1.5 bg-slate-950/80 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value as SeverityFilter)}
              className="bg-transparent text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="ALL" className="bg-slate-900">All Severities</option>
              <option value="CRITICAL" className="bg-slate-900">Critical</option>
              <option value="HIGH" className="bg-slate-900">High</option>
              <option value="MEDIUM" className="bg-slate-900">Medium</option>
              <option value="LOW" className="bg-slate-900">Low</option>
            </select>
          </div>

          {/* Refresh Button */}
          <button
            onClick={onRefresh}
            disabled={isRefetching}
            className="p-2 rounded-lg bg-slate-950/80 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition-colors focus:outline-none focus:ring-1 focus:ring-cyan-500/50 cursor-pointer disabled:opacity-50"
            title="Refresh Incident Feed"
          >
            <RefreshCw className={`w-4 h-4 ${isRefetching ? 'animate-spin text-cyan-400' : ''}`} />
          </button>

          {/* View Mode Toggle */}
          <div className="flex items-center p-0.5 bg-slate-950/80 border border-slate-800 rounded-lg">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-cyan-500/20 text-cyan-400'
                  : 'text-slate-500 hover:text-slate-300'
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-cyan-500/20 text-cyan-400'
                  : 'text-slate-500 hover:text-slate-300'
              }`}
              title="List View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {filteredIncidents.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 text-center rounded-2xl border border-dashed border-slate-800 bg-slate-900/20">
          <div className="flex items-center justify-center w-12 h-12 mb-4 rounded-xl bg-slate-800/50 text-slate-500">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-slate-200">No Incidents Found</h3>
          <p className="mt-1 text-xs text-slate-400 max-w-sm">
            {searchQuery || statusFilter !== 'ALL' || severityFilter !== 'ALL'
              ? 'Try adjusting your search criteria or active filters to view results.'
              : 'All target datasets and lineage pipelines are operating normally.'}
          </p>
        </div>
      ) : (
        /* Incidents Layout Container */
        <div
          className={
            viewMode === 'grid'
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5'
              : 'space-y-4'
          }
        >
          {filteredIncidents.map((incident) => (
            <IncidentCard
              key={incident.id}
              incident={incident}
              viewMode={viewMode}
              onClick={() => onSelectIncident(incident)}
            />
          ))}
        </div>
      )}
    </div>
  );
};