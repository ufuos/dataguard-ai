const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

export type MemoryType = "episodic" | "semantic" | "procedural";

export interface Memory {
  id: string;
  title: string;
  content: string;
  type: MemoryType;
  importance: number;
  decay: number;
  tags: string[];
  pinned: boolean;
  createdAt: string;
}

export interface CreateMemoryPayload {
  title: string;
  content: string;
  type: MemoryType;
  importance: number;
  tags: string[];
}

export const memoryApi = {
  getAll: async (): Promise<Memory[]> => {
    const res = await fetch(`${API_BASE_URL}/memories/`);
    if (!res.ok) throw new Error("Failed to fetch memories");
    return res.json();
  },

  create: async (payload: CreateMemoryPayload): Promise<Memory> => {
    const res = await fetch(`${API_BASE_URL}/memories/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("Failed to create memory");
    return res.json();
  },

  update: async (id: string, payload: Partial<CreateMemoryPayload>): Promise<Memory> => {
    const res = await fetch(`${API_BASE_URL}/memories/${id}/`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("Failed to update memory");
    return res.json();
  },

  delete: async (id: string): Promise<void> => {
    const res = await fetch(`${API_BASE_URL}/memories/${id}/`, {
      method: "DELETE",
    });
    if (!res.ok) throw new Error("Failed to delete memory");
  },

  togglePin: async (id: string): Promise<Memory> => {
    const res = await fetch(`${API_BASE_URL}/memories/${id}/toggle-pin/`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
    });
    if (!res.ok) throw new Error("Failed to toggle pin");
    return res.json();
  },
};