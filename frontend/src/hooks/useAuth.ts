/**
 * useAuth Hook
 * Authentication management hook with login, logout, and session handling
 * Customized for OmniMemory AI
 */

import { useCallback } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useStore } from '@/state/store';
import {
  login as loginApi,
  register as registerApi,
  logout as logoutApi,
  getCurrentUser,
  LoginCredentials,
  RegisterData,
  User,
} from '@/api/auth.api';
import { authStorage } from '@/utils/helpers';
import { ROUTES } from '@/utils/constants';
import { toast } from '@/hooks/use-toast';

// Query keys
export const authKeys = {
  user: ['auth', 'user'] as const,
};

/**
 * Main authentication hook
 * Provides login, logout, register functions and auth state
 */
export const useAuth = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  const {
    user,
    isAuthenticated,
    isLoading,
    error,
    login: setLogin,
    logout: setLogout,
    setLoading,
    setError,
  } = useStore();

  // Query for current user (validates existing session)
  const userQuery = useQuery<User, Error>({
    queryKey: authKeys.user,
    queryFn: getCurrentUser,
    enabled: isAuthenticated && !user,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  // Login mutation
  const loginMutation = useMutation({
    mutationFn: loginApi,
    onMutate: () => {
      setLoading(true);
      setError(null);
    },
    onSuccess: (data) => {
      // Store tokens
      authStorage.setToken(data.tokens.accessToken);
      authStorage.setRefreshToken(data.tokens.refreshToken);
      authStorage.setUser(data.user);
      
      // Update store
      setLogin(data.user);
      
      // Update query cache
      queryClient.setQueryData(authKeys.user, data.user);
      
      toast({
        title: 'Welcome back!',
        description: `Logged in as ${data.user.name}. Your OmniMemory is synchronized.`,
      });
      
      navigate(ROUTES.DASHBOARD);
    },
    onError: (error: Error) => {
      setError(error.message);
      setLoading(false);
      toast({
        title: 'Login failed',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // Register mutation
  const registerMutation = useMutation({
    mutationFn: registerApi,
    onMutate: () => {
      setLoading(true);
      setError(null);
    },
    onSuccess: (data) => {
      // Store tokens
      authStorage.setToken(data.tokens.accessToken);
      authStorage.setRefreshToken(data.tokens.refreshToken);
      authStorage.setUser(data.user);
      
      // Update store
      setLogin(data.user);
      
      toast({
        title: 'Account created!',
        description: 'Welcome to OmniMemory AI. Let’s start capture your ideas.',
      });
      
      navigate(ROUTES.DASHBOARD);
    },
    onError: (error: Error) => {
      setError(error.message);
      setLoading(false);
      toast({
        title: 'Registration failed',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // Logout mutation
  const logoutMutation = useMutation({
    mutationFn: logoutApi,
    onMutate: () => {
      // Optimistically clear auth state
      authStorage.clearAuth();
      setLogout();
      queryClient.clear();
    },
    onSettled: () => {
      navigate(ROUTES.LOGIN);
      toast({
        title: 'Session closed',
        description: 'Your memory cache has been safely locked. See you soon!',
      });
    },
  });

  // Login handler
  const login = useCallback(
    (credentials: LoginCredentials) => {
      loginMutation.mutate(credentials);
    },
    [loginMutation]
  );

  // Register handler
  const register = useCallback(
    (data: RegisterData) => {
      registerMutation.mutate(data);
    },
    [registerMutation]
  );

  // Logout handler
  const logout = useCallback(() => {
    logoutMutation.mutate();
  }, [logoutMutation]);

  // Check if there's a valid session on mount
  const checkAuth = useCallback(() => {
    const token = authStorage.getToken();
    const storedUser = authStorage.getUser<User>();
    
    if (token && storedUser) {
      setLogin(storedUser);
      return true;
    }
    return false;
  }, [setLogin]);

  return {
    // State
    user: user || userQuery.data,
    isAuthenticated,
    isLoading: isLoading || loginMutation.isPending || registerMutation.isPending,
    error,
    
    // Actions
    login,
    register,
    logout,
    checkAuth,
    
    // Mutation states for UI feedback
    isLoginPending: loginMutation.isPending,
    isRegisterPending: registerMutation.isPending,
    isLogoutPending: logoutMutation.isPending,
  };
};

export default useAuth;