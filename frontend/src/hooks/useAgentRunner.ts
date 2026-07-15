/**
 * useAgentRunner Hook
 * Manages the execution and monitoring of AI agents for Omnimemory AI
 */

import { useState, useCallback, useEffect } from 'react';
import { useStore } from '@/state/store';
import { useRunAgentMutation, useCancelAgentRunMutation, useAgentRunStatusQuery } from '@/queries/useAgentQuery';
import { AgentInput, AgentOutput, AgentRun } from '@/api/agents.api';
import { AGENT_STATUS } from '@/utils/constants';
import { toast } from '@/hooks/use-toast';
import { delay } from '@/utils/helpers';

interface UseAgentRunnerOptions {
  onComplete?: (output: AgentOutput) => void;
  onError?: (error: string) => void;
}

/**
 * Hook for running and monitoring AI memory agents
 */
export const useAgentRunner = (options: UseAgentRunnerOptions = {}) => {
  const { onComplete, onError } = options;
  
  const [runId, setRunId] = useState<string | null>(null);
  const [isPolling, setIsPolling] = useState(false);
  
  const {
    selectedAgent,
    currentRun,
    isRunning,
    startRun,
    completeRun,
    failRun,
    cancelRun,
    clearCurrentRun,
  } = useStore();

  // Mutations
  const runAgentMutation = useRunAgentMutation();
  const cancelAgentMutation = useCancelAgentRunMutation();

  // Poll for run status
  const { data: runStatus } = useAgentRunStatusQuery(runId || '', isPolling);

  // Handle run status updates
  useEffect(() => {
    if (!runStatus) return;

    if (runStatus.status === AGENT_STATUS.COMPLETED && runStatus.output) {
      setIsPolling(false);
      completeRun(runStatus.output);
      onComplete?.(runStatus.output);
      toast({
        title: 'Synthesis Complete',
        description: 'Your memory graph and insights are fully updated!',
      });
    } else if (runStatus.status === AGENT_STATUS.ERROR) {
      setIsPolling(false);
      failRun(runStatus.error || 'An error occurred');
      onError?.(runStatus.error || 'An error occurred');
      toast({
        title: 'Memory Agent Error',
        description: runStatus.error || 'Something went wrong during indexing',
        variant: 'destructive',
      });
    }
  }, [runStatus, completeRun, failRun, onComplete, onError]);

  /**
   * Execute an agent with given input
   */
  const execute = useCallback(
    async (input: AgentInput) => {
      if (!selectedAgent) {
        toast({
          title: 'No Agent Selected',
          description: 'Please select a memory agent first',
          variant: 'destructive',
        });
        return;
      }

      try {
        // Start local state tracking
        startRun(selectedAgent.id, selectedAgent.type);

        // Call API
        const run = await runAgentMutation.mutateAsync(input);
        setRunId(run.id);
        setIsPolling(true);

        toast({
          title: 'Agent Started',
          description: `${selectedAgent.name} is indexing and consolidating your memory vectors...`,
        });

        return run;
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to initialize agent';
        failRun(message);
        onError?.(message);
      }
    },
    [selectedAgent, startRun, runAgentMutation, failRun, onError]
  );

  /**
   * Execute with simulated progress (for demo purposes)
   */
  const executeDemo = useCallback(
    async (input: AgentInput) => {
      if (!selectedAgent) return;

      try {
        startRun(selectedAgent.id, selectedAgent.type);

        toast({
          title: 'Agent Started (Demo)',
          description: `${selectedAgent.name} is building semantic connections...`,
        });

        // Simulate memory ingestion and processing time
        await delay(2000 + Math.random() * 2000);

        // Generate mock memory-focused output
        const mockOutput: AgentOutput = {
          summary: `Based on your recent interactions and knowledge base, here is the cognitive synthesis from ${selectedAgent.name}.`,
          recommendations: [
            {
              id: '1',
              title: 'Consolidate Contextual Nodes',
              description: 'Merge 14 floating notes related to your current software architecture into a centralized concept map.',
              priority: 'high',
              potentialSavings: 45, // Saved 45 minutes of search time
              action: 'Approve automatic structural linking',
            },
            {
              id: '2',
              title: 'Resolve Contradictory Information',
              description: 'Found conflicting data points regarding scheduled project deadlines between email drafts and chats.',
              priority: 'medium',
              potentialSavings: 15,
              action: 'Review conflicting timeline entries',
            },
            {
              id: '3',
              title: 'Surface Forgotten Ideas',
              description: 'We found an old conceptual design from last quarter that directly shares 85% contextual overlap with your active project.',
              priority: 'high',
              potentialSavings: 120,
              action: 'Recall related design document',
            },
          ],
          insights: [
            {
              id: '1',
              title: 'Semantic Graph Density',
              value: 'High (+24%)',
              trend: 'up',
              description: 'You are making strong associative leaps between separate research folders.',
            },
            {
              id: '2',
              title: 'Information Entropy',
              value: 'Low (0.34)',
              trend: 'down',
              description: 'Unstructured cognitive clutter has reduced significantly after organizing this batch.',
            },
            {
              id: '3',
              title: 'Retrieval Latency',
              value: '84ms',
              trend: 'up', // 'up' in terms of improvement/health
              description: 'Core memory nodes are highly indexed and easily recallable by natural prompts.',
            },
          ],
          metrics: {
            recallAccuracy: 96,
            knowledgeGraphDensity: 74,
            cognitiveLoadReduction: 35,
            activeConnections: 1422,
          },
        };

        completeRun(mockOutput);
        onComplete?.(mockOutput);

        toast({
          title: 'Synthesis Complete',
          description: 'Your memory graph and insights are fully updated!',
        });

        return mockOutput;
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Memory synthesis failed';
        failRun(message);
        onError?.(message);
      }
    },
    [selectedAgent, startRun, completeRun, failRun, onComplete, onError]
  );

  /**
   * Cancel the current run
   */
  const cancel = useCallback(async () => {
    if (runId) {
      try {
        await cancelAgentMutation.mutateAsync(runId);
      } catch (error) {
        // Ignore cancellation errors
      }
    }
    setIsPolling(false);
    setRunId(null);
    cancelRun();

    toast({
      title: 'Agent Aborted',
      description: 'The memory consolidation agent was stopped.',
    });
  }, [runId, cancelAgentMutation, cancelRun]);

  /**
   * Reset the runner state
   */
  const reset = useCallback(() => {
    setRunId(null);
    setIsPolling(false);
    clearCurrentRun();
  }, [clearCurrentRun]);

  return {
    // State
    currentRun,
    isRunning,
    selectedAgent,
    isPending: runAgentMutation.isPending,
    
    // Actions
    execute,
    executeDemo, // For demo without backend
    cancel,
    reset,
  };
};

export default useAgentRunner;