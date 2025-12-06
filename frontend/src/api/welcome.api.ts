/**
 * Welcome/Health API endpoints
 * Endpoints for checking API status and initial app data
 */

import apiClient, { ApiResponse } from './client';

export interface WelcomeData {
  message: string;
  version: string;
  status: 'healthy' | 'degraded' | 'maintenance';
  timestamp: string;
  features: string[];
}

export interface AppStats {
  totalUsers: number;
  totalAgentRuns: number;
  savingsGenerated: number;
}

/**
 * Get welcome/health check data
 */
export const getWelcome = async (): Promise<WelcomeData> => {
  const response = await apiClient.get<ApiResponse<WelcomeData>>('/welcome');
  return response.data.data;
};

/**
 * Get application statistics
 */
export const getAppStats = async (): Promise<AppStats> => {
  const response = await apiClient.get<ApiResponse<AppStats>>('/stats');
  return response.data.data;
};

/**
 * Check API health status
 */
export const checkHealth = async (): Promise<boolean> => {
  try {
    await apiClient.get('/health');
    return true;
  } catch {
    return false;
  }
};
