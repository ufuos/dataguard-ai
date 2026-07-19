// src/state/store.ts
import { configureStore } from '@reduxjs/toolkit';
import userReducer from './userSlice';
import agentReducer from './agentSlice';

export const store = configureStore({
  reducer: {
    user: userReducer,
    agent: agentReducer,
  },
  // Adding middleware defaults while ensuring serialization checks 
  // allow flexible payloads (like FormData for document uploads)
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore specific actions that carry non-serializable data (e.g. File objects inside FormData)
        ignoredActions: ['docs/upload/pending', 'docs/upload/fulfilled'],
        ignoredPaths: ['agent.currentFile'],
      },
    }),
});

// =========================================================
// TYPESCRIPT EXPORTS FOR TYPE-SAFE HOOKS
// =========================================================

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

/**
 * Custom hooks mapped for Redux.
 * Import these throughout your components (e.g., in pages/Dashboard.tsx or pages/chat.tsx)
 * instead of raw 'useDispatch' and 'useSelector' to ensure full type-safety.
 */
import { useDispatch, useSelector, TypedUseSelectorHook } from 'react-redux';

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;