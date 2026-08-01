/**
 * DataGuard AI - System Constants & Application Config
 */

// ==========================================
// API & Environment Configuration
// ==========================================
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

export const API_ENDPOINTS = {
  // System & Docs
  ROOT: '/',
  SCHEMA: '/api/schema/',
  SWAGGER: '/api/docs/swagger/',
  REDOC: '/api/docs/redoc/',

  // Auth APIs
  AUTH: {
    LOGIN: '/api/auth/login/',
    REGISTER: '/api/auth/register/',
    REFRESH: '/api/auth/token/refresh/',
    PROFILE: '/api/auth/user/',
  },

  // Agent & Incident Management APIs
  AGENT: {
    INCIDENTS: '/api/agent/incidents/',
    INCIDENT_DETAIL: (id: string) => `/api/agent/incidents/${id}/`,
    TRIGGER_AGENT: '/api/agent/incidents/trigger/',
    STREAM_LOGS: (id: string) => `/api/agent/incidents/${id}/logs/`,
    APPROVE_FIX: (id: string) => `/api/agent/incidents/${id}/approve/`,
  },
} as const;

// ==========================================
// Local Storage & Session Keys
// ==========================================
export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'dataguard_access_token',
  REFRESH_TOKEN: 'dataguard_refresh_token',
  USER_DATA: 'dataguard_user_profile',
  THEME_MODE: 'dataguard_theme_mode',
} as const;

// ==========================================
// Incident Status Definitions
// ==========================================
export enum IncidentStatus {
  OPEN = 'OPEN',
  ANALYZING = 'ANALYZING',
  AWAITING_APPROVAL = 'AWAITING_APPROVAL',
  RESOLVED = 'RESOLVED',
  REJECTED = 'REJECTED',
  FAILED = 'FAILED',
}

export const INCIDENT_STATUS_CONFIG: Record<
  IncidentStatus,
  { label: string; color: string; badgeClass: string }
> = {
  [IncidentStatus.OPEN]: {
    label: 'Open',
    color: '#3b82f6', // blue-500
    badgeClass: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  },
  [IncidentStatus.ANALYZING]: {
    label: 'Analyzing Lineage',
    color: '#06b6d4', // cyan-500
    badgeClass: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20 animate-pulse',
  },
  [IncidentStatus.AWAITING_APPROVAL]: {
    label: 'Awaiting HITL Approval',
    color: '#f59e0b', // amber-500
    badgeClass: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  },
  [IncidentStatus.RESOLVED]: {
    label: 'Healed & Tagged',
    color: '#10b981', // emerald-500
    badgeClass: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  },
  [IncidentStatus.REJECTED]: {
    label: 'Rejected by Steward',
    color: '#ef4444', // red-500
    badgeClass: 'bg-red-500/10 text-red-400 border-red-500/20',
  },
  [IncidentStatus.FAILED]: {
    label: 'Agent Failed',
    color: '#6b7280', // gray-500
    badgeClass: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
  },
};

// ==========================================
// Incident Severity Levels
// ==========================================
export enum IncidentSeverity {
  CRITICAL = 'CRITICAL',
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW',
}

export const SEVERITY_CONFIG: Record<
  IncidentSeverity,
  { label: string; badgeClass: string }
> = {
  [IncidentSeverity.CRITICAL]: {
    label: 'Critical',
    badgeClass: 'bg-rose-500/15 text-rose-400 border-rose-500/30 font-semibold',
  },
  [IncidentSeverity.HIGH]: {
    label: 'High',
    badgeClass: 'bg-orange-500/15 text-orange-400 border-orange-500/30',
  },
  [IncidentSeverity.MEDIUM]: {
    label: 'Medium',
    badgeClass: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30',
  },
  [IncidentSeverity.LOW]: {
    label: 'Low',
    badgeClass: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
  },
};

// ==========================================
// LangGraph Node Metadata
// ==========================================
export const LANGGRAPH_NODES = {
  READ_CONTEXT: {
    id: 'read_context',
    title: 'Node 1: Inspect Lineage',
    description: 'Connects to DataHub GraphQL API to map upstream sources and downstream models.',
  },
  GENERATE_FIX: {
    id: 'generate_fix',
    title: 'Node 2: Synthesize Fix',
    description: 'Uses GPT-4o to analyze schema drift and draft zero-hallucination SQL views.',
  },
  WRITE_BACK: {
    id: 'write_back',
    title: 'Node 3: DataHub Tag Write-Back',
    description: 'Applies resolution metadata and incident tags back to the target dataset URN.',
  },
} as const;

// ==========================================
// UI Default Settings & Polling Intervals
// ==========================================
export const UI_CONFIG = {
  LOG_STREAM_REFRESH_MS: 2000,
  INCIDENT_QUERY_POLL_MS: 5000,
  DEFAULT_PAGE_SIZE: 10,
  DATAHUB_TAG_NAME: 'incident_resolved',
} as const;