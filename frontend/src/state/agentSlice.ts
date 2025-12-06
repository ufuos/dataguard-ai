/**
 * Agent State Slice
 * Manages AI agent state, runs, and results
 */

import { StateCreator } from 'zustand';
import { Agent, AgentRun, AgentOutput, Recommendation } from '@/api/agents.api';
import { AGENT_STATUS } from '@/utils/constants';

export interface AgentSlice {
  // State
  agents: Agent[];
  selectedAgent: Agent | null;
  currentRun: AgentRun | null;
  runHistory: AgentRun[];
  recommendations: Recommendation[];
  isRunning: boolean;
  error: string | null;

  // Actions
  setAgents: (agents: Agent[]) => void;
  selectAgent: (agent: Agent | null) => void;
  startRun: (agentId: string, agentType: string) => void;
  updateRunStatus: (runId: string, status: string) => void;
  completeRun: (output: AgentOutput) => void;
  failRun: (error: string) => void;
  cancelRun: () => void;
  addToHistory: (run: AgentRun) => void;
  setRecommendations: (recommendations: Recommendation[]) => void;
  clearCurrentRun: () => void;
  setError: (error: string | null) => void;
}

export const createAgentSlice: StateCreator<AgentSlice> = (set, get) => ({
  // Initial state
  agents: [],
  selectedAgent: null,
  currentRun: null,
  runHistory: [],
  recommendations: [],
  isRunning: false,
  error: null,

  // Actions
  setAgents: (agents) => set({ agents }),

  selectAgent: (agent) => set({ selectedAgent: agent, error: null }),

  startRun: (agentId, agentType) =>
    set({
      currentRun: {
        id: `run-${Date.now()}`,
        agentId,
        agentType: agentType as AgentRun['agentType'],
        status: AGENT_STATUS.RUNNING,
        input: {},
        startedAt: new Date().toISOString(),
      },
      isRunning: true,
      error: null,
    }),

  updateRunStatus: (runId, status) =>
    set((state) => ({
      currentRun:
        state.currentRun?.id === runId
          ? { ...state.currentRun, status: status as AgentRun['status'] }
          : state.currentRun,
    })),

  completeRun: (output) =>
    set((state) => {
      const completedRun = state.currentRun
        ? {
            ...state.currentRun,
            status: AGENT_STATUS.COMPLETED as AgentRun['status'],
            output,
            completedAt: new Date().toISOString(),
            duration: state.currentRun.startedAt
              ? Date.now() - new Date(state.currentRun.startedAt).getTime()
              : undefined,
          }
        : null;

      return {
        currentRun: completedRun,
        isRunning: false,
        runHistory: completedRun
          ? [completedRun, ...state.runHistory]
          : state.runHistory,
      };
    }),

  failRun: (error) =>
    set((state) => ({
      currentRun: state.currentRun
        ? {
            ...state.currentRun,
            status: AGENT_STATUS.ERROR as AgentRun['status'],
            error,
            completedAt: new Date().toISOString(),
          }
        : null,
      isRunning: false,
      error,
    })),

  cancelRun: () =>
    set((state) => ({
      currentRun: state.currentRun
        ? {
            ...state.currentRun,
            status: AGENT_STATUS.IDLE as AgentRun['status'],
            completedAt: new Date().toISOString(),
          }
        : null,
      isRunning: false,
    })),

  addToHistory: (run) =>
    set((state) => ({
      runHistory: [run, ...state.runHistory],
    })),

  setRecommendations: (recommendations) => set({ recommendations }),

  clearCurrentRun: () => set({ currentRun: null, isRunning: false, error: null }),

  setError: (error) => set({ error }),
});
