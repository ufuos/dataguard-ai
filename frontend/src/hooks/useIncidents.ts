import { useCallback, useMemo } from 'react';
import {
  useIncidentsQuery,
  useIncidentDetailsQuery,
} from '../queries/useIncidentQueries';
import {
  useTriggerAgentMutation,
  useApproveRemediationMutation,
  useRejectRemediationMutation,
} from '../queries/useAgentMutations';
import { useIncidentStore } from '../state/incidentStore';

export interface UseIncidentsOptions {
  statusFilter?: string;
  autoRefreshInterval?: number | false;
}

export const useIncidents = (
  selectedIncidentId?: string,
  options: UseIncidentsOptions = {}
) => {
  const { statusFilter, autoRefreshInterval = 5000 } = options;

  // Zustand state management for active incident selection & local UI state
  const {
    activeIncidentId,
    setActiveIncidentId,
    selectedFilter,
    setSelectedFilter,
    searchTerm,
    setSearchTerm,
  } = useIncidentStore();

  // Determine current active ID (explicit prop takes precedence over global state)
  const currentId = selectedIncidentId || activeIncidentId;

  // 1. React Query: Fetch incident list
  const {
    data: incidents = [],
    isLoading: isLoadingIncidents,
    isError: isErrorIncidents,
    error: incidentsError,
    refetch: refetchIncidents,
  } = useIncidentsQuery({
    refetchInterval: autoRefreshInterval,
  });

  // 2. React Query: Fetch detailed context & DataHub snapshot for current selected incident
  const {
    data: selectedIncident,
    isLoading: isLoadingDetails,
    isError: isErrorDetails,
    error: detailsError,
    refetch: refetchDetails,
  } = useIncidentDetailsQuery(currentId, {
    enabled: Boolean(currentId),
  });

  // 3. React Query Mutations for Agent & HITL governance
  const triggerAgentMutation = useTriggerAgentMutation();
  const approveRemediationMutation = useApproveRemediationMutation();
  const rejectRemediationMutation = useRejectRemediationMutation();

  // Filtered & Searched Incident List Memoization
  const filteredIncidents = useMemo(() => {
    return incidents.filter((incident) => {
      const activeFilter = statusFilter || selectedFilter;
      const matchesStatus =
        !activeFilter || activeFilter === 'ALL' || incident.status === activeFilter;

      const matchesSearch =
        !searchTerm ||
        incident.target_urn.toLowerCase().includes(searchTerm.toLowerCase()) ||
        incident.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        incident.title.toLowerCase().includes(searchTerm.toLowerCase());

      return matchesStatus && matchesSearch;
    });
  }, [incidents, statusFilter, selectedFilter, searchTerm]);

  // Aggregate metric counts for dashboard overview widgets
  const metrics = useMemo(() => {
    return {
      total: incidents.length,
      open: incidents.filter((i) => i.status === 'OPEN').length,
      analyzing: incidents.filter((i) => i.status === 'ANALYZING').length,
      awaitingApproval: incidents.filter(
        (i) => i.status === 'AWAITING_APPROVAL'
      ).length,
      resolved: incidents.filter((i) => i.status === 'RESOLVED').length,
      rejected: incidents.filter((i) => i.status === 'REJECTED').length,
    };
  }, [incidents]);

  // Action Handlers
  const selectIncident = useCallback(
    (id: string | null) => {
      setActiveIncidentId(id);
    },
    [setActiveIncidentId]
  );

  const triggerAgentExecution = useCallback(
    async (targetUrn: string, description: string) => {
      return triggerAgentMutation.mutateAsync({ targetUrn, description });
    },
    [triggerAgentMutation]
  );

  const approveRemediation = useCallback(
    async (incidentId: string, feedback?: string) => {
      return approveRemediationMutation.mutateAsync({ incidentId, feedback });
    },
    [approveRemediationMutation]
  );

  const rejectRemediation = useCallback(
    async (incidentId: string, reason: string) => {
      return rejectRemediationMutation.mutateAsync({ incidentId, reason });
    },
    [rejectRemediationMutation]
  );

  return {
    // Data State
    incidents: filteredIncidents,
    rawIncidents: incidents,
    selectedIncident: selectedIncident || null,
    metrics,

    // UI Filters State
    selectedFilter,
    setSelectedFilter,
    searchTerm,
    setSearchTerm,

    // Status Flags
    isLoading: isLoadingIncidents,
    isLoadingDetails,
    isError: isErrorIncidents || isErrorDetails,
    error: incidentsError || detailsError,

    // Mutation Operations & State
    isTriggering: triggerAgentMutation.isPending,
    isApproving: approveRemediationMutation.isPending,
    isRejecting: rejectRemediationMutation.isPending,

    // Action Handlers
    selectIncident,
    triggerAgentExecution,
    approveRemediation,
    rejectRemediation,
    refetchIncidents,
    refetchDetails,
  };
};