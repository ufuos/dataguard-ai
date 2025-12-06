/**
 * Agent API Query Hooks
 * React Query wrappers for agent-related API calls
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getAgents,
  getAgent,
  runAgent,
  getAgentRunStatus,
  getAgentRunHistory,
  cancelAgentRun,
  getRecommendationsSummary,
  Agent,
  AgentRun,
  AgentInput,
  Recommendation,
} from '@/api/agents.api';
import { PaginatedResponse } from '@/api/client';

// Query keys for cache management
export const agentKeys = {
  all: ['agents'] as const,
  lists: () => [...agentKeys.all, 'list'] as const,
  list: (filters?: object) => [...agentKeys.lists(), filters] as const,
  details: () => [...agentKeys.all, 'detail'] as const,
  detail: (id: string) => [...agentKeys.details(), id] as const,
  runs: () => [...agentKeys.all, 'runs'] as const,
  run: (id: string) => [...agentKeys.runs(), id] as const,
  runHistory: (page?: number) => [...agentKeys.runs(), 'history', page] as const,
  recommendations: () => [...agentKeys.all, 'recommendations'] as const,
};

/**
 * Hook to fetch all agents
 */
export const useAgentsQuery = () => {
  return useQuery<Agent[], Error>({
    queryKey: agentKeys.lists(),
    queryFn: getAgents,
    staleTime: 10 * 60 * 1000, // 10 minutes - agents don't change often
  });
};

/**
 * Hook to fetch single agent
 */
export const useAgentQuery = (id: string) => {
  return useQuery<Agent, Error>({
    queryKey: agentKeys.detail(id),
    queryFn: () => getAgent(id),
    enabled: !!id,
    staleTime: 10 * 60 * 1000,
  });
};

/**
 * Hook to fetch agent run status (with polling for active runs)
 */
export const useAgentRunStatusQuery = (runId: string, enabled: boolean = true) => {
  return useQuery<AgentRun, Error>({
    queryKey: agentKeys.run(runId),
    queryFn: () => getAgentRunStatus(runId),
    enabled: !!runId && enabled,
    refetchInterval: (query) => {
      // Poll every 2 seconds if the run is still in progress
      const data = query.state.data;
      if (data?.status === 'running') {
        return 2000;
      }
      return false;
    },
  });
};

/**
 * Hook to fetch agent run history
 */
export const useAgentRunHistoryQuery = (page: number = 1, pageSize: number = 10) => {
  return useQuery<PaginatedResponse<AgentRun>, Error>({
    queryKey: agentKeys.runHistory(page),
    queryFn: () => getAgentRunHistory(page, pageSize),
    staleTime: 30 * 1000, // 30 seconds
  });
};

/**
 * Hook to fetch recommendations summary
 */
export const useRecommendationsQuery = () => {
  return useQuery<Recommendation[], Error>({
    queryKey: agentKeys.recommendations(),
    queryFn: getRecommendationsSummary,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

/**
 * Mutation hook to run an agent
 */
export const useRunAgentMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<AgentRun, Error, AgentInput>({
    mutationFn: runAgent,
    onSuccess: (data) => {
      // Invalidate run history to include new run
      queryClient.invalidateQueries({ queryKey: agentKeys.runs() });
      // Set the new run data in cache
      queryClient.setQueryData(agentKeys.run(data.id), data);
    },
  });
};

/**
 * Mutation hook to cancel an agent run
 */
export const useCancelAgentRunMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: cancelAgentRun,
    onSuccess: (_, runId) => {
      // Invalidate the specific run
      queryClient.invalidateQueries({ queryKey: agentKeys.run(runId) });
    },
  });
};
