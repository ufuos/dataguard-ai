/**
 * Axios API Client - omnimemory-ai
 * Centralized HTTP client with interceptors for auth, error handling, 
 * and AI memory context tracking.
 */

import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { API_BASE_URL, API_TIMEOUT } from '@/utils/constants';
import { authStorage } from '@/utils/helpers';

// Extend Axios config to allow skipping global error handlers or disabling streaming timeouts
export interface OmniRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
  skipAuth?: boolean;
  isStreaming?: boolean; // AI responses can take longer or stream chunks
}

// Create axios instance with default config matching omnimemory-ai requirements
export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    // Custom project identifier header
    'X-Project-Origin': 'omnimemory-ai',
  },
});

// Request interceptor - attach auth token and manage streaming timeouts
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const omniConfig = config as OmniRequestConfig;

    // Attach token if present and not explicitly skipped
    if (!omniConfig.skipAuth) {
      const token = authStorage.getToken();
      if (token && omniConfig.headers) {
        omniConfig.headers.Authorization = `Bearer ${token}`;
      }
    }

    // Bypass default timeout for AI generation / heavy vector embeddings processing if streaming
    if (omniConfig.isStreaming) {
      omniConfig.timeout = 0; 
    }

    return omniConfig;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Response interceptor - handle errors, token refresh, and memory extraction
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as OmniRequestConfig;

    // Handle 401 Unauthorized - attempt token refresh
    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = authStorage.getRefreshToken();
        if (refreshToken) {
          // Attempt to refresh the token
          const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
            refreshToken,
          });

          const { accessToken, refreshToken: newRefreshToken } = response.data;
          authStorage.setToken(accessToken);
          authStorage.setRefreshToken(newRefreshToken);

          // Retry the original request with new token
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          }
          return apiClient(originalRequest);
        }
      } catch (refreshError) {
        // Refresh failed - clear auth and redirect to login
        authStorage.clearAuth();
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
        return Promise.reject(refreshError);
      }
    }

    // Format error message specifically extracting backend validation or AI model errors
    const message = getErrorMessage(error);
    return Promise.reject(new Error(message));
  }
);

/**
 * Extract user-friendly error message from axios error
 */
const getErrorMessage = (error: AxiosError<{ message?: string; error?: string }>): string => {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.response?.data?.error) {
    return error.response.data.error;
  }
  if (error.message) {
    return error.message;
  }
  return 'An unexpected error occurred in omnimemory-ai services';
};

/**
 * Generic API response type for standard endpoints
 */
export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

/**
 * Paginated response type for memory banks, vector search indices, and message logs
 */
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/**
 * Project Specific Type: Structure of an omnimemory graph node/vector match response
 */
export interface MemoryVectorResponse<T> {
  matches: T[];
  namespace: string;
  queryTimeMs: number;
}

export default apiClient;