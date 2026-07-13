// frontend/src/api/memoryApi.ts
import { apiClient } from "./client";
import { Memory } from "../lib/store";

export const memoryApi = {
  getAll: () => 
    apiClient<Memory[]>("/agent/profile-memory/"),
    
  create: (memory: Omit<Memory, "id" | "createdAt">) => 
    apiClient<Memory>("/agent/profile-memory/", {
      method: "POST",
      body: JSON.stringify(memory),
    }),
    
  update: (id: string, patch: Partial<Memory>) => 
    apiClient<Memory>(`/agent/profile-memory/${id}/`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    }),
    
  forget: (id: string) => 
    apiClient<void>("/agent/profile-memory/", {
      method: "DELETE",
      body: JSON.stringify({ fact_id: id }),
    }),
};