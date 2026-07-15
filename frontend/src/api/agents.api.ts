/**
 * OmniMemory AI Agents API endpoints
 * Endpoints for managing and running multi-modal memory synthesis, indexing, and recall agents.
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
  config: Record<string, unknown>; // e.g., chunk size, embedding model, retention rules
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
  synthesizedKnowledge: MemoryNode[];
  semanticInsights: SemanticInsight[];
  performanceMetrics?: {
    tokensProcessed?: number;
    vectorsIndexed?: number;
    recallConfidenceScore?: number;
  };
}

export interface MemoryNode {
  id: string;
  title: string;
  description: string;
  relevanceScore: number; // Replaces potentialSavings to reflect semantic strength
  category: 'entity' | 'concept' | 'event' | 'relation';
  associatedSources: string[]; // Reference IDs to raw text, audio files, or web pages
}

export interface SemanticInsight {
  id: string;
  title: string;
  observedPattern: string | number;
  connectionType: 'contradiction' | 'corroboration' | 'evolution' | 'anomaly';
  description: string;
}

export interface AgentInput {
  agentType: AgentType;
  data: Record<string, unknown>; // Can represent text chunks, document URLs, or cross-platform webhooks
  options?: {
    deepSynthesize?: boolean; // Replaces "detailed" to fit memory deep-mapping
    temporalWindow?: 'session' | 'day' | 'week' | 'infinity'; // Timeframes relevant to episodic vs long-term memory
  };
}

/**
 * Get all available agents (e.g., VectorIndexerAgent, GraphSynthesisAgent, EpistemicCleanupAgent)
 */
export const getAgents = async (): Promise<Agent[]> => {
  const response = await apiClient.get<ApiResponse<Agent[]>>('/agents');
  return response.data.data;
};

/**
 * Get single memory/synthesis agent by ID
 */
export const getAgent = async (id: string): Promise<Agent> => {
  const response = await apiClient.get<ApiResponse<Agent>>(`/agents/${id}`);
  return response.data.data;
};

/**
 * Run a memory consolidation, extraction, or semantic-sync agent
 */
export const runAgent = async (input: AgentInput): Promise<AgentRun> => {
  const response = await apiClient.post<ApiResponse<AgentRun>>('/agents/run', input);
  return response.data.data;
};

/**
 * Get agent execution/indexing status
 */
export const getAgentRunStatus = async (runId: string): Promise<AgentRun> => {
  const response = await apiClient.get<ApiResponse<AgentRun>>(`/agents/runs/${runId}`);
  return response.data.data;
};

/**
 * Get historical record of agent memory executions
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
 * Halt a heavy memory sync or knowledge graph distillation run
 */
export const cancelAgentRun = async (runId: string): Promise<void> => {
  await apiClient.post(`/agents/runs/${runId}/cancel`);
};

/**
 * Get a fresh summary of synthesized memory nodes / knowledge structures across the graph
 */
export const getMemorySynthesisSummary = async (): Promise<MemoryNode[]> => {
  const response = await apiClient.get<ApiResponse<MemoryNode[]>>('/agents/memory-summary');
  return response.data.data;
};