/**
 * useAgentRunner Hook
 * Manages the execution and monitoring of AI agents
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
 * Hook for running and monitoring AI agents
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
        title: 'Analysis Complete',
        description: 'Your financial insights are ready!',
      });
    } else if (runStatus.status === AGENT_STATUS.ERROR) {
      setIsPolling(false);
      failRun(runStatus.error || 'An error occurred');
      onError?.(runStatus.error || 'An error occurred');
      toast({
        title: 'Agent Error',
        description: runStatus.error || 'Something went wrong',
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
          description: 'Please select an agent first',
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
          description: `${selectedAgent.name} is analyzing your data...`,
        });

        return run;
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to start agent';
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
          title: 'Agent Started',
          description: `${selectedAgent.name} is analyzing your data...`,
        });

        // Simulate processing time
        await delay(2000 + Math.random() * 2000);

        // Generate mock output
        const mockOutput: AgentOutput = {
          summary: `Based on your financial data, here are personalized recommendations from ${selectedAgent.name}.`,
          recommendations: [
            {
              id: '1',
              title: 'Optimize Monthly Savings',
              description: 'Increase your savings rate by 5% by reducing discretionary spending.',
              priority: 'high',
              potentialSavings: 250,
              action: 'Set up automatic transfers to savings',
            },
            {
              id: '2',
              title: 'Review Subscription Services',
              description: 'Cancel unused subscriptions to save money.',
              priority: 'medium',
              potentialSavings: 75,
              action: 'Audit current subscriptions',
            },
            {
              id: '3',
              title: 'Refinance High-Interest Debt',
              description: 'Consider consolidating high-interest debt.',
              priority: 'high',
              potentialSavings: 150,
              action: 'Compare refinancing options',
            },
          ],
          insights: [
            {
              id: '1',
              title: 'Savings Rate',
              value: '18%',
              trend: 'up',
              description: 'Your savings rate has improved by 3% this quarter.',
            },
            {
              id: '2',
              title: 'Monthly Spending',
              value: '$3,450',
              trend: 'down',
              description: 'Spending decreased by 8% compared to last month.',
            },
            {
              id: '3',
              title: 'Investment Growth',
              value: '+12.5%',
              trend: 'up',
              description: 'Portfolio is outperforming market averages.',
            },
          ],
          metrics: {
            savingsRate: 18,
            monthlySpending: 3450,
            investmentGrowth: 12.5,
            debtToIncome: 28,
          },
        };

        completeRun(mockOutput);
        onComplete?.(mockOutput);

        toast({
          title: 'Analysis Complete',
          description: 'Your financial insights are ready!',
        });

        return mockOutput;
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Analysis failed';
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
      title: 'Agent Cancelled',
      description: 'The analysis has been stopped.',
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
