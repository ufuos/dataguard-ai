/**
 * Welcome/Health API endpoints for omnimemory-ai
 * Endpoints for checking memory graph status, system health, and core vector metrics.
 */

import apiClient, { ApiResponse } from './client';

export interface WelcomeData {
  message: string;
  version: string;
  status: 'healthy' | 'degraded' | 'maintenance';
  timestamp: string;
  features: {
    vectorSync: boolean;
    contextRetrieval: boolean;
    graphRelations: boolean;
    [key: string]: boolean;
  };
}

export interface AppStats {
  totalUsers: number;
  totalMemoriesStored: number;   // Total chunks / embeddings ingested
  totalRecallOperations: number; // Search, retrieval, and context injection queries handled
}

/**
 * Get welcome/health check data for the memory engine
 */
export const getWelcome = async (): Promise<WelcomeData> => {
  const response = await apiClient.get<ApiResponse<WelcomeData>>('/welcome');
  return response.data.data;
};

/**
 * Get overall memory network statistics
 */
export const getAppStats = async (): Promise<AppStats> => {
  const response = await apiClient.get<ApiResponse<AppStats>>('/stats');
  return response.data.data;
};

/**
 * Check core API and Vector DB health status
 */
export const checkHealth = async (): Promise<boolean> => {
  try {
    await apiClient.get('/health');
    return true;
  } catch {
    return false;
  }
};