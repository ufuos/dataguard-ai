import { useCallback, useEffect } from 'react';
import { useAuthStore, User } from '../state/authStore';

// ✅ Correct import
import useAuthMutations, {
  useCurrentUserQuery,
} from '../queries/useAuthMutations';

export interface UseAuthReturn {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitialLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    data: Parameters<
      ReturnType<typeof useAuthMutations>['registerMutation']['mutateAsync']
    >[0]
  ) => Promise<void>;
  logout: () => Promise<void>;
  hasRole: (role: string | string[]) => boolean;
  refetchUser: () => void;
}

export const useAuth = (): UseAuthReturn => {
  const {
    user,
    accessToken,
    refreshToken,
    isAuthenticated,
    isInitialized,
    setAuth,
    setUser,
    logout: clearAuthState,
    setInitialized,
  } = useAuthStore();

  // ✅ Get all mutations from the default hook safely
  const authMutations = useAuthMutations();
  const loginMutation = authMutations?.loginMutation;
  const registerMutation = authMutations?.registerMutation;
  const logoutMutation = authMutations?.logoutMutation;

  // Query current user profile if we have an access token but user state isn't populated
  const userQuery = useCurrentUserQuery(!!accessToken && !user);
  const currentUserData = userQuery?.data;
  const isUserFetching = userQuery?.isPending ?? userQuery?.isLoading ?? false;
  const refetchUser = userQuery?.refetch ?? (() => {});
  const isError = userQuery?.isError ?? false;

  // Sync current user query result into global Zustand store
  useEffect(() => {
    if (currentUserData) {
      setUser(currentUserData);
      setInitialized?.(true);
    } else if (isError) {
      clearAuthState();
      setInitialized?.(true);
    } else if (!accessToken) {
      setInitialized?.(true);
    }
  }, [
    currentUserData,
    isError,
    accessToken,
    setUser,
    clearAuthState,
    setInitialized,
  ]);

  /**
   * Logs user in with credentials, stores JWT tokens, and initializes session state.
   */
  const login = useCallback(
    async (email: string, password: string) => {
      if (!loginMutation?.mutateAsync) {
        throw new Error('loginMutation is not defined');
      }

      const response = await loginMutation.mutateAsync({
        email,
        password,
      });

      setAuth({
        user: response.user,
        accessToken: response.access,
        refreshToken: response.refresh,
      });
    },
    [loginMutation, setAuth]
  );

  /**
   * Registers a new account and sets session state.
   */
  const register = useCallback(
    async (
      data: Parameters<NonNullable<typeof registerMutation>['mutateAsync']>[0]
    ) => {
      if (!registerMutation?.mutateAsync) {
        throw new Error('registerMutation is not defined');
      }

      const response = await registerMutation.mutateAsync(data);

      setAuth({
        user: response.user,
        accessToken: response.access,
        refreshToken: response.refresh,
      });
    },
    [registerMutation, setAuth]
  );

  /**
   * Invalidates session on backend and purges local auth store.
   */
  const logout = useCallback(async () => {
    try {
      if (refreshToken && logoutMutation?.mutateAsync) {
        await logoutMutation.mutateAsync({
          refresh: refreshToken,
        });
      }
    } catch (err) {
      console.warn(
        'Logout API error, clearing local session state regardless:',
        err
      );
    } finally {
      clearAuthState();
    }
  }, [refreshToken, logoutMutation, clearAuthState]);

  /**
   * Utility to check if current user matches given role(s).
   */
  const hasRole = useCallback(
    (role: string | string[]): boolean => {
      if (!user) return false;

      const targetRoles = Array.isArray(role) ? role : [role];

      return targetRoles.includes(user.role);
    },
    [user]
  );

  // Safe checks supporting React Query v4 (isLoading) and v5 (isPending) with optional chaining
  const isLoginLoading = Boolean(loginMutation?.isPending ?? loginMutation?.isLoading ?? false);
  const isRegisterLoading = Boolean(registerMutation?.isPending ?? registerMutation?.isLoading ?? false);
  const isLogoutLoading = Boolean(logoutMutation?.isPending ?? logoutMutation?.isLoading ?? false);

  return {
    user,
    accessToken,
    refreshToken,
    isAuthenticated,
    isLoading:
      isLoginLoading ||
      isRegisterLoading ||
      isLogoutLoading ||
      Boolean(isUserFetching),
    isInitialLoading: !isInitialized,
    login,
    register,
    logout,
    hasRole,
    refetchUser,
  };
};