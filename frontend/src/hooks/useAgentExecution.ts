import { useState, useCallback } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { triggerAgentExecution, approveIncidentFix, rejectIncidentFix } from '../api/agent.api';
import { useIncidentStore } from '../state/incidentStore';
import { INCIDENTS_QUERY_KEY } from '../queries/useIncidentQueries';

export interface TriggerAgentPayload {
  incidentId: string;
  targetUrn: string;
  incidentDescription: string;
}

export interface HitlActionPayload {
  incidentId: string;
  comments?: string;
}

export const useAgentExecution = () => {
  const queryClient = useQueryClient();
  const { activeIncident, setActiveIncident, updateIncidentStatus } = useIncidentStore();

  const [isExecuting, setIsExecuting] = useState<boolean>(false);
  const [executionError, setExecutionError] = useState<string | null>(null);

  // 1. Trigger Autonomous Agent Execution (LangGraph Nodes: Read Context -> Generate SQL)
  const triggerMutation = useMutation({
    mutationFn: async (payload: TriggerAgentPayload) => {
      setExecutionError(null);
      setIsExecuting(true);
      return await triggerAgentExecution(payload.incidentId, payload.targetUrn, payload.incidentDescription);
    },
    onSuccess: (data, variables) => {
      setIsExecuting(false);
      updateIncidentStatus(variables.incidentId, 'AWAITING_APPROVAL');
      
      // Invalidate queries to refresh UI views across the dashboard
      queryClient.invalidateQueries({ queryKey: [INCIDENTS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [INCIDENTS_QUERY_KEY, variables.incidentId] });
    },
    onError: (error: any) => {
      setIsExecuting(false);
      const errorMsg =
        error.response?.data?.detail ||
        error.response?.data?.message ||
        'Failed to execute agent workflow. Please verify DataHub connectivity.';
      setExecutionError(errorMsg);
    },
  });

  // 2. Human-in-the-Loop (HITL) - Approve Remediated SQL & Write-back to DataHub
  const approveMutation = useMutation({
    mutationFn: async ({ incidentId, comments }: HitlActionPayload) => {
      setExecutionError(null);
      return await approveIncidentFix(incidentId, true, comments);
    },
    onSuccess: (_, variables) => {
      updateIncidentStatus(variables.incidentId, 'RESOLVED');
      
      queryClient.invalidateQueries({ queryKey: [INCIDENTS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [INCIDENTS_QUERY_KEY, variables.incidentId] });
    },
    onError: (error: any) => {
      const errorMsg =
        error.response?.data?.detail ||
        error.response?.data?.message ||
        'Failed to approve remediation script.';
      setExecutionError(errorMsg);
    },
  });

  // 3. Human-in-the-Loop (HITL) - Reject Remediated SQL
  const rejectMutation = useMutation({
    mutationFn: async ({ incidentId, comments }: HitlActionPayload) => {
      setExecutionError(null);
      return await rejectIncidentFix(incidentId, false, comments);
    },
    onSuccess: (_, variables) => {
      updateIncidentStatus(variables.incidentId, 'REJECTED');
      
      queryClient.invalidateQueries({ queryKey: [INCIDENTS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [INCIDENTS_QUERY_KEY, variables.incidentId] });
    },
    onError: (error: any) => {
      const errorMsg =
        error.response?.data?.detail ||
        error.response?.data?.message ||
        'Failed to reject remediation script.';
      setExecutionError(errorMsg);
    },
  });

  // Helper trigger action wrapper
  const runAgent = useCallback(
    (payload: TriggerAgentPayload) => {
      return triggerMutation.mutateAsync(payload);
    },
    [triggerMutation]
  );

  // Helper HITL approval wrapper
  const approveFix = useCallback(
    (incidentId: string, comments?: string) => {
      return approveMutation.mutateAsync({ incidentId, comments });
    },
    [approveMutation]
  );

  // Helper HITL rejection wrapper
  const rejectFix = useCallback(
    (incidentId: string, comments?: string) => {
      return rejectMutation.mutateAsync({ incidentId, comments });
    },
    [rejectMutation]
  );

  const resetError = useCallback(() => {
    setExecutionError(null);
  }, []);

  return {
    // Actions
    runAgent,
    approveFix,
    rejectFix,
    resetError,

    // Execution States
    isExecuting: isExecuting || triggerMutation.isPending,
    isApproving: approveMutation.isPending,
    isRejecting: rejectMutation.isPending,
    error: executionError,

    // Store Reference
    activeIncident,
    setActiveIncident,
  };
};