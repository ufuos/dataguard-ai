import apiClient from './client';

// Interfaces matching Django REST Framework auth payloads
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  email: string;
  password: string;
  first_name?: string;
  last_name?: string;
  role?: 'data_engineer' | 'data_steward' | 'admin';
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface UserProfile {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: 'data_engineer' | 'data_steward' | 'admin';
  is_staff: boolean;
  date_joined: string;
}

export interface AuthResponse {
  tokens: AuthTokens;
  user: UserProfile;
  message?: string;
}

export interface RefreshTokenResponse {
  access: string;
}

/**
 * Authentication API Service
 * Handles user authentication, token persistence, and session management.
 */
export const authApi = {
  /**
   * Authenticate user with credentials and retrieve JWT token pair
   * POST /api/auth/login/
   */
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('/api/auth/login/', credentials);
    
    if (response.data.tokens) {
      localStorage.setItem('access_token', response.data.tokens.access);
      localStorage.setItem('refresh_token', response.data.tokens.refresh);
    }
    
    return response.data;
  },

  /**
   * Register a new user account (Data Steward / Data Engineer)
   * POST /api/auth/register/
   */
  register: async (credentials: RegisterCredentials): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('/api/auth/register/', credentials);
    
    if (response.data.tokens) {
      localStorage.setItem('access_token', response.data.tokens.access);
      localStorage.setItem('refresh_token', response.data.tokens.refresh);
    }
    
    return response.data;
  },

  /**
   * Fetch details for the currently logged-in user
   * GET /api/auth/user/
   */
  getCurrentUser: async (): Promise<UserProfile> => {
    const response = await apiClient.get<UserProfile>('/api/auth/user/');
    return response.data;
  },

  /**
   * Obtain a new access token using an active refresh token
   * POST /api/auth/token/refresh/
   */
  refreshToken: async (refreshToken: string): Promise<RefreshTokenResponse> => {
    const response = await apiClient.post<RefreshTokenResponse>('/api/auth/token/refresh/', {
      refresh: refreshToken,
    });
    
    if (response.data.access) {
      localStorage.setItem('access_token', response.data.access);
    }
    
    return response.data;
  },

  /**
   * Terminate active user session by clearing tokens
   */
  logout: (): void => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  },

  /**
   * Utility helper to check if an access token exists in local storage
   */
  isAuthenticated: (): boolean => {
    return !!localStorage.getItem('access_token');
  },
};