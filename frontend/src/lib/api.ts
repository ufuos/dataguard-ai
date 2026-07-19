// src/lib/api.ts
import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { API_BASE_URL } from '../utils/constants';

// =========================================================
// 1. DATA TYPE DEFINITIONS
// =========================================================
export interface User {
  id: number;
  email: string;
  username: string;
}

export interface LoginResponse {
  access: string;
  refresh: string;
  user: User;
}

export interface ChatSession {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export interface ChatMessage {
  id: string;
  session_id: string;
  sender: 'user' | 'assistant';
  content: string;
  created_at: string;
}

export interface DashboardStats {
  total_chats: number;
  total_docs: number;
  tokens_used: number;
  storage_used_bytes: number;
}

export interface Document {
  id: number;
  title: string;
  file?: string;
  content?: string;
  created_at: string;
  updated_at: string;
}

export interface MemoryItem {
  id: number;
  key: string;
  value: string;
  created_at: string;
}

export interface PricingPlan {
  id: string;
  name: string;
  price: number;
  features: string[];
}

// =========================================================
// 2. CONFIGURATION & INTERCEPTORS (SILENT RE-AUTH)
// =========================================================
export const apiInstance = axios.create({
  baseURL: API_BASE_URL || 'http://localhost:8000',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Access token injector
apiInstance.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem('access_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auto-refresh on 401
let isRefreshing = false;
let refreshSubscribers: ((token: string) => void)[] = [];

const subscribeTokenRefresh = (cb: (token: string) => void) => {
  refreshSubscribers.push(cb);
};

const onRefreshed = (token: string) => {
  refreshSubscribers.map((cb) => cb(token));
  refreshSubscribers = [];
};

apiInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem('refresh_token');

      if (!refreshToken) {
        localStorage.clear();
        return Promise.reject(error);
      }

      if (!isRefreshing) {
        isRefreshing = true;
        try {
          const res = await axios.post(`${API_BASE_URL}/api/auth/token/refresh/`, {
            refresh: refreshToken,
          });
          const newAccess = res.data.access;
          localStorage.setItem('access_token', newAccess);
          isRefreshing = false;
          onRefreshed(newAccess);
        } catch (refreshError) {
          isRefreshing = false;
          localStorage.clear();
          window.location.href = '/login';
          return Promise.reject(refreshError);
        }
      }

      return new Promise((resolve) => {
        subscribeTokenRefresh((token: string) => {
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${token}`;
          }
          resolve(apiInstance(originalRequest));
        });
      });
    }
    return Promise.reject(error);
  }
);

// =========================================================
// 3. COMPLETE API CONSUMABLES
// =========================================================
export const api = {
  getRoot: () => apiInstance.get('/api/').then(r => r.data),
  
  auth: {
    register: (payload: Record<string, any>) => apiInstance.post<User>('/api/auth/register/', payload).then(r => r.data),
    login: (payload: Record<string, any>) => apiInstance.post<LoginResponse>('/api/auth/login/', payload).then(r => r.data),
    logout: () => {
      const refresh = localStorage.getItem('refresh_token');
      return apiInstance.post('/api/auth/logout/', { refresh }).finally(() => localStorage.clear());
    },
    verifyToken: (token: string) => apiInstance.post('/api/auth/token/verify/', { token }).then(r => r.data),
  },

  chats: {
    list: () => apiInstance.get<ChatSession[]>('/api/chats/').then(r => r.data),
    create: (payload?: { title?: string }) => apiInstance.post<ChatSession>('/api/chats/', payload).then(r => r.data),
    get: (id: string) => apiInstance.get<ChatSession>(`/api/chats/${id}/`).then(r => r.data),
    delete: (id: string) => apiInstance.delete(`/api/chats/${id}/`).then(r => r.data),
    sendMessage: (sessionId: string, content: string) => apiInstance.post<ChatMessage>(`/api/chats/${sessionId}/messages/`, { content }).then(r => r.data),
  },

  dashboard: {
    getStats: () => apiInstance.get<DashboardStats>('/api/dashboard/stats/').then(r => r.data),
  },

  docs: {
    list: () => apiInstance.get<Document[]>('/api/docs/').then(r => r.data),
    create: (fd: FormData) => apiInstance.post<Document>('/api/docs/', fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data),
    get: (id: number) => apiInstance.get<Document>(`/api/docs/${id}/`).then(r => r.data),
    update: (id: number, p: Partial<Document>) => apiInstance.put<Document>(`/api/docs/${id}/`, p).then(r => r.data),
    patch: (id: number, p: Partial<Document>) => apiInstance.patch<Document>(`/api/docs/${id}/`, p).then(r => r.data),
    delete: (id: number) => apiInstance.delete(`/api/docs/${id}/`).then(r => r.data),
  },

  features: {
    list: () => apiInstance.get<string[]>('/api/features/').then(r => r.data),
  },

  memory: {
    list: () => apiInstance.get<MemoryItem[]>('/api/memory/').then(r => r.data),
    create: (p: { key: string; value: string }) => apiInstance.post<MemoryItem>('/api/memory/', p).then(r => r.data),
  },

  pricing: {
    list: () => apiInstance.get<PricingPlan[]>('/api/pricing/').then(r => r.data),
  }
};