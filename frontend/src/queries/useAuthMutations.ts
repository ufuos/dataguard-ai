import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

import { authApi } from '../api/auth.api';
import { useAuthStore } from '../state/authStore';

import type {
  LoginCredentials,
  RegisterPayload,
  AuthResponse,
  User,
} from '../api/auth.api';

export const AUTH_QUERY_KEYS = {
  user: ['auth', 'user'] as const,
};

/**
 * Query that fetches the currently authenticated user.
 */
export const useCurrentUserQuery = () => {
  const token = useAuthStore((state) => state.accessToken);

  return useQuery<User>({
    queryKey: AUTH_QUERY_KEYS.user,
    queryFn: () => authApi.getProfile(),
    enabled: !!token,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
};

/**
 * Authentication mutations.
 */
export const useAuthMutations = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const setAuth = useAuthStore((state) => state.setAuth);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const setUser = useAuthStore((state) => state.setUser);

  // Login
  const loginMutation = useMutation<AuthResponse, Error, LoginCredentials>({
    mutationFn: authApi.login,

    onSuccess: (data) => {
      setAuth(data.user, data.tokens.access, data.tokens.refresh);

      queryClient.setQueryData(AUTH_QUERY_KEYS.user, data.user);

      toast.success('Welcome back!', {
        description: `Signed in as ${data.user.email}`,
      });

      navigate('/dashboard');
    },

    onError: (error: any) => {
      const message =
        error?.response?.data?.detail ??
        error?.response?.data?.message ??
        'Authentication failed.';

      toast.error('Login Failed', {
        description: message,
      });
    },
  });

  // Register
  const registerMutation = useMutation<
    AuthResponse,
    Error,
    RegisterPayload
  >({
    mutationFn: authApi.register,

    onSuccess: (data) => {
      setAuth(data.user, data.tokens.access, data.tokens.refresh);

      queryClient.setQueryData(AUTH_QUERY_KEYS.user, data.user);

      toast.success('Account Created', {
        description:
          'Your DataGuard AI steward profile has been provisioned.',
      });

      navigate('/dashboard');
    },

    onError: (error: any) => {
      const message =
        error?.response?.data?.detail ??
        error?.response?.data?.message ??
        'Registration failed.';

      toast.error('Registration Error', {
        description: message,
      });
    },
  });

  // Refresh Token
  const refreshTokenMutation = useMutation<
    { access: string },
    Error,
    string
  >({
    mutationFn: authApi.refreshToken,

    onSuccess: ({ access }) => {
      const { user, refreshToken } = useAuthStore.getState();

      if (user && refreshToken) {
        setAuth(user, access, refreshToken);
      }
    },

    onError: () => {
      clearAuth();

      queryClient.clear();

      toast.error('Session Expired', {
        description: 'Please sign in again.',
      });

      navigate('/login');
    },
  });

  // Fetch Profile
  const fetchProfileMutation = useMutation<User, Error>({
    mutationFn: authApi.getProfile,

    onSuccess: (user) => {
      setUser(user);

      queryClient.setQueryData(AUTH_QUERY_KEYS.user, user);
    },

    onError: () => {
      clearAuth();
    },
  });

  // Logout
  const logout = () => {
    clearAuth();

    queryClient.removeQueries({
      queryKey: AUTH_QUERY_KEYS.user,
    });

    toast.info('Signed Out', {
      description:
        'You have been safely logged out of DataGuard AI.',
    });

    navigate('/login');
  };

  return {
    login: loginMutation.mutateAsync,
    isLoggingIn: loginMutation.isPending,
    loginError: loginMutation.error,

    register: registerMutation.mutateAsync,
    isRegistering: registerMutation.isPending,
    registerError: registerMutation.error,

    refreshToken: refreshTokenMutation.mutateAsync,
    isRefreshing: refreshTokenMutation.isPending,

    fetchProfile: fetchProfileMutation.mutateAsync,
    isFetchingProfile: fetchProfileMutation.isPending,

    logout,
  };
};

export default useAuthMutations;