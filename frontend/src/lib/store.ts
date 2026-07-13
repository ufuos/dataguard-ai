import { create } from "zustand";
import { persist } from "zustand/middleware";
import { memoryApi } from "../api/memoryApi";
import { chatApi } from "../api/chatApi";

export type MemoryType = "episodic" | "semantic" | "procedural";

export interface Memory {
  id: string;
  type: MemoryType;
  title: string;
  content: string;
  importance: number; // 0-100
  decay: number; // 0-100 (100 = fresh)
  createdAt: string;
  tags: string[];
  pinned?: boolean;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
  memories?: string[]; // memory ids referenced
}

export interface Conversation {
  id: string;
  title: string;
  updatedAt: string;
  messages: ChatMessage[];
  pinned?: boolean;
}

interface State {
  memories: Memory[];
  conversations: Conversation[];
  activeConversationId: string | null;
  addMemory: (m: Omit<Memory, "id" | "createdAt">) => void;
  updateMemory: (id: string, patch: Partial<Memory>) => void;
  deleteMemory: (id: string) => void;
  togglePinMemory: (id: string) => void;
  newConversation: () => string;
  setActive: (id: string) => void;
  appendMessage: (cid: string, m: Omit<ChatMessage, "id" | "createdAt">) => void;
  renameConversation: (id: string, title: string) => void;
  deleteConversation: (id: string) => void;
}

const seedMemories: Memory[] = [
  { id: "m1", type: "semantic", title: "User prefers concise answers", content: "Always answer in under 4 sentences unless asked otherwise.", importance: 92, decay: 98, createdAt: new Date(Date.now() - 86400000 * 2).toISOString(), tags: ["preference", "tone"], pinned: true },
  { id: "m2", type: "episodic", title: "Q3 product launch decision", content: "Decided to ship the OmniMemory beta on Oct 14 with closed cohort of 200 users.", importance: 87, decay: 90, createdAt: new Date(Date.now() - 86400000 * 5).toISOString(), tags: ["project", "launch"] },
  { id: "m3", type: "procedural", title: "Standup template", content: "1) yesterday 2) today 3) blockers 4) metric of the day.", importance: 70, decay: 82, createdAt: new Date(Date.now() - 86400000 * 9).toISOString(), tags: ["workflow"] },
  { id: "m4", type: "semantic", title: "Stack: TS, Postgres, pgvector", content: "Primary stack across services is TypeScript, Postgres with pgvector for embeddings, and TanStack Query on the frontend.", importance: 80, decay: 76, createdAt: new Date(Date.now() - 86400000 * 14).toISOString(), tags: ["stack"] },
  { id: "m5", type: "episodic", title: "Coffee chat with Maya", content: "Discussed onboarding flow rewrite; she will draft a Figma by Friday.", importance: 55, decay: 60, createdAt: new Date(Date.now() - 86400000 * 21).toISOString(), tags: ["people", "design"] },
  { id: "m6", type: "procedural", title: "Weekly review ritual", content: "Friday 4pm: review goals, archive done items, plan next week.", importance: 68, decay: 88, createdAt: new Date(Date.now() - 86400000 * 30).toISOString(), tags: ["habit"] },
];

const seedConversations: Conversation[] = [
  {
    id: "c1",
    title: "Planning the OmniMemory launch",
    updatedAt: new Date(Date.now() - 3600000).toISOString(),
    pinned: true,
    messages: [
      { id: "x1", role: "user", content: "What did we decide for the beta cohort size?", createdAt: new Date(Date.now() - 3700000).toISOString() },
      { id: "x2", role: "assistant", content: "You decided on **200 closed-cohort users** launching **Oct 14**. Want me to draft the invite email?", createdAt: new Date(Date.now() - 3690000).toISOString(), memories: ["m2"] },
    ],
  },
  { id: "c2", title: "Design system review", updatedAt: new Date(Date.now() - 86400000).toISOString(), messages: [] },
  { id: "c3", title: "Q4 OKR brainstorm", updatedAt: new Date(Date.now() - 86400000 * 3).toISOString(), messages: [] },
];

const uid = () => Math.random().toString(36).slice(2, 10);

export const useStore = create<State>()(
  persist(
    (set) => ({
      memories: seedMemories,
      conversations: seedConversations,
      activeConversationId: "c1",
      addMemory: (m) =>
        set((s) => ({ memories: [{ ...m, id: uid(), createdAt: new Date().toISOString() }, ...s.memories] })),
      updateMemory: (id, patch) =>
        set((s) => ({ memories: s.memories.map((m) => (m.id === id ? { ...m, ...patch } : m)) })),
      deleteMemory: (id) => set((s) => ({ memories: s.memories.filter((m) => m.id !== id) })),
      togglePinMemory: (id) =>
        set((s) => ({ memories: s.memories.map((m) => (m.id === id ? { ...m, pinned: !m.pinned } : m)) })),
      newConversation: () => {
        const id = uid();
        set((s) => ({
          conversations: [{ id, title: "New conversation", updatedAt: new Date().toISOString(), messages: [] }, ...s.conversations],
          activeConversationId: id,
        }));
        return id;
      },
      setActive: (id) => set({ activeConversationId: id }),
      appendMessage: (cid, m) =>
        set((s) => ({
          conversations: s.conversations.map((c) =>
            c.id === cid
              ? {
                  ...c,
                  updatedAt: new Date().toISOString(),
                  messages: [...c.messages, { ...m, id: uid(), createdAt: new Date().toISOString() }],
                }
              : c,
          ),
        })),
      renameConversation: (id, title) =>
        set((s) => ({ conversations: s.conversations.map((c) => (c.id === id ? { ...c, title } : c)) })),
      deleteConversation: (id) =>
        set((s) => ({
          conversations: s.conversations.filter((c) => c.id !== id),
          activeConversationId: s.activeConversationId === id ? s.conversations[0]?.id ?? null : s.activeConversationId,
        })),
    }),
    { name: "omnimemory-store" },
  ),
);