// frontend/src/api/chatApi.ts
import { apiClient } from "./client";
import { Conversation } from "../lib/store";

interface ChatResponse {
  user_msg_id: string;
  ai_msg_id: string;
  response: string;
  referenced_memories: string[];
}

export const chatApi = {
  getConversations: () => 
    apiClient<Conversation[]>("/agent/conversations/"),
    
  createConversation: (title: string) => 
    apiClient<Conversation>("/agent/conversations/", {
      method: "POST",
      body: JSON.stringify({ title }),
    }),
    
  sendMessage: (sessionId: string, messageContent: string) => 
    apiClient<ChatResponse>("/agent/chat/", {
      method: "POST",
      body: JSON.stringify({ session_id: sessionId, message: messageContent }),
    }),
    
  deleteConversation: (id: string) => 
    apiClient<void>(`/agent/conversations/${id}/`, {
      method: "DELETE",
    }),
};