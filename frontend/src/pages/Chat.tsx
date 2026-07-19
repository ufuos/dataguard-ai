import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, apiInstance } from '@/lib/api';
import { AppShell } from '@/components/layout/AppShell';


export default function Chat() {
  const queryClient = useQueryClient();
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [inputMessage, setInputMessage] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  // Queries
  const { data: sessions } = useQuery({ queryKey: ['chat-sessions'], queryFn: api.chats.list });
  const { data: messages, isLoading: loadingMessages } = useQuery({
    queryKey: ['messages', activeSessionId],
    queryFn: () => api.chats.get(activeSessionId!).then(() => 
      // Falling back directly to structural API parameters for chat items
      apiInstance.get(`/api/chats/${activeSessionId}/messages/`).then(r => r.data)
    ),
    enabled: !!activeSessionId,
  });

  // Mutations
  const createSessionMutation = useMutation({
    mutationFn: () => api.chats.create({ title: `Session Context #${(sessions?.length || 0) + 1}` }),
    onSuccess: (newSession) => {
      queryClient.invalidateQueries({ queryKey: ['chat-sessions'] });
      setActiveSessionId(newSession.id);
    }
  });

  const sendMessageMutation = useMutation({
    mutationFn: ({ sessionId, text }: { sessionId: string; text: string }) => 
      api.chats.sendMessage(sessionId, text),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages', activeSessionId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
    }
  });

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || !activeSessionId) return;
    
    sendMessageMutation.mutate({ sessionId: activeSessionId, text: inputMessage });
    setInputMessage('');
  };

  return (
    <AppShell>
      <div className="h-[calc(100vh-140px)] flex border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl overflow-hidden">
        {/* Sidebar */}
        <div className="w-80 border-r border-slate-200 dark:border-slate-800 flex flex-col bg-slate-50/50 dark:bg-slate-900/50">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800">
            <button
              onClick={() => createSessionMutation.mutate()}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm py-2 px-4 rounded-lg shadow transition-colors"
            >
              + Initialize Session Context
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {sessions?.map((session) => (
              <button
                key={session.id}
                onClick={() => setActiveSessionId(session.id)}
                className={`w-full text-left p-3 rounded-lg text-xs font-medium truncate transition-all ${
                  activeSessionId === session.id
                    ? 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/40'
                }`}
              >
                {session.title || `Context Chain ${session.id.slice(0,6)}`}
              </button>
            ))}
          </div>
        </div>

        {/* Messaging Area */}
        <div className="flex-1 flex flex-col bg-white dark:bg-slate-950">
          {activeSessionId ? (
            <>
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {loadingMessages ? (
                  <div className="text-center text-xs text-slate-400 animate-pulse">Streaming vectors...</div>
                ) : (
                  messages?.map((msg: any) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                          msg.sender === 'user'
                            ? 'bg-indigo-600 text-white rounded-br-none'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-bl-none'
                        }`}
                      >
                        {msg.content}
                      </div>
                    </div>
                  ))
                )}
                <div ref={scrollRef} />
              </div>

              <form onSubmit={handleSend} className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex gap-2">
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  placeholder="Ask agent anything using synchronized network memory..."
                  className="flex-1 px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="submit"
                  disabled={sendMessageMutation.isPending}
                  className="bg-slate-900 hover:bg-slate-800 dark:bg-slate-50 dark:hover:bg-slate-200 text-white dark:text-slate-900 font-medium text-sm px-5 py-2 rounded-lg transition-colors disabled:opacity-50"
                >
                  Stream
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-6 text-center">
              <div className="text-4xl mb-2">💬</div>
              <h3 className="font-semibold text-slate-700 dark:text-slate-300">No Active Session Context</h3>
              <p className="text-xs max-w-sm mt-1">Initialize a persistent chat context on the left pane to query memory blocks dynamically.</p>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}