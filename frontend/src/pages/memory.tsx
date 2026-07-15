import { useMemo, useState, useEffect } from "react";
import { motion } from "framer-motion";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Pin, PinOff, Trash2, Edit3, Plus, Search, Brain, Clock4 } from "lucide-react";
import { cn } from "@/lib/utils.ts";
import { toast } from "sonner";
import { memoryApi, Memory, MemoryType } from "@/api/memoryApi"; // imported our new api layer

const typeColors: Record<MemoryType, string> = {
  episodic: "from-violet-500 to-fuchsia-500",
  semantic: "from-sky-400 to-cyan-400",
  procedural: "from-emerald-400 to-teal-400",
};

export default function MemoryPage() {
  const [memories, setMemories] = useState<Memory[]>([]);
  const [tab, setTab] = useState<"all" | MemoryType>("all");
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Memory | null>(null);
  const [creating, setCreating] = useState(false);
  const [loading, setLoading] = useState(true);

  // Fetch memories on mount
  const fetchMemories = async () => {
    try {
      setLoading(true);
      const data = await memoryApi.getAll();
      setMemories(data);
    } catch (err) {
      toast.error("Failed to load memories from backend");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = "Memory Timeline — OmniMemory";
    fetchMemories();
  }, []);

  const handleCreate = async (payload: any) => {
    try {
      const newMemory = await memoryApi.create(payload);
      setMemories((prev) => [newMemory, ...prev]);
      setCreating(false);
      toast.success("Memory saved");
    } catch (err) {
      toast.error("Failed to save memory");
    }
  };

  const handleUpdate = async (id: string, payload: any) => {
    try {
      const updated = await memoryApi.update(id, payload);
      setMemories((prev) => prev.map((m) => (m.id === id ? updated : m)));
      setEditing(null);
      toast.success("Memory updated");
    } catch (err) {
      toast.error("Failed to update memory");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await memoryApi.delete(id);
      setMemories((prev) => prev.filter((m) => m.id !== id));
      toast.success("Memory deleted");
    } catch (err) {
      toast.error("Failed to delete memory");
    }
  };

  const handleTogglePin = async (id: string) => {
    try {
      const updated = await memoryApi.togglePin(id);
      setMemories((prev) => prev.map((m) => (m.id === id ? updated : m)));
    } catch (err) {
      toast.error("Failed to toggle pin state");
    }
  };

  const filtered = useMemo(
    () => memories
      .filter((m) => (tab === "all" ? true : m.type === tab))
      .filter((m) => m.title.toLowerCase().includes(q.toLowerCase()) || m.content.toLowerCase().includes(q.toLowerCase()))
      .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)),
    [memories, tab, q],
  );

  return (
    <AppShell title="Memory Timeline">
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Tabs value={tab} onValueChange={(v) => setTab(v as any)}>
          <TabsList className="rounded-full glass p-1">
            <TabsTrigger value="all" className="rounded-full">All</TabsTrigger>
            <TabsTrigger value="episodic" className="rounded-full">Episodic</TabsTrigger>
            <TabsTrigger value="semantic" className="rounded-full">Semantic</TabsTrigger>
            <TabsTrigger value="procedural" className="rounded-full">Procedural</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="relative ml-auto w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search memories" className="h-9 rounded-full pl-9" />
        </div>
        <Dialog open={creating} onOpenChange={setCreating}>
          <DialogTrigger asChild>
            <Button variant="hero" className="rounded-full"><Plus className="h-4 w-4" /> New memory</Button>
          </DialogTrigger>
          <DialogContent className="rounded-2xl glass-strong sm:max-w-lg">
            <MemoryForm
              onSubmit={handleCreate}
              onCancel={() => setCreating(false)}
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative">
        <div className="absolute left-4 top-0 bottom-0 hidden w-px bg-gradient-to-b from-primary/40 via-border to-transparent sm:block" />
        {loading ? (
          <div className="text-center py-12 text-sm text-muted-foreground animate-pulse">Retrieving memories from neural link...</div>
        ) : (
          <ul className="space-y-4">
            {filtered.map((m, i) => (
              <motion.li key={m.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}
                className="relative sm:pl-12">
                <span className={cn("absolute left-2 top-6 hidden h-4 w-4 rounded-full bg-gradient-to-br ring-4 ring-background sm:block", typeColors[m.type])} />
                <div className="rounded-2xl glass border border-border/40 p-5 transition hover:shadow-glow">
                  <div className="flex flex-wrap items-start gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="outline" className={cn("rounded-full border-0 bg-gradient-to-r text-[10px] font-medium uppercase tracking-wider text-primary-foreground", typeColors[m.type])}>{m.type}</Badge>
                        {m.tags.map((t) => <Badge key={t} variant="outline" className="rounded-full border-border/60 text-[10px]">#{t}</Badge>)}
                        <span className="ml-auto inline-flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock4 className="h-3 w-3" />{new Date(m.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-lg font-semibold">{m.title}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">{m.content}</p>
                      <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        <Meter label="Importance" value={m.importance} tone="primary" />
                        <Meter label={m.decay > 50 ? "Fresh" : "Decaying"} value={m.decay} tone={m.decay > 50 ? "accent" : "destructive"} />
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-col gap-1">
                      <Button variant="ghost" size="icon" onClick={() => handleTogglePin(m.id)} aria-label="pin">
                        {m.pinned ? <Pin className="h-4 w-4 text-accent" /> : <PinOff className="h-4 w-4 text-muted-foreground" />}
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => setEditing(m)}><Edit3 className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(m.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                    </div>
                  </div>
                </div>
              </motion.li>
            ))}
            {filtered.length === 0 && (
              <li className="grid place-items-center rounded-2xl glass p-12 text-center">
                <Brain className="h-8 w-8 text-muted-foreground" />
                <p className="mt-3 text-sm text-muted-foreground">No memories match your filters yet.</p>
              </li>
            )}
          </ul>
        )}
      </div>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="rounded-2xl glass-strong sm:max-w-lg">
          {editing && (
            <MemoryForm
              initial={editing}
              onSubmit={(patch) => handleUpdate(editing.id, patch)}
              onCancel={() => setEditing(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}

function Meter({ label, value, tone }: { label: string; value: number; tone: "primary" | "accent" | "destructive" }) {
  const color = tone === "primary" ? "bg-primary" : tone === "accent" ? "bg-accent" : "bg-destructive";
  return (
    <div>
      <div className="mb-1 flex justify-between text-[11px] uppercase tracking-wider text-muted-foreground"><span>{label}</span><span className="text-foreground">{value}</span></div>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted"><div className={cn("h-full", color)} style={{ width: `${value}%` }} /></div>
    </div>
  );
}

function MemoryForm({ initial, onSubmit, onCancel }: { initial?: Memory; onSubmit: (m: any) => void; onCancel: () => void }) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [content, setContent] = useState(initial?.content ?? "");
  const [type, setType] = useState<MemoryType>(initial?.type ?? "semantic");
  const [importance, setImportance] = useState(initial?.importance ?? 70);
  const [tags, setTags] = useState((initial?.tags ?? []).join(", "));
  return (
    <>
      <DialogHeader><DialogTitle>{initial ? "Edit memory" : "New memory"}</DialogTitle></DialogHeader>
      <div className="space-y-3">
        <div><label className="text-xs text-muted-foreground">Title</label><Input value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 rounded-xl" /></div>
        <div><label className="text-xs text-muted-foreground">Content</label><Textarea value={content} onChange={(e) => setContent(e.target.value)} rows={4} className="mt-1 rounded-xl" /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="text-xs text-muted-foreground">Type</label>
            <div className="mt-1 flex gap-1 rounded-xl glass p-1">
              {(["episodic", "semantic", "procedural"] as MemoryType[]).map((t) => (
                <button key={t} type="button" onClick={() => setType(t)} className={cn("flex-1 rounded-lg px-2 py-1.5 text-xs capitalize transition", type === t ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent/30")}>{t}</button>
              ))}
            </div>
          </div>
          <div><label className="text-xs text-muted-foreground">Importance ({importance})</label>
            <input type="range" min={0} max={100} value={importance} onChange={(e) => setImportance(+e.target.value)} className="mt-3 w-full accent-[var(--brand)]" />
          </div>
        </div>
        <div><label className="text-xs text-muted-foreground">Tags (comma separated)</label><Input value={tags} onChange={(e) => setTags(e.target.value)} className="mt-1 rounded-xl" /></div>
      </div>
      <DialogFooter>
        <Button variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button variant="hero" onClick={() => onSubmit({ title, content, type, importance, tags: tags.split(",").map((t) => t.trim()).filter(Boolean) })}>
          {initial ? "Save changes" : "Create memory"}
        </Button>
      </DialogFooter>
    </>
  );
}