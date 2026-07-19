import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { AppShell } from '@/components/layout/AppShell';
import { formatMemoryPayloadSize } from '@/utils/formatters';

export default function Dashboard() {
  const { data: stats, isLoading, isError } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: api.dashboard.getStats,
    refetchInterval: 15000, // Poll statistics every 15 seconds
  });

  if (isLoading) {
    return (
      <AppShell>
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-slate-200 dark:bg-slate-800 w-1/4 rounded"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => <div key={i} className="h-28 bg-slate-200 dark:bg-slate-800 rounded-xl"></div>)}
          </div>
        </div>
      </AppShell>
    );
  }

  if (isError || !stats) {
    return (
      <AppShell>
        <div className="p-6 text-center border border-dashed border-rose-200 dark:border-rose-900/50 rounded-xl bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400">
          Failed to aggregate system statistics. Check cluster configuration.
        </div>
      </AppShell>
    );
  }

  const statCards = [
    { title: 'Total Active Sessions', value: stats.total_chats, unit: 'sessions' },
    { title: 'Indexed Documents', value: stats.total_docs, unit: 'files' },
    { title: 'Cumulative Tokens', value: stats.tokens_used.toLocaleString(), unit: 'tokens' },
    { title: 'Vector Space Footprint', value: formatMemoryPayloadSize(stats.storage_used_bytes), unit: 'allocated' },
  ];

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">System Operational Status</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Real-time status metrics of your distributed contextual memory graph.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((card, idx) => (
            <div key={idx} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">{card.title}</span>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{card.value}</span>
                <span className="text-xs text-slate-500 dark:text-slate-400">{card.unit}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <h3 className="text-base font-semibold mb-2">Memory Node Infrastructure Connection</h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            All nodes are balanced. OmniMemory-AI is currently communicating across local instances with sliding structural sync hooks enabled.
          </p>
        </div>
      </div>
    </AppShell>
  );
}