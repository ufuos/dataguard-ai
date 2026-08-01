import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface UserProfile {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  role: 'STEWARD' | 'ENGINEER' | 'ADMIN';
  is_active: boolean;
  is_staff: boolean;
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

interface AuthState {
  user: UserProfile | null;
  tokens: AuthTokens | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  // Actions
  setAuth: (user: UserProfile, tokens: AuthTokens) => void;
  setUser: (user: UserProfile) => void;
  setTokens: (tokens: AuthTokens) => void;
  updateAccessToken: (accessToken: string) => void;
  logout: () => void;
  setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      tokens: null,
      isAuthenticated: false,
      isLoading: false,

      /**
       * Set user session after successful login or registration
       */
      setAuth: (user: UserProfile, tokens: AuthTokens) => {
        set({
          user,
          tokens,
          isAuthenticated: true,
          isLoading: false,
        });
      },

      /**
       * Update current user profile
       */
      setUser: (user: UserProfile) => {
        set({ user });
      },

      /**
       * Set JWT token pair
       */
      setTokens: (tokens: AuthTokens) => {
        set({
          tokens,
          isAuthenticated: !!tokens.access,
        });
      },

      /**
       * Update access token after token refresh call
       */
      updateAccessToken: (accessToken: string) => {
        const currentTokens = get().tokens;
        if (currentTokens) {
          set({
            tokens: {
              ...currentTokens,
              access: accessToken,
            },
          });
        }
      },

      /**
       * Clear authentication state and local session
       */
      logout: () => {
        set({
          user: null,
          tokens: null,
          isAuthenticated: false,
          isLoading: false,
        });
        localStorage.removeItem('dataguard_auth');
      },

      /**
       * Set global loading state for auth operations
       */
      setLoading: (isLoading: boolean) => {
        set({ isLoading });
      },
    }),
    {
      name: 'dataguard_auth',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        tokens: state.tokens,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);