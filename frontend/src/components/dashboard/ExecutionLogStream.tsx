import React, { useEffect, useRef, useState } from 'react';
import { 
  Terminal, 
  Circle, 
  Download, 
  Copy, 
  Check, 
  ArrowDown, 
  RefreshCw, 
  Filter,
  Layers,
  Info,
  AlertTriangle,
  XCircle
} from 'lucide-react';
import { useSSELogStream } from '../../hooks/useSSELogStream';

export interface LogEntry {
  id?: string;
  timestamp?: string;
  node: 'read_context' | 'generate_fix' | 'write_back' | 'system' | string;
  message: string;
  level?: 'info' | 'warn' | 'error' | 'success';
}

interface ExecutionLogStreamProps {
  incidentId: string;
  logs?: LogEntry[];
  isAgentRunning?: boolean;
  className?: string;
}

export const ExecutionLogStream: React.FC<ExecutionLogStreamProps> = ({
  incidentId,
  logs: initialLogs = [],
  isAgentRunning = false,
  className = '',
}) => {
  const logContainerRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [autoScroll, setAutoScroll] = useState<boolean>(true);
  const [selectedNodeFilter, setSelectedNodeFilter] = useState<string>('all');

  // Stream logs via custom SSE/Polling hook
  const { logs: streamedLogs, isConnected, error } = useSSELogStream(incidentId);

  // Combine initial logs with streamed logs
  const allLogs: LogEntry[] = streamedLogs.length > 0 ? streamedLogs : initialLogs;

  // Auto-scroll to bottom when new logs arrive
  useEffect(() => {
    if (autoScroll && logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [allLogs, autoScroll]);

  // Handle user scrolling to toggle auto-scroll state
  const handleScroll = () => {
    if (!logContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = logContainerRef.current;
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 50;
    setAutoScroll(isAtBottom);
  };

  const handleCopyLogs = () => {
    const formattedText = allLogs
      .map(
        (log) =>
          `[${log.timestamp || new Date().toISOString()}] [${log.node.toUpperCase()}] ${log.message}`
      )
      .join('\n');
    navigator.clipboard.writeText(formattedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadLogs = () => {
    const formattedText = allLogs
      .map(
        (log) =>
          `[${log.timestamp || new Date().toISOString()}] [${log.node.toUpperCase()}] ${log.message}`
      )
      .join('\n');
    const blob = new Blob([formattedText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dataguard-agent-trace-${incidentId}.log`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredLogs = allLogs.filter((log) => {
    if (selectedNodeFilter === 'all') return true;
    return log.node.toLowerCase() === selectedNodeFilter.toLowerCase();
  });

  const getNodeBadgeClass = (nodeName: string) => {
    switch (nodeName.toLowerCase()) {
      case 'read_context':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'generate_fix':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'write_back':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      default:
        return 'bg-slate-800 text-slate-400 border-slate-700';
    }
  };

  const getLevelIcon = (level?: string) => {
    switch (level) {
      case 'warn':
        return <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />;
      case 'error':
        return <XCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />;
      case 'success':
        return <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />;
      default:
        return <Info className="w-3.5 h-3.5 text-cyan-400 shrink-0" />;
    }
  };

  return (
    <div
      className={`flex flex-col bg-slate-950 border border-slate-800 rounded-xl overflow-hidden font-mono shadow-xl ${className}`}
    >
      {/* Terminal Bar Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-slate-900 border-b border-slate-800 select-none">
        <div className="flex items-center gap-3">
          {/* Mac-style Window Controls */}
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-red-500/80 inline-block" />
            <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
            <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
          </div>

          <div className="h-4 w-[1px] bg-slate-800 mx-1" />

          <div className="flex items-center gap-2 text-xs text-slate-300 font-medium">
            <Terminal className="w-4 h-4 text-cyan-400" />
            <span>LangGraph Agent Execution Trace</span>
          </div>

          {/* Connection Status Indicator */}
          <div className="flex items-center gap-1.5 ml-2 px-2 py-0.5 rounded-full bg-slate-950 border border-slate-800 text-[11px]">
            <Circle
              className={`w-2 h-2 fill-current ${
                isAgentRunning || isConnected
                  ? 'text-emerald-400 animate-pulse'
                  : 'text-slate-500'
              }`}
            />
            <span className="text-slate-400">
              {isAgentRunning || isConnected ? 'Streaming' : 'Idle'}
            </span>
          </div>
        </div>

        {/* Header Toolbar Controls */}
        <div className="flex items-center gap-2">
          {/* Node Filter Selector */}
          <div className="relative flex items-center">
            <Filter className="w-3.5 h-3.5 text-slate-400 absolute left-2 pointer-events-none" />
            <select
              value={selectedNodeFilter}
              onChange={(e) => setSelectedNodeFilter(e.target.value)}
              className="pl-7 pr-3 py-1 bg-slate-950 border border-slate-800 rounded-md text-xs text-slate-300 focus:outline-none focus:border-cyan-500/50 cursor-pointer"
            >
              <option value="all">All Nodes</option>
              <option value="read_context">read_context</option>
              <option value="generate_fix">generate_fix</option>
              <option value="write_back">write_back</option>
            </select>
          </div>

          {/* Copy Button */}
          <button
            onClick={handleCopyLogs}
            disabled={allLogs.length === 0}
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors disabled:opacity-40 cursor-pointer"
            title="Copy logs to clipboard"
          >
            {copied ? (
              <Check className="w-4 h-4 text-emerald-400" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
          </button>

          {/* Download Button */}
          <button
            onClick={handleDownloadLogs}
            disabled={allLogs.length === 0}
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors disabled:opacity-40 cursor-pointer"
            title="Download trace output"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Log Output Canvas */}
      <div
        ref={logContainerRef}
        onScroll={handleScroll}
        className="p-4 space-y-2 h-[380px] overflow-y-auto text-xs leading-relaxed text-slate-300 bg-slate-950 selection:bg-cyan-500/30 selection:text-cyan-200"
      >
        {filteredLogs.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-600 gap-2">
            <Layers className="w-8 h-8 stroke-1 opacity-50" />
            <span>
              {isAgentRunning
                ? 'Initializing agent execution nodes...'
                : 'No log events recorded for this incident context.'}
            </span>
          </div>
        ) : (
          filteredLogs.map((log, index) => (
            <div
              key={log.id || index}
              className="flex items-start gap-3 py-1 px-2 rounded hover:bg-slate-900/60 transition-colors group"
            >
              {/* Timestamp */}
              <span className="text-slate-500 shrink-0 select-none">
                {log.timestamp
                  ? new Date(log.timestamp).toLocaleTimeString([], {
                      hour12: false,
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })
                  : '00:00:00'}
              </span>

              {/* Level Indicator */}
              {getLevelIcon(log.level)}

              {/* Node Badge */}
              <span
                className={`px-1.5 py-0.5 rounded text-[10px] font-semibold border shrink-0 uppercase tracking-wider ${getNodeBadgeClass(
                  log.node
                )}`}
              >
                {log.node}
              </span>

              {/* Log Message Content */}
              <span className="text-slate-200 whitespace-pre-wrap break-words flex-1">
                {log.message}
              </span>
            </div>
          ))
        )}

        {/* Active Streaming Pulsing Indicator */}
        {isAgentRunning && (
          <div className="flex items-center gap-2 py-2 px-2 text-cyan-400 font-sans text-xs">
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            <span>Agent graph node executing...</span>
          </div>
        )}
      </div>

      {/* Footer Controls & Auto-scroll toggle */}
      <div className="flex items-center justify-between px-4 py-2 bg-slate-900/80 border-t border-slate-800/80 text-[11px] text-slate-500">
        <span>Total Log Traces: {filteredLogs.length}</span>

        {!autoScroll && (
          <button
            onClick={() => {
              setAutoScroll(true);
              if (logContainerRef.current) {
                logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
              }
            }}
            className="flex items-center gap-1 text-cyan-400 hover:text-cyan-300 transition-colors cursor-pointer"
          >
            <ArrowDown className="w-3 h-3" />
            <span>Scroll to bottom</span>
          </button>
        )}
      </div>
    </div>
  );
};