import api from './client';

// Core DataHub Metadata & Lineage Types
export interface DataHubColumnSchema {
  fieldPath: string;
  type: string;
  nullable: boolean;
  description?: string;
  isPrimaryKey?: boolean;
}

export interface LineageNode {
  urn: string;
  name: string;
  platform: string; // e.g., 'postgres', 'snowflake', 'dbt', 'airflow'
  type: 'DATASET' | 'PIPELINE' | 'CHART' | 'DASHBOARD';
}

export interface DataHubDatasetContext {
  urn: string;
  name: string;
  platform: string;
  description?: string;
  schema: DataHubColumnSchema[];
  upstream: LineageNode[];
  downstream: LineageNode[];
  tags: string[];
  owners: string[];
  is_live_datahub: boolean;
  lastUpdated?: string;
}

export interface DataHubTagWritePayload {
  urn: string;
  tag_name: string;
}

export interface DataHubTagWriteResponse {
  success: boolean;
  urn: string;
  applied_tag: string;
  message: string;
  timestamp: string;
}

export interface DataHubSchemaComparison {
  target_urn: string;
  has_drift: boolean;
  missing_fields: string[];
  type_mismatches: Array<{
    fieldPath: string;
    expectedType: string;
    actualType: string;
  }>;
}

/**
 * API Service for interacting with DataHub Open-Source Context Platform endpoints
 */
export const datahubApi = {
  /**
   * Fetches detailed dataset context from DataHub including schema definitions and tags.
   */
  getDatasetContext: async (urn: string): Promise<DataHubDatasetContext> => {
    const response = await api.get<DataHubDatasetContext>(`/api/agent/datahub/context/`, {
      params: { urn },
    });
    return response.data;
  },

  /**
   * Extracts upstream and downstream lineage graph nodes for a specific dataset URN.
   */
  getDatasetLineage: async (urn: string): Promise<{ upstream: LineageNode[]; downstream: LineageNode[] }> => {
    const response = await api.get<{ upstream: LineageNode[]; downstream: LineageNode[] }>(
      `/api/agent/datahub/lineage/`,
      { params: { urn } }
    );
    return response.data;
  },

  /**
   * Compares active catalog schema against pipeline execution output to detect schema drift.
   */
  checkSchemaDrift: async (urn: string): Promise<DataHubSchemaComparison> => {
    const response = await api.get<DataHubSchemaComparison>(`/api/agent/datahub/check-drift/`, {
      params: { urn },
    });
    return response.data;
  },

  /**
   * Writes resolution status or incident tags (e.g., 'incident_resolved') back into DataHub metadata catalog.
   */
  writeIncidentTag: async (payload: DataHubTagWritePayload): Promise<DataHubTagWriteResponse> => {
    const response = await api.post<DataHubTagWriteResponse>(`/api/agent/datahub/tag/`, payload);
    return response.data;
  },

  /**
   * Search DataHub catalog datasets by name or key query for incident setup.
   */
  searchDatasets: async (query: string): Promise<Array<{ urn: string; name: string; platform: string }>> => {
    const response = await api.get<Array<{ urn: string; name: string; platform: string }>>(
      `/api/agent/datahub/search/`,
      { params: { q: query } }
    );
    return response.data;
  },
};

export default datahubApi;