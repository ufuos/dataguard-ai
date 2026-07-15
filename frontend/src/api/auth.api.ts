/**
 * Authentication & Identity API endpoints for Omnimemory AI
 * Handles login, registration, token management, and AI memory context initialization.
 */

import apiClient, { ApiResponse } from './client';

export interface MemoryPreferences {
  /** Enables or disables the AI's long-term memory retrieval */
  isMemoryEnabled: boolean;
  /** Automatically scrub sensitive data (PII, credit cards, SSNs) before storage */
  autoPrivacyScrubbing: boolean;
  /** Retention policy for personal memory graphs (e.g., 'indefinite', '30-days') */
  retentionPolicy: 'indefinite' | '30-days' | '90-days';
  /** Max depth or token count allocated for personal context windows */
  contextWindowLimit?: number;
}

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  /** The AI plan tier regulating total memory vectors allowed (e.g., 'free', 'pro', 'enterprise') */
  aiTier: 'free' | 'pro' | 'enterprise';
  /** Custom user configurations for semantic memory processing */
  memoryPreferences: MemoryPreferences;
  createdAt: string;
  updatedAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  /** Optional onboarding defaults for initial memory setup */
  memoryPreferences?: Partial<MemoryPreferences>;
}

export interface AuthResponse {
  user: User;
  tokens: AuthTokens;
}

/**
 * Login user with credentials
 */
export const login = async (credentials: LoginCredentials): Promise<AuthResponse> => {
  const response = await apiClient.post<ApiResponse<AuthResponse>>('/auth/login', credentials);
  return response.data.data;
};

/**
 * Register new user with default memory settings
 */
export const register = async (data: RegisterData): Promise<AuthResponse> => {
  const response = await apiClient.post<ApiResponse<AuthResponse>>('/auth/register', data);
  return response.data.data;
};

/**
 * Logout user (invalidate tokens server-side and clear local session vector cache)
 */
export const logout = async (): Promise<void> => {
  await apiClient.post('/auth/logout');
};

/**
 * Get current user profile alongside active memory/AI configuration
 */
export const getCurrentUser = async (): Promise<User> => {
  const response = await apiClient.get<ApiResponse<User>>('/auth/me');
  return response.data.data;
};

/**
 * Update general user profile
 */
export const updateProfile = async (data: Partial<User>): Promise<User> => {
  const response = await apiClient.patch<ApiResponse<User>>('/auth/profile', data);
  return response.data.data;
};

/**
 * Update explicit AI memory configuration parameters
 */
export const updateMemoryPreferences = async (data: Partial<MemoryPreferences>): Promise<MemoryPreferences> => {
  const response = await apiClient.patch<ApiResponse<MemoryPreferences>>('/auth/memory-settings', data);
  return response.data.data;
};

/**
 * Change user password
 */
export const changePassword = async (currentPassword: string, newPassword: string): Promise<void> => {
  await apiClient.post('/auth/change-password', { currentPassword, newPassword });
};

/**
 * Request password reset
 */
export const requestPasswordReset = async (email: string): Promise<void> => {
  await apiClient.post('/auth/forgot-password', { email });
};

/**
 * Reset password with token
 */
export const resetPassword = async (token: string, newPassword: string): Promise<void> => {
  await apiClient.post('/auth/reset-password', { token, newPassword });
};