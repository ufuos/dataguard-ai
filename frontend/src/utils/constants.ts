/**
 * Application-wide constants
 * Centralized configuration for API endpoints, routes, and app settings
 */

// API Configuration
export const API_BASE_URL = import.meta.env.VITE_API_URL || '/api/v1';
export const API_TIMEOUT = 30000; // 30 seconds

// Authentication
export const AUTH_TOKEN_KEY = 'wealthwise_auth_token';
export const REFRESH_TOKEN_KEY = 'wealthwise_refresh_token';
export const USER_KEY = 'wealthwise_user';

// Route paths
export const ROUTES = {
  HOME: '/',
  WELCOME: '/welcome',
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/dashboard',
  AGENTS: '/agents',
  RUN_AGENT: '/agents/run',
  PROFILE: '/profile',
  SETTINGS: '/settings',
} as const;

// AI Agent Types
export const AGENT_TYPES = {
  BUDGET_ANALYZER: 'budget_analyzer',
  INVESTMENT_ADVISOR: 'investment_advisor',
  SAVINGS_PLANNER: 'savings_planner',
  DEBT_MANAGER: 'debt_manager',
  TAX_OPTIMIZER: 'tax_optimizer',
  RETIREMENT_PLANNER: 'retirement_planner',
} as const;

// Agent status
export const AGENT_STATUS = {
  IDLE: 'idle',
  RUNNING: 'running',
  COMPLETED: 'completed',
  ERROR: 'error',
} as const;

// Currency formatting
export const DEFAULT_CURRENCY = 'USD';
export const CURRENCY_LOCALE = 'en-US';

// Pagination
export const DEFAULT_PAGE_SIZE = 10;
export const MAX_PAGE_SIZE = 100;

// App metadata
export const APP_NAME = 'WealthWise';
export const APP_DESCRIPTION = 'Your Personal AI Finance Advisor';
export const APP_VERSION = '1.0.0';
