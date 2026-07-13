/**
 * Application-wide constants
 * Centralized configuration for API endpoints, routes, and app settings
 */

// API Configuration
export const API_BASE_URL = import.meta.env.VITE_API_URL || '/api/v1';
export const API_TIMEOUT = 30000; // 30 seconds

// Authentication
export const AUTH_TOKEN_KEY = 'omnimemory_auth_token';
export const REFRESH_TOKEN_KEY = 'omnimemory_refresh_token';
export const USER_KEY = 'omnimemory_user';

// Route paths
export const ROUTES = {
  HOME: '/',
  WELCOME: '/welcome',
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/dashboard',
  MEMORIES: '/memories',
  AGENTS: '/agents',
  RUN_AGENT: '/agents/run',
  PROFILE: '/profile',
  SETTINGS: '/settings',
} as const;

// AI Agent Types (Refocused for Omnimemory)
export const AGENT_TYPES = {
  CONTEXT_EXTRACTOR: 'context_extractor',
  SEMANTIC_SEARCHER: 'semantic_searcher',
  KNOWLEDGE_GRAPH_BUILDER: 'knowledge_graph_builder',
  SUMMARY_GENERATOR: 'summary_generator',
  MEMORY_CONSOLIDATOR: 'memory_consolidator',
  TAG_SUGGESTER: 'tag_suggester',
} as const;

// Agent status
export const AGENT_STATUS = {
  IDLE: 'idle',
  RUNNING: 'running',
  COMPLETED: 'completed',
  ERROR: 'error',
} as const;

// Localization & Language Config
export const DEFAULT_LOCALE = 'en-US';
export const DEFAULT_TIMEZONE = 'UTC';

// Pagination & Fetch Limits
export const DEFAULT_PAGE_SIZE = 20; // Bumped up slightly as memory items/logs tend to be scannable lists
export const MAX_PAGE_SIZE = 100;

// App metadata
export const APP_NAME = 'OmniMemory AI';
export const APP_DESCRIPTION = 'Your Unified, Context-Aware Personal AI Knowledge & Memory Vault';
export const APP_VERSION = '1.0.0';