import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  AlertTriangle, 
  GitBranch, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  Eye, 
  Play, 
  FileCode2, 
  ArrowRight 
} from 'lucide-react';
import { Badge } from '../common/Badge';
import { formatRelativeTime } from '../../utils/formatters';

export type IncidentStatus = 
  | 'DETECTED' 
  | 'ANALYZING' 
  | 'AWAITING_APPROVAL' 
  | 'RESOLVED' 
  | 'REJECTED' 
  | 'FAILED';

export type IncidentSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export interface IncidentReport {
  id: string;
  target_urn: string;
  dataset_name: string;
  incident_description: string;
  severity: IncidentSeverity;
  status: IncidentStatus;
  upstream_count: number;
  downstream_count: number;
  generated_sql?: string;
  created_at: string;
  updated_at: string;
}

interface IncidentCardProps {
  incident: IncidentReport;
  onSelect?: (incident: IncidentReport) => void;
  onPreviewSql?: (sql: string, incidentId: string) => void;
  onTriggerAgent?: (incidentId: string) => void;
}

const statusConfig: Record<IncidentStatus, { label: string; variant: 'danger' | 'warning' | 'info' | 'success' | 'secondary' }> = {
  DETECTED: { label: 'Detected', variant: 'danger' },
  ANALYZING: { label: 'Agent Analyzing', variant: 'info' },
  AWAITING_APPROVAL: { label: 'Awaiting HITL Approval', variant: 'warning' },
  RESOLVED: { label: 'Resolved', variant: 'success' },
  REJECTED: { label: 'Rejected', variant: 'secondary' },
  FAILED: { label: 'Execution Failed', variant: 'danger' },
};

const severityConfig: Record<IncidentSeverity, string> = {
  CRITICAL: 'bg-red-500/10 text-red-400 border-red-500/20',
  HIGH: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  MEDIUM: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  LOW: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
};

export const IncidentCard: React.FC<IncidentCardProps> = ({
  incident,
  onSelect,
  onPreviewSql,
  onTriggerAgent,
}) => {
  const navigate = useNavigate();

  const handleCardClick = () => {
    if (onSelect) {
      onSelect(incident);
    } else {
      navigate(`/incidents/${incident.id}`);
    }
  };

  return (
    <div className="group relative flex flex-col justify-between p-5 bg-slate-900/80 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl shadow-lg transition-all duration-200">
      <div>
        {/* Header: Severity, Status Badge & Timestamp */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span
              className={`px-2.5 py-0.5 text-xs font-semibold rounded-full border ${
                severityConfig[incident.severity]
              }`}
            >
              {incident.severity}
            </span>
            <Badge variant={statusConfig[incident.status].variant}>
              {statusConfig[incident.status].label}
            </Badge>
          </div>

          <div className="flex items-center text-xs text-slate-400 gap-1">
            <Clock className="w-3.5 h-3.5" />
            <span>{formatRelativeTime(incident.created_at)}</span>
          </div>
        </div>

        {/* Dataset Target URN */}
        <div className="mb-2">
          <h4 
            onClick={handleCardClick}
            className="text-base font-semibold text-slate-100 hover:text-cyan-400 cursor-pointer transition-colors line-clamp-1"
          >
            {incident.dataset_name}
          </h4>
          <p className="text-xs font-mono text-cyan-500/80 truncate mt-0.5">
            {incident.target_urn}
          </p>
        </div>

        {/* Description */}
        <p className="text-xs text-slate-300 line-clamp-2 mb-4 leading-relaxed">
          {incident.incident_description}
        </p>
      </div>

      <div>
        {/* DataHub Lineage Context Info */}
        <div className="flex items-center justify-between p-2.5 mb-4 rounded-lg bg-slate-950/60 border border-slate-800/80 text-xs">
          <div className="flex items-center gap-1.5 text-slate-400">
            <GitBranch className="w-3.5 h-3.5 text-cyan-400" />
            <span>Lineage Impact:</span>
          </div>
          <div className="flex items-center gap-3 font-medium">
            <span className="text-slate-300">
              <strong className="text-cyan-400">{incident.upstream_count}</strong> Upstream
            </span>
            <span className="text-slate-600">|</span>
            <span className="text-slate-300">
              <strong className="text-amber-400">{incident.downstream_count}</strong> Downstream
            </span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800/60">
          <button
            onClick={handleCardClick}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-800/50 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Details</span>
          </button>

          <div className="flex items-center gap-2">
            {incident.status === 'DETECTED' && onTriggerAgent && (
              <button
                onClick={() => onTriggerAgent(incident.id)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-cyan-600 hover:bg-cyan-500 rounded-lg shadow-sm shadow-cyan-500/20 transition-all cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Run Agent</span>
              </button>
            )}

            {incident.status === 'AWAITING_APPROVAL' && incident.generated_sql && onPreviewSql && (
              <button
                onClick={() => onPreviewSql(incident.generated_sql!, incident.id)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 rounded-lg transition-all cursor-pointer"
              >
                <FileCode2 className="w-3.5 h-3.5" />
                <span>Review SQL</span>
              </button>
            )}

            {incident.status === 'RESOLVED' && (
              <div className="flex items-center gap-1 text-xs font-medium text-emerald-400 px-2 py-1 bg-emerald-500/10 rounded">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Healed</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};