/**
 * Welcome API Query Hook
 * React Query wrapper for welcome/health endpoints
 */

import { useQuery } from '@tanstack/react-query';
import { getWelcome, getAppStats, WelcomeData, AppStats } from '@/api/welcome.api';

// Query keys for cache management
export const welcomeKeys = {
  all: ['welcome'] as const,
  welcome: () => [...welcomeKeys.all, 'data'] as const,
  stats: () => [...welcomeKeys.all, 'stats'] as const,
};

/**
 * Hook to fetch welcome/health data
 */
export const useWelcomeQuery = () => {
  return useQuery<WelcomeData, Error>({
    queryKey: welcomeKeys.welcome(),
    queryFn: getWelcome,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 2,
  });
};

/**
 * Hook to fetch app statistics
 */
export const useAppStatsQuery = () => {
  return useQuery<AppStats, Error>({
    queryKey: welcomeKeys.stats(),
    queryFn: getAppStats,
    staleTime: 2 * 60 * 1000, // 2 minutes
    retry: 2,
  });
};
