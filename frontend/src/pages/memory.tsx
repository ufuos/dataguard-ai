import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { AppShell } from '@/components/layout/AppShell';

export default function MemoryPage() {
  const queryClient = useQueryClient();
  const [key, setKey] = useState('');
  const [value, setValue] = useState('');

  const { data: memories, isLoading } = useQuery({
    queryKey: ['memories'],
    queryFn: api.memory.list
  });

  const createMemoryMutation = useMutation({
    mutationFn: api.memory.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['memories'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      setKey('');
      setValue('');
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!key.trim() || !value.trim()) return;
    createMemoryMutation.mutate({ key, value });
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">OmniMemory Vault</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Directly embed structural atomic declarative key-value memory records inside agent memory arrays.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Insertion Block */}
          <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 p-5 border border-slate-200 dark:border-slate-800 rounded-xl space-y-4 shadow-sm">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Embed Knowledge Vector</h3>
            <div>
              <label className="block text-xs text-slate-400 font-medium mb-1">Index Address Key</label>
              <input
                type="text"
                value={key}
                onChange={(e) => setKey(e.target.value)}
                placeholder="e.g. system_admin_preference"
                className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 font-medium mb-1">Context Value</label>
              <textarea
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="Detailed behavioral values or explicit constraints..."
                rows={4}
                className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            <button
              type="submit"
              disabled={createMemoryMutation.isPending}
              className="w-full text-xs bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 rounded-md transition-colors disabled:opacity-50"
            >
              {createMemoryMutation.isPending ? 'Committing...' : 'Commit Layer to Core'}
            </button>
          </form>

          {/* List Display */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Active Structural Knowledge Objects</h3>
            {isLoading ? (
              <div className="text-center py-6 text-xs text-slate-400 animate-pulse">Syncing cache with cloud keys...</div>
            ) : memories && memories.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {memories.map((item) => (
                  <div key={item.id} className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-1 shadow-sm">
                    <span className="font-mono text-xs text-indigo-600 dark:text-indigo-400 font-semibold break-all bg-indigo-50 dark:bg-indigo-950/40 px-1.5 py-0.5 rounded">
                      {item.key}
                    </span>
                    <p className="text-xs text-slate-600 dark:text-slate-300 pt-2 line-clamp-3">{item.value}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-slate-400 text-xs">
                No custom declarative weights found in this instance profile. Use the injector form to start pinning facts.
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}