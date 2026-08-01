import apiClient from './client';

// ============================================================================
// TypeScript Interfaces for Agent & DataHub Payloads
// ============================================================================

export interface UpstreamNode {
  urn: string;
  name: string;
  platform: string;
}

export interface DownstreamNode {
  urn: string;
  name: string;
  platform: string;
}

export interface DataHubContextSnapshot {
  urn: string;
  name: string;
  platform: string;
  is_live_datahub: boolean;
  schema_fields: Array<{
    field_path: string;
    type: string;
    nullable: boolean;
  }>;
  upstream: UpstreamNode[];
  downstream: DownstreamNode[];
}

export type IncidentStatus =
  | 'DETECTED'
  | 'ANALYZING'
  | 'AWAITING_APPROVAL'
  | 'RESOLVED'
  | 'REJECTED';

export interface IncidentReport {
  id: string;
  target_urn: string;
  dataset_name: string;
  description: string;
  status: IncidentStatus;
  lineage_snapshot?: DataHubContextSnapshot;
  generated_sql?: string;
  created_at: string;
  updated_at: string;
}

export interface AgentExecutionLog {
  id: string;
  incident_id: string;
  node_name: 'read_context' | 'generate_fix' | 'write_back';
  log_message: string;
  timestamp: string;
}

export interface TriggerAgentRequest {
  target_urn: string;
  incident_description: string;
}

export interface TriggerAgentResponse {
  incident_id: string;
  status: IncidentStatus;
  message: string;
}

export interface ApprovalRequest {
  incident_id: string;
  is_approved: boolean;
  feedback?: string;
}

export interface ApprovalResponse {
  incident_id: string;
  status: IncidentStatus;
  datahub_status: string;
  message: string;
}

// ============================================================================
// Individual Named Export Functions
// ============================================================================

/**
 * Triggers the LangGraph agent to inspect DataHub lineage and synthesize zero-hallucination SQL.
 */
export const triggerAgentExecution = async (
  payload: TriggerAgentRequest
): Promise<TriggerAgentResponse> => {
  const response = await apiClient.post<TriggerAgentResponse>('/api/agent/incidents/trigger/', payload);
  return response.data;
};

export const triggerAgentWorkflow = triggerAgentExecution; // Alias for backward compatibility

/**
 * Human-in-the-Loop (HITL) approval of generated SQL remediation scripts.
 * On approval, the backend executes the write-back action to attach 'incident_resolved' tags to DataHub.
 */
export const approveIncidentFix = async (payload: ApprovalRequest): Promise<ApprovalResponse> => {
  const response = await apiClient.post<ApprovalResponse>(
    `/api/agent/incidents/${payload.incident_id}/approve/`,
    {
      is_approved: true,
      feedback: payload.feedback || '',
    }
  );
  return response.data;
};

/**
 * Human-in-the-Loop (HITL) rejection of generated SQL remediation scripts.
 */
export const rejectIncidentFix = async (
  payload: Omit<ApprovalRequest, 'is_approved'> | ApprovalRequest
): Promise<ApprovalResponse> => {
  const response = await apiClient.post<ApprovalResponse>(
    `/api/agent/incidents/${payload.incident_id}/approve/`,
    {
      is_approved: false,
      feedback: payload.feedback || '',
    }
  );
  return response.data;
};

export const submitStewardApproval = approveIncidentFix; // Alias for backward compatibility

// ============================================================================
// Agent API Service Object
// ============================================================================

export const agentApi = {
  /**
   * Retrieves all logged data incidents.
   */
  getIncidents: async (statusFilter?: IncidentStatus): Promise<IncidentReport[]> => {
    const params = statusFilter ? { status: statusFilter } : {};
    const response = await apiClient.get<IncidentReport[]>('/api/agent/incidents/', { params });
    return response.data;
  },

  /**
   * Retrieves details and DataHub context snapshot for a specific incident.
   */
  getIncidentById: async (incidentId: string): Promise<IncidentReport> => {
    const response = await apiClient.get<IncidentReport>(`/api/agent/incidents/${incidentId}/`);
    return response.data;
  },

  /**
   * Triggers the LangGraph agent to inspect DataHub lineage and synthesize zero-hallucination SQL.
   */
  triggerAgentExecution,
  triggerAgentWorkflow,

  /**
   * Fetches historical execution traces for an agent run.
   */
  getExecutionLogs: async (incidentId: string): Promise<AgentExecutionLog[]> => {
    const response = await apiClient.get<AgentExecutionLog[]>(`/api/agent/incidents/${incidentId}/logs/`);
    return response.data;
  },

  /**
   * Human-in-the-Loop (HITL) approval or rejection of generated SQL remediation scripts.
   */
  approveIncidentFix,
  rejectIncidentFix,
  submitStewardApproval,

  /**
   * Returns an EventSource URL for real-time Server-Sent Events (SSE) streaming of agent logs.
   */
  getSSELogStreamUrl: (incidentId: string): string => {
    const baseURL = apiClient.defaults.baseURL || 'http://127.0.0.1:8000';
    const token = localStorage.getItem('access_token');
    return `${baseURL}/api/agent/incidents/${incidentId}/stream-logs/?token=${token}`;
  },
};

export default agentApi;