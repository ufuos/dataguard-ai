/**
 * Global Zustand Store - omnimemory-ai
 * Combines all state slices into a single store with persistence
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { UserSlice, createUserSlice } from './userSlice';
import { AgentSlice, createAgentSlice } from './agentSlice';

// Combined store type
export type AppStore = UserSlice & AgentSlice & {
  // Global UI state
  sidebarOpen: boolean;
  theme: 'light' | 'dark';
  
  // Global actions
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setTheme: (theme: 'light' | 'dark') => void;
  resetStore: () => void;
};

// Create the combined store with persistence
export const useStore = create<AppStore>()(
  persist(
    (set, get, api) => ({
      // User slice
      ...createUserSlice(set, get, api),
      
      // Agent slice
      ...createAgentSlice(set, get, api),
      
      // Global UI state
      sidebarOpen: true,
      theme: 'dark',
      
      // Global actions
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      
      setTheme: (theme) => set({ theme }),
      
      resetStore: () =>
        set({
          user: null,
          isAuthenticated: false,
          isLoading: false,
          error: null,
          agents: [],
          selectedAgent: null,
          currentRun: null,
          runHistory: [],
          recommendations: [],
          isRunning: false,
        }),
    }),
    {
      name: 'omnimemory-ai-storage',
      storage: createJSONStorage(() => localStorage),
      // Only persist certain fields
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        theme: state.theme,
        sidebarOpen: state.sidebarOpen,
      }),
    }
  )
);

// Selector hooks for better performance
export const useUser = () => useStore((state) => state.user);
export const useIsAuthenticated = () => useStore((state) => state.isAuthenticated);
export const useAgents = () => useStore((state) => state.agents);
export const useSelectedAgent = () => useStore((state) => state.selectedAgent);
export const useCurrentRun = () => useStore((state) => state.currentRun);
export const useIsRunning = () => useStore((state) => state.isRunning);
export const useTheme = () => useStore((state) => state.theme);
export const useSidebarOpen = () => useStore((state) => state.sidebarOpen);