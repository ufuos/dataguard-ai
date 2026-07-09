import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import {
  ArrowUp, Paperclip, Pin, Plus, Search, Sparkles, MessageSquare, Brain, X, StopCircle,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { useStore, type ChatMessage } from "@/lib/store";

const CANNED = `Got it — based on what I remember about you, here's a focused answer:

**Decisions on record**
- Launch beta on **Oct 14** with 200 closed-cohort users.
- Stack: TypeScript + Postgres (pgvector) + TanStack Query.

\`\`\`ts
import { OmniMemory } from "omnimemory";
const om = new OmniMemory({ apiKey: process.env.OM_KEY! });
await om.remember("Q3 launch = Oct 14", { type: "episodic", importance: 90 });
\`\`\`

Want me to draft the invite email and pin it to your launch memory?`;

export default function Chat() {
  const { conversations, activeConversationId, setActive, newConversation, appendMessage, deleteConversation, memories } = useStore();
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [streamBuf, setStreamBuf] = useState("");
  const [search, setSearch] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [attachments, setAttachments] = useState<File[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<boolean>(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const active = useMemo(() => conversations.find((c) => c.id === activeConversationId) ?? conversations[0], [conversations, activeConversationId]);
  const filtered = useMemo(() => conversations.filter((c) => c.title.toLowerCase().includes(search.toLowerCase())), [conversations, search]);
  const pinnedMemories = useMemo(() => memories.filter((m) => m.pinned), [memories]);

  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }); }, [active?.messages.length, streamBuf]);

  function send() {
    if (!active || (!input.trim() && attachments.length === 0)) return;
    const userText = input.trim() + (attachments.length ? `\n\n*Attached: ${attachments.map((a) => a.name).join(", ")}*` : "");
    appendMessage(active.id, { role: "user", content: userText });
    setInput(""); setAttachments([]); setStreaming(true); setStreamBuf(""); abortRef.current = false;

    const tokens = CANNED.split(/(\s+)/);
    let i = 0;
    const tick = () => {
      if (abortRef.current) { finalize(tokens.slice(0, i).join("")); return; }
      if (i >= tokens.length) { finalize(CANNED); return; }
      setStreamBuf((s) => s + tokens[i]); i += 1;
      setTimeout(tick, 18 + Math.random() * 35);
    };
    setTimeout(tick, 250);

    function finalize(text: string) {
      appendMessage(active!.id, { role: "assistant", content: text, memories: ["m2"] });
      setStreaming(false); setStreamBuf("");
    }
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault(); setDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length) setAttachments((a) => [...a, ...files]);
  }

  return (
    <AppShell title="AI Chat">
      <div className="grid h-[calc(100vh-9rem)] gap-4 lg:grid-cols-[280px_1fr_280px]">
        {/* Conversations */}
        <aside className="hidden flex-col rounded-2xl glass border border-border/40 p-3 lg:flex">
          <Button variant="hero" className="rounded-xl" onClick={() => newConversation()}>
            <Plus className="h-4 w-4" /> New chat
          </Button>
          <div className="relative mt-3">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search conversations" className="h-9 rounded-xl pl-8 text-sm" />
          </div>
          <ScrollArea className="mt-3 -mx-1 flex-1 px-1">
            <ul className="space-y-1">
              {filtered.map((c) => (
                <li key={c.id}>
                  <button
                    onClick={() => setActive(c.id)}
                    className={cn(
                      "group flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm transition",
                      c.id === active?.id ? "bg-primary/15 text-foreground" : "text-muted-foreground hover:bg-accent/20 hover:text-foreground",
                    )}
                  >
                    <MessageSquare className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate flex-1">{c.title}</span>
                    {c.pinned && <Pin className="h-3 w-3 text-accent" />}
                    <X className="hidden h-3.5 w-3.5 text-muted-foreground opacity-0 transition group-hover:opacity-100 lg:inline-block"
                       onClick={(e) => { e.stopPropagation(); deleteConversation(c.id); }} />
                  </button>
                </li>
              ))}
            </ul>
          </ScrollArea>
        </aside>

        {/* Thread */}
        <section
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          className={cn(
            "relative flex min-w-0 flex-col rounded-2xl glass border border-border/40",
            dragOver && "ring-2 ring-primary/60",
          )}
        >
          {dragOver && (
            <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center rounded-2xl bg-primary/10 backdrop-blur-sm">
              <div className="rounded-2xl glass-strong px-6 py-4 text-sm">Drop files to attach</div>
            </div>
          )}
          <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
            {active && active.messages.length === 0 && !streaming && (
              <div className="mx-auto mt-12 max-w-md text-center">
                <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl [background:var(--gradient-brand)] shadow-glow">
                  <Brain className="h-6 w-6 text-primary-foreground" />
                </div>
                <h3 className="mt-4 font-display text-xl font-semibold">How can I help you remember?</h3>
                <p className="mt-1 text-sm text-muted-foreground">Ask anything — I'll pull from your long-term memory.</p>
              </div>
            )}

            <ul className="mx-auto max-w-3xl space-y-6">
              {active?.messages.map((m) => <Bubble key={m.id} m={m} memories={memories} />)}
              {streaming && (
                <Bubble
                  m={{ id: "live", role: "assistant", content: streamBuf || "…", createdAt: new Date().toISOString(), memories: ["m2"] }}
                  memories={memories}
                  live
                />
              )}
            </ul>
          </div>

          {/* Composer */}
          <div className="border-t border-border/40 p-3 sm:p-4">
            <AnimatePresence>
              {attachments.length > 0 && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="mb-2 flex flex-wrap gap-2">
                  {attachments.map((a, i) => (
                    <Badge key={i} variant="outline" className="rounded-full border-border/60 px-3 py-1 text-xs">
                      <Paperclip className="mr-1 h-3 w-3" />{a.name}
                      <button className="ml-2 opacity-60 hover:opacity-100" onClick={() => setAttachments((arr) => arr.filter((_, j) => j !== i))}><X className="h-3 w-3" /></button>
                    </Badge>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
            <div className="flex items-end gap-2 rounded-2xl glass-strong p-2">
              <input ref={fileRef} type="file" multiple className="hidden" onChange={(e) => setAttachments((a) => [...a, ...Array.from(e.target.files ?? [])])} />
              <Button variant="ghost" size="icon" className="rounded-xl" onClick={() => fileRef.current?.click()}><Paperclip className="h-4 w-4" /></Button>
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
                placeholder="Message OmniMemory…"
                rows={1}
                className="min-h-[40px] max-h-40 flex-1 resize-none border-0 bg-transparent p-2 text-sm focus-visible:ring-0"
              />
              {streaming ? (
                <Button variant="glass" size="icon" className="rounded-xl" onClick={() => (abortRef.current = true)}><StopCircle className="h-4 w-4" /></Button>
              ) : (
                <Button variant="hero" size="icon" className="rounded-xl" onClick={send} disabled={!input.trim() && attachments.length === 0}>
                  <ArrowUp className="h-4 w-4" />
                </Button>
              )}
            </div>
            <p className="mt-2 px-2 text-[11px] text-muted-foreground">OmniMemory recalls from your long-term memory. Verify important facts.</p>
          </div>
        </section>

        {/* Pinned memories */}
        <aside className="hidden flex-col rounded-2xl glass border border-border/40 p-4 lg:flex">
          <div className="mb-3 flex items-center gap-2">
            <Pin className="h-4 w-4 text-accent" />
            <h3 className="text-sm font-semibold">Pinned memories</h3>
          </div>
          <ScrollArea className="-mx-1 flex-1 px-1">
            <ul className="space-y-2">
              {pinnedMemories.map((m) => (
                <li key={m.id} className="rounded-xl glass p-3 text-xs">
                  <p className="font-medium text-foreground">{m.title}</p>
                  <p className="mt-1 text-muted-foreground">{m.content}</p>
                  <Badge variant="outline" className="mt-2 rounded-full border-border/60 text-[10px] capitalize">{m.type}</Badge>
                </li>
              ))}
              {pinnedMemories.length === 0 && <p className="text-xs text-muted-foreground">Pin memories from the Memory page to keep them in active context.</p>}
            </ul>
          </ScrollArea>
          <div className="mt-3 rounded-xl glass p-3 text-xs">
            <div className="flex items-center gap-2 text-accent"><Sparkles className="h-3.5 w-3.5" /><span className="font-medium">Insight</span></div>
            <p className="mt-1 text-muted-foreground">This thread is drawing heavily from your "launch" cluster (4 memories).</p>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}

function Bubble({ m, memories, live }: { m: ChatMessage; memories: ReturnType<typeof useStore.getState>["memories"]; live?: boolean }) {
  const isUser = m.role === "user";
  const linked = m.memories?.map((id) => memories.find((mm) => mm.id === id)).filter(Boolean) ?? [];
  return (
    <motion.li initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className={cn("flex gap-3", isUser && "justify-end")}>
      {!isUser && (
        <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg [background:var(--gradient-brand)] shadow-glow">
          <Brain className="h-4 w-4 text-primary-foreground" />
        </div>
      )}
      <div className={cn("min-w-0 max-w-[78%]", isUser && "text-right")}>
        <div className={cn(
          "inline-block rounded-2xl px-4 py-3 text-left text-sm",
          isUser ? "bg-primary text-primary-foreground" : "glass",
        )}>
          {isUser ? (
            <p className="whitespace-pre-wrap">{m.content}</p>
          ) : (
            <div className="prose prose-sm max-w-none dark:prose-invert prose-p:my-2 prose-pre:my-2 prose-pre:bg-transparent prose-pre:p-0">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code({ className, children, ...rest }: any) {
                    const match = /language-(\w+)/.exec(className || "");
                    const inline = !match;
                    return inline ? (
                      <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[12.5px]" {...rest}>{children}</code>
                    ) : (
                      <SyntaxHighlighter language={match![1]} style={oneDark as any} customStyle={{ borderRadius: 12, fontSize: 12.5, padding: 14, margin: 0 }}>
                        {String(children).replace(/\n$/, "")}
                      </SyntaxHighlighter>
                    );
                  },
                }}
              >
                {m.content}
              </ReactMarkdown>
              {live && <span className="ml-0.5 inline-block h-3 w-1.5 animate-pulse bg-foreground/70 align-middle" />}
            </div>
          )}
        </div>
        {!isUser && linked.length > 0 && (
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {linked.map((mem) => (
              <Badge key={mem!.id} variant="outline" className="rounded-full border-primary/30 bg-primary/10 px-2 py-0.5 text-[10px] text-foreground">
                <Brain className="mr-1 h-2.5 w-2.5" />{mem!.title}
              </Badge>
            ))}
          </div>
        )}
      </div>
      {isUser && <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-secondary text-xs font-semibold">You</div>}
    </motion.li>
  );
}