import { useQuery, useQueryClient } from '@tanstack/react-query';
import { agentApi } from '../api/agent.api';

// ============================================================================
// Query Key Constants
// ============================================================================
export const INCIDENTS_QUERY_KEY = ['incidents'] as const;

export const incidentKeys = {
  all: INCIDENTS_QUERY_KEY,
  lists: () => [...incidentKeys.all, 'list'] as const,
  list: (filters?: Record<string, any>) =>
    [...incidentKeys.lists(), { filters }] as const,
  details: () => [...incidentKeys.all, 'detail'] as const,
  detail: (id: string | number) => [...incidentKeys.details(), id] as const,
  logs: (id: string | number) => [...incidentKeys.detail(id), 'logs'] as const,
  metrics: () => [...incidentKeys.all, 'metrics'] as const,
};

// ============================================================================
// Types
// ============================================================================
export type IncidentStatus =
  | 'DETECTED'
  | 'ANALYZING'
  | 'AWAITING_APPROVAL'
  | 'RESOLVED'
  | 'REJECTED';

export type IncidentSeverity =
  | 'CRITICAL'
  | 'HIGH'
  | 'MEDIUM'
  | 'LOW';

export interface LineageContext {
  name: string;
  platform: string;
  upstream: string[];
  downstream: string[];
  is_live_datahub?: boolean;
  [key: string]: any;
}

export interface IncidentReport {
  id: string;
  target_urn: string;
  title: string;
  description: string;
  severity: IncidentSeverity;
  status: IncidentStatus;
  lineage_snapshot: LineageContext | null;
  generated_sql: string | null;
  created_at: string;
  updated_at: string;
}

export interface ExecutionLogItem {
  id: string | number;
  incident_id: string;
  node_name: string;
  log_message: string;
  timestamp: string;
}

export interface IncidentMetrics {
  total_incidents: number;
  active_incidents: number;
  awaiting_approval: number;
  resolved_incidents: number;
  rejected_incidents: number;
  avg_remediation_time_seconds: number;
}

export interface IncidentListFilters {
  status?: IncidentStatus;
  severity?: IncidentSeverity;
  search?: string;
  page?: number;
}

// ============================================================================
// Hooks
// ============================================================================

export const useGetIncidents = (
  filters?: IncidentListFilters,
  enabled = true
) => {
  return useQuery({
    queryKey: incidentKeys.list(filters),
    queryFn: async () => {
      const response = await agentApi.getIncidents(filters);
      return response.data as IncidentReport[];
    },
    enabled,
    staleTime: 1000 * 10,
    refetchInterval: 1000 * 15,
  });
};

export const useGetIncidentById = (
  id: string | undefined,
  enabled = true
) => {
  return useQuery({
    queryKey: incidentKeys.detail(id ?? ''),
    queryFn: async () => {
      if (!id) {
        throw new Error('Incident ID is required');
      }

      const response = await agentApi.getIncidentById(id);
      return response.data as IncidentReport;
    },
    enabled: !!id && enabled,
    staleTime: 1000 * 5,
  });
};

export const useGetIncidentLogs = (
  id: string | undefined,
  enabled = true
) => {
  return useQuery({
    queryKey: incidentKeys.logs(id ?? ''),
    queryFn: async () => {
      if (!id) {
        throw new Error('Incident ID is required');
      }

      const response = await agentApi.getIncidentLogs(id);
      return response.data as ExecutionLogItem[];
    },
    enabled: !!id && enabled,
    refetchInterval: 2000,
  });
};

export const useGetIncidentMetrics = () => {
  return useQuery({
    queryKey: incidentKeys.metrics(),
    queryFn: async () => {
      const response = await agentApi.getMetrics();
      return response.data as IncidentMetrics;
    },
    staleTime: 1000 * 30,
  });
};

export const useInvalidateIncidents = () => {
  const queryClient = useQueryClient();

  return {
    invalidateAll: () =>
      queryClient.invalidateQueries({
        queryKey: incidentKeys.all,
      }),

    invalidateList: () =>
      queryClient.invalidateQueries({
        queryKey: incidentKeys.lists(),
      }),

    invalidateDetail: (id: string) =>
      queryClient.invalidateQueries({
        queryKey: incidentKeys.detail(id),
      }),
  };
};

// ============================================================================
// Combined Hook
// ============================================================================

/**
 * This hook exists because DashboardPage.tsx imports:
 *
 * import { useIncidentQueries } from './useIncidentQueries';
 *
 * Exporting it fixes:
 * "does not provide an export named 'useIncidentQueries'"
 */
export const useIncidentQueries = () => {
  return {
    useGetIncidents,
    useGetIncidentById,
    useGetIncidentLogs,
    useGetIncidentMetrics,
    useInvalidateIncidents,
    incidentKeys,
    INCIDENTS_QUERY_KEY,
  };
};

export default useIncidentQueries;