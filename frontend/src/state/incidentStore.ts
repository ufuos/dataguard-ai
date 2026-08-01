import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

// Incident Status Types matching Django Backend
export type IncidentStatus =
  | 'OPEN'
  | 'ANALYZING'
  | 'AWAITING_APPROVAL'
  | 'APPROVED'
  | 'REJECTED'
  | 'RESOLVED';

export type IncidentSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface DataHubContext {
  urn: string;
  name: string;
  platform: string;
  upstream: string[];
  downstream: string[];
  is_live_datahub: boolean;
}

export interface AgentExecutionLogItem {
  id?: string;
  node: string;
  message: string;
  timestamp?: string;
}

export interface Incident {
  id: string;
  target_urn: string;
  title: string;
  description: string;
  status: IncidentStatus;
  severity: IncidentSeverity;
  lineage_snapshot?: DataHubContext | null;
  generated_sql?: string | null;
  created_at: string;
  updated_at: string;
  logs?: AgentExecutionLogItem[];
}

interface IncidentState {
  // State
  incidents: Incident[];
  selectedIncident: Incident | null;
  activeExecutionLogs: AgentExecutionLogItem[];
  filterStatus: IncidentStatus | 'ALL';
  searchQuery: string;
  isLoading: boolean;
  error: string | null;
  isApprovalModalOpen: boolean;
  isRejectionModalOpen: boolean;
  isSqlPreviewModalOpen: boolean;

  // Actions
  setIncidents: (incidents: Incident[]) => void;
  setSelectedIncident: (incident: Incident | null) => void;
  selectIncidentById: (id: string) => void;
  addIncident: (incident: Incident) => void;
  updateIncidentStatus: (id: string, status: IncidentStatus, generatedSql?: string) => void;
  
  // Real-time Log Streaming Actions
  setExecutionLogs: (logs: AgentExecutionLogItem[]) => void;
  addExecutionLog: (log: AgentExecutionLogItem) => void;
  clearExecutionLogs: () => void;

  // UI Filters & Modals
  setFilterStatus: (status: IncidentStatus | 'ALL') => void;
  setSearchQuery: (query: string) => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  
  // Modal State Controls
  setApprovalModalOpen: (isOpen: boolean) => void;
  setRejectionModalOpen: (isOpen: boolean) => void;
  setSqlPreviewModalOpen: (isOpen: boolean) => void;
  resetState: () => void;
}

export const useIncidentStore = create<IncidentState>()(
  devtools(
    (set, get) => ({
      // Initial State
      incidents: [],
      selectedIncident: null,
      activeExecutionLogs: [],
      filterStatus: 'ALL',
      searchQuery: '',
      isLoading: false,
      error: null,
      isApprovalModalOpen: false,
      isRejectionModalOpen: false,
      isSqlPreviewModalOpen: false,

      // Actions
      setIncidents: (incidents) => set({ incidents, error: null }),

      setSelectedIncident: (incident) =>
        set({
          selectedIncident: incident,
          activeExecutionLogs: incident?.logs || [],
        }),

      selectIncidentById: (id) => {
        const incident = get().incidents.find((i) => i.id === id) || null;
        set({
          selectedIncident: incident,
          activeExecutionLogs: incident?.logs || [],
        });
      },

      addIncident: (incident) =>
        set((state) => ({
          incidents: [incident, ...state.incidents],
        })),

      updateIncidentStatus: (id, status, generatedSql) =>
        set((state) => {
          const updatedIncidents = state.incidents.map((inc) => {
            if (inc.id === id) {
              return {
                ...inc,
                status,
                ...(generatedSql ? { generated_sql: generatedSql } : {}),
                updated_at: new Date().toISOString(),
              };
            }
            return inc;
          });

          const updatedSelected =
            state.selectedIncident?.id === id
              ? {
                  ...state.selectedIncident,
                  status,
                  ...(generatedSql ? { generated_sql: generatedSql } : {}),
                  updated_at: new Date().toISOString(),
                }
              : state.selectedIncident;

          return {
            incidents: updatedIncidents,
            selectedIncident: updatedSelected,
          };
        }),

      // Real-time Execution Log Handlers
      setExecutionLogs: (logs) => set({ activeExecutionLogs: logs }),

      addExecutionLog: (log) =>
        set((state) => ({
          activeExecutionLogs: [...state.activeExecutionLogs, log],
          selectedIncident: state.selectedIncident
            ? {
                ...state.selectedIncident,
                logs: [...(state.selectedIncident.logs || []), log],
              }
            : null,
        })),

      clearExecutionLogs: () => set({ activeExecutionLogs: [] }),

      // UI Filters & Search
      setFilterStatus: (status) => set({ filterStatus: status }),
      setSearchQuery: (query) => set({ searchQuery: query }),
      setLoading: (isLoading) => set({ isLoading }),
      setError: (error) => set({ error }),

      // Modal Controls
      setApprovalModalOpen: (isOpen) => set({ isApprovalModalOpen: isOpen }),
      setRejectionModalOpen: (isOpen) => set({ isRejectionModalOpen: isOpen }),
      setSqlPreviewModalOpen: (isOpen) => set({ isSqlPreviewModalOpen: isOpen }),

      // Reset State
      resetState: () =>
        set({
          incidents: [],
          selectedIncident: null,
          activeExecutionLogs: [],
          filterStatus: 'ALL',
          searchQuery: '',
          isLoading: false,
          error: null,
          isApprovalModalOpen: false,
          isRejectionModalOpen: false,
          isSqlPreviewModalOpen: false,
        }),
    }),
    { name: 'IncidentStore' }
  )
);