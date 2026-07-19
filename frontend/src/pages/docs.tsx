import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { AppShell } from '@/components/layout/AppShell';

export default function Docs() {
  const queryClient = useQueryClient();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const { data: documents, isLoading } = useQuery({ queryKey: ['documents'], queryFn: api.docs.list });

  const uploadMutation = useMutation({
    mutationFn: (fd: FormData) => api.docs.create(fd),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      setSelectedFile(null);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.docs.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
    }
  });

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;
    const fd = new FormData();
    fd.append('title', selectedFile.name);
    fd.append('file', selectedFile);
    uploadMutation.mutate(fd);
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Document Base</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Upload static context items to feed directly into the vector indexing node pipelines.</p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-xl">
          <form onSubmit={handleUpload} className="flex flex-col sm:flex-row items-end sm:items-center gap-4">
            <div className="flex-1 w-full">
              <label className="block text-xs font-semibold mb-1.5 text-slate-400 uppercase tracking-wide">File Payload (.txt, .pdf, .md)</label>
              <input
                type="file"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                className="w-full text-xs text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-lg p-2 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={!selectedFile || uploadMutation.isPending}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs px-5 py-2.5 rounded-lg transition-colors disabled:opacity-50 w-full sm:w-auto whitespace-nowrap"
            >
              {uploadMutation.isPending ? 'Indexing File...' : 'Upload & Compute Vectors'}
            </button>
          </form>
        </div>

        <div className="space-y-2">
          <h3 className="text-sm font-semibold">Indexed Context Profiles</h3>
          {isLoading ? (
            <div className="text-center py-6 text-xs text-slate-400 animate-pulse">Scanning RAG blocks...</div>
          ) : documents && documents.length > 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-400 uppercase tracking-wider font-semibold">
                    <th className="p-4">Resource ID</th>
                    <th className="p-4">Name Mapping</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {documents.map((doc) => (
                    <tr key={doc.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                      <td className="p-4 font-mono text-slate-400">#{doc.id}</td>
                      <td className="p-4 font-medium max-w-xs truncate">{doc.title}</td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => deleteMutation.mutate(doc.id)}
                          className="text-rose-600 hover:text-rose-700 font-semibold px-2 py-1 transition-colors"
                        >
                          Purge
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-12 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-slate-400 text-xs">
              No context files found. Feed documents to give the model custom source execution weights.
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}