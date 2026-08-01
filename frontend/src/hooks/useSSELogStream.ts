import { useState, useEffect, useRef, useCallback } from 'react';
import { useAuthStore } from '../state/authStore';

export interface AgentLogEntry {
  id?: string;
  node: string;
  message: string;
  timestamp?: string;
  level?: 'info' | 'warn' | 'error' | 'success';
}

export interface UseSSELogStreamOptions {
  enabled?: boolean;
  autoConnect?: boolean;
  onLogReceived?: (log: AgentLogEntry) => void;
  onComplete?: () => void;
  onError?: (error: Event | Error) => void;
}

export interface UseSSELogStreamResult {
  logs: AgentLogEntry[];
  isConnected: boolean;
  isConnecting: boolean;
  error: string | null;
  clearLogs: () => void;
  reconnect: () => void;
  disconnect: () => void;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

export const useSSELogStream = (
  incidentId: string | undefined,
  options: UseSSELogStreamOptions = {}
): UseSSELogStreamResult => {
  const {
    enabled = true,
    autoConnect = true,
    onLogReceived,
    onComplete,
    onError,
  } = options;

  const [logs, setLogs] = useState<AgentLogEntry[]>([]);
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [isConnecting, setIsConnecting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const eventSourceRef = useRef<EventSource | null>(null);
  const token = useAuthStore((state) => state.token);

  const clearLogs = useCallback(() => {
    setLogs([]);
  }, []);

  const disconnect = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
      setIsConnected(false);
      setIsConnecting(false);
    }
  }, []);

  const connect = useCallback(() => {
    if (!incidentId || !enabled) return;

    // Clean up existing connection prior to reconnecting
    disconnect();

    setIsConnecting(true);
    setError(null);

    // Build stream endpoint URL with authentication token query parameter
    const streamUrl = new URL(
      `/api/agent/incidents/${incidentId}/logs/`,
      API_BASE_URL
    );
    if (token) {
      streamUrl.searchParams.append('token', token);
    }

    try {
      const eventSource = new EventSource(streamUrl.toString());
      eventSourceRef.current = eventSource;

      eventSource.onopen = () => {
        setIsConnected(true);
        setIsConnecting(false);
        setError(null);
      };

      // Handle default message event stream
      eventSource.onmessage = (event) => {
        try {
          const parsedData: AgentLogEntry = JSON.parse(event.data);
          
          setLogs((prevLogs) => {
            // Deduplicate incoming logs if duplicate IDs or messages exist
            const exists = prevLogs.some(
              (log) =>
                (log.id && log.id === parsedData.id) ||
                (log.node === parsedData.node && log.message === parsedData.message)
            );
            if (exists) return prevLogs;
            return [...prevLogs, parsedData];
          });

          if (onLogReceived) {
            onLogReceived(parsedData);
          }
        } catch (e) {
          // If message is raw unparsed string log text
          const rawLog: AgentLogEntry = {
            node: 'agent_execution',
            message: event.data,
            timestamp: new Date().toISOString(),
          };
          setLogs((prev) => [...prev, rawLog]);
          if (onLogReceived) onLogReceived(rawLog);
        }
      };

      // Custom event for execution completion
      eventSource.addEventListener('complete', () => {
        disconnect();
        if (onComplete) onComplete();
      });

      eventSource.onerror = (err) => {
        setIsConnected(false);
        setIsConnecting(false);
        setError('Stream connection interrupted.');
        
        if (onError) {
          onError(err);
        }
        
        disconnect();
      };
    } catch (err: any) {
      setIsConnecting(false);
      setIsConnected(false);
      setError(err.message || 'Failed to initialize SSE stream.');
    }
  }, [incidentId, enabled, token, disconnect, onLogReceived, onComplete, onError]);

  const reconnect = useCallback(() => {
    connect();
  }, [connect]);

  useEffect(() => {
    if (autoConnect && enabled && incidentId) {
      connect();
    }

    return () => {
      disconnect();
    };
  }, [incidentId, enabled, autoConnect, connect, disconnect]);

  return {
    logs,
    isConnected,
    isConnecting,
    error,
    clearLogs,
    reconnect,
    disconnect,
  };
};