import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { fetchDocSections, DocSection } from "./docsApi"; // Adjust import path as needed

export default function Docs() {
  const [sections, setSections] = useState<DocSection[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadSections() {
      const data = await fetchDocSections();
      setSections(data);
      setLoading(false);
    }
    loadSections();
  }, []);

  return (
    <AppShell title="Documentation">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="border-b border-zinc-200 dark:border-zinc-800 pb-5">
          <p className="text-base text-zinc-500 dark:text-zinc-400">
            Everything you need to integrate OmniMemory into your stack.
          </p>
        </div>

        {/* Grid Sections */}
        {loading ? (
          <div className="mt-8 text-center text-zinc-500 dark:text-zinc-400">
            Loading documentation guides...
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            {sections.map((s, index) => (
              <Card 
                key={s.id || index} 
                className="group relative cursor-pointer overflow-hidden rounded-2xl border border-zinc-200/80 bg-white/50 p-6 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-violet-500/50 hover:shadow-[0_0_30px_-5px_rgba(139,92,246,0.2)] dark:border-zinc-800/80 dark:bg-zinc-900/50"
              >
                <Badge 
                  variant="outline" 
                  className="mb-4 rounded-full border-zinc-200 bg-zinc-50 text-xs font-medium dark:border-zinc-800 dark:bg-zinc-900"
                >
                  Guide
                </Badge>
                <h3 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                  {s.t}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
                  {s.d}
                </p>
              </Card>
            ))}
          </div>
        )}

        {/* Installation Section */}
        <div className="mt-16">
          <h2 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Install
          </h2>
          <div className="relative mt-4">
            <pre className="overflow-x-auto rounded-2xl border border-zinc-200 bg-zinc-950 p-6 text-sm font-mono leading-6 text-zinc-100 shadow-xl dark:border-zinc-800">
{`# install the SDK
pip install omnimemory

from omnimemory import OmniMemory
memory = OmniMemory(api_key="om_live_...")

memory.remember("User prefers concise answers", type="semantic", importance=92)
results = memory.recall("how does this user like answers?")`}
            </pre>
          </div>
        </div>
      </div>
    </AppShell>
  );
}