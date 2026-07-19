import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api, ChatSession, ChatMessage } from '../lib/api';

interface AgentState {
  sessions: ChatSession[];
  currentSession: ChatSession | null;
  messages: ChatMessage[];
  loading: boolean;
}

const initialState: AgentState = {
  sessions: [],
  currentSession: null,
  messages: [],
  loading: false,
};

export const fetchSessions = createAsyncThunk('agents/fetchSessions', async () => {
  return await api.chats.list();
});

export const createSession = createAsyncThunk('agents/createSession', async (payload?: { title?: string }) => {
  return await api.chats.create(payload);
});

export const sendChatMessage = createAsyncThunk(
  'agents/sendChatMessage',
  async ({ sessionId, content }: { sessionId: string; content: string }) => {
    return await api.chats.sendMessage(sessionId, content);
  }
);

const agentSlice = createSlice({
  name: 'agent',
  initialState,
  reducers: {
    setCurrentSession: (state, action) => {
      state.currentSession = action.payload;
      state.messages = [];
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSessions.fulfilled, (state, action) => {
        state.sessions = action.payload;
      })
      .addCase(createSession.fulfilled, (state, action) => {
        state.sessions.unshift(action.payload);
        state.currentSession = action.payload;
      })
      .addCase(sendChatMessage.fulfilled, (state, action) => {
        state.messages.push(action.payload);
      });
  }
});

export const { setCurrentSession } = agentSlice.actions;
export default agentSlice.reducer;