/**
 * AI Agents API endpoints
 * Endpoints for managing and running financial AI agents
 */

import apiClient, { ApiResponse, PaginatedResponse } from './client';
import { AGENT_STATUS, AGENT_TYPES } from '@/utils/constants';

export type AgentType = (typeof AGENT_TYPES)[keyof typeof AGENT_TYPES];
export type AgentStatus = (typeof AGENT_STATUS)[keyof typeof AGENT_STATUS];

export interface Agent {
  id: string;
  type: AgentType;
  name: string;
  description: string;
  icon: string;
  isActive: boolean;
  config: Record<string, unknown>;
}

export interface AgentRun {
  id: string;
  agentId: string;
  agentType: AgentType;
  status: AgentStatus;
  input: Record<string, unknown>;
  output?: AgentOutput;
  error?: string;
  startedAt: string;
  completedAt?: string;
  duration?: number;
}

export interface AgentOutput {
  summary: string;
  recommendations: Recommendation[];
  insights: Insight[];
  metrics?: Record<string, number>;
}

export interface Recommendation {
  id: string;
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  potentialSavings?: number;
  action: string;
}

export interface Insight {
  id: string;
  title: string;
  value: string | number;
  trend?: 'up' | 'down' | 'stable';
  description: string;
}

export interface AgentInput {
  agentType: AgentType;
  data: Record<string, unknown>;
  options?: {
    detailed?: boolean;
    timeframe?: 'month' | 'quarter' | 'year';
  };
}

/**
 * Get all available agents
 */
export const getAgents = async (): Promise<Agent[]> => {
  const response = await apiClient.get<ApiResponse<Agent[]>>('/agents');
  return response.data.data;
};

/**
 * Get single agent by ID
 */
export const getAgent = async (id: string): Promise<Agent> => {
  const response = await apiClient.get<ApiResponse<Agent>>(`/agents/${id}`);
  return response.data.data;
};

/**
 * Run an agent with input data
 */
export const runAgent = async (input: AgentInput): Promise<AgentRun> => {
  const response = await apiClient.post<ApiResponse<AgentRun>>('/agents/run', input);
  return response.data.data;
};

/**
 * Get agent run status
 */
export const getAgentRunStatus = async (runId: string): Promise<AgentRun> => {
  const response = await apiClient.get<ApiResponse<AgentRun>>(`/agents/runs/${runId}`);
  return response.data.data;
};

/**
 * Get agent run history
 */
export const getAgentRunHistory = async (
  page: number = 1,
  pageSize: number = 10
): Promise<PaginatedResponse<AgentRun>> => {
  const response = await apiClient.get<PaginatedResponse<AgentRun>>('/agents/runs', {
    params: { page, pageSize },
  });
  return response.data;
};

/**
 * Cancel running agent
 */
export const cancelAgentRun = async (runId: string): Promise<void> => {
  await apiClient.post(`/agents/runs/${runId}/cancel`);
};

/**
 * Get agent recommendations summary
 */
export const getRecommendationsSummary = async (): Promise<Recommendation[]> => {
  const response = await apiClient.get<ApiResponse<Recommendation[]>>('/agents/recommendations');
  return response.data.data;
};
