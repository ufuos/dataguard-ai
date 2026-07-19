import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiInstance } from "@/lib/api"; // Swapped out with your custom apiInstance

export interface Agent {
  id: string;
  name: string;
  description: string;
  status: "idle" | "active" | "failed";
  capabilities: string[];
  memoryClusterId: string;
  createdAt: string;
}

export const useGetAgents = () => {
  return useQuery<Agent[]>({
    queryKey: ["agents"],
    queryFn: async () => {
      const { data } = await apiInstance.get("/agents");
      return data;
    },
  });
};

export const useGetAgentById = (id: string | null) => {
  return useQuery<Agent>({
    queryKey: ["agents", id],
    queryFn: async () => {
      const { data } = await apiInstance.get(`/agents/${id}`);
      return data;
    },
    enabled: !!id,
  });
};

export const useCreateAgent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (newAgent: Omit<Agent, "id" | "status" | "createdAt">) => {
      const { data } = await apiInstance.post("/agents", newAgent);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agents"] });
    },
  });
};