import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import api from '../lib/axios';

// ============================================================================
// Type Definitions
// ============================================================================

export interface TriggerAgentPayload {
  incidentId: string;
  targetUrn: string;
}

export interface HitlApprovalPayload {
  incidentId: string;
  isApproved: boolean;
  feedback?: string;
}

// ============================================================================
// API Calls
// ============================================================================

const triggerAgentExecution = async (payload: TriggerAgentPayload) => {
  const response = await api.post('/api/agent/incidents/trigger/', {
    incident_id: payload.incidentId,
    target_urn: payload.targetUrn,
  });

  return response.data;
};

const submitStewardDecision = async (payload: HitlApprovalPayload) => {
  const response = await api.post(
    `/api/agent/incidents/${payload.incidentId}/approve/`,
    {
      is_approved: payload.isApproved,
      feedback: payload.feedback,
    }
  );

  return response.data;
};

// ============================================================================
// React Query Hooks
// ============================================================================

export const useTriggerAgentMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: triggerAgentExecution,

    onMutate: () => {
      toast.loading('Initializing DataGuard Agent...', {
        id: 'trigger-agent',
      });
    },

    onSuccess: (_data, variables) => {
      toast.success('Agent execution triggered successfully', {
        id: 'trigger-agent',
        description: 'Analyzing DataHub lineage and synthesizing SQL fix.',
      });

      queryClient.invalidateQueries({
        queryKey: ['incidents'],
      });

      queryClient.invalidateQueries({
        queryKey: ['incident', variables.incidentId],
      });
    },

    onError: (error: any) => {
      toast.error('Execution Failed', {
        id: 'trigger-agent',
        description:
          error?.response?.data?.message ||
          error?.response?.data?.detail ||
          'Failed to trigger agent',
      });
    },
  });
};

export const useHitlApprovalMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: submitStewardDecision,

    onMutate: () => {
      toast.loading('Submitting steward decision...', {
        id: 'hitl-approval',
      });
    },

    onSuccess: (_data, variables) => {
      toast.success(
        `Remediation ${variables.isApproved ? 'Approved' : 'Rejected'}`,
        {
          id: 'hitl-approval',
          description: variables.isApproved
            ? 'Executing write-back to DataHub.'
            : 'Remediation cancelled. DataHub state unchanged.',
        }
      );

      queryClient.invalidateQueries({
        queryKey: ['incidents'],
      });

      queryClient.invalidateQueries({
        queryKey: ['incident', variables.incidentId],
      });
    },

    onError: (error: any) => {
      toast.error('Action Failed', {
        id: 'hitl-approval',
        description:
          error?.response?.data?.message ||
          error?.response?.data?.detail ||
          'Failed to submit decision',
      });
    },
  });
};

// ============================================================================
// Combined Hook
// ============================================================================

export const useAgentMutations = () => {
  const triggerAgent = useTriggerAgentMutation();
  const submitApproval = useHitlApprovalMutation();

  return {
    triggerAgent,
    submitApproval,
  };
};

export default useAgentMutations;