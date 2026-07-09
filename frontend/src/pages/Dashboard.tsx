import { motion } from "framer-motion";
import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Brain, TrendingUp, MessagesSquare, Sparkles, Target, Layers, Activity,
  ArrowUpRight, Pin, ChevronRight,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";

const trend = Array.from({ length: 14 }, (_, i) => ({
  d: `D${i + 1}`,
  v: 60 + Math.round(Math.sin(i / 2) * 14 + i * 1.6),
}));

interface StatProps {
  icon: any;
  label: string;
  value: string;
  sub: string;
  delay?: number;
}

function Stat({ icon: Icon, label, value, sub, delay = 0 }: StatProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ delay }}
      className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-5 shadow-sm"
    >
      <div className="flex items-center justify-between text-muted-foreground">
        <span className="text-xs uppercase tracking-wider">{label}</span>
        <Icon className="h-4 w-4" />
      </div>
      <div className="mt-2 font-display text-3xl font-semibold tracking-tight">{value}</div>
      <div className="mt-1 flex items-center gap-1 text-xs text-accent-foreground">
        <ArrowUpRight className="h-3 w-3 text-emerald-500" />
        <span className="text-emerald-500 font-medium">{sub}</span>
      </div>
    </motion.div>
  );
}

export default function Dashboard() {
  const memories = useStore((s) => s.memories);
  const conversations = useStore((s) => s.conversations);

  return (
    <AppShell>
      <div className="mb-6">
        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground font-medium">Good morning</p>
        <h1 className="font-display text-3xl font-semibold tracking-tight mt-1 text-foreground">Your memory, at a glance</h1>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Stat icon={Brain} label="Memory score" value="94" sub="+6 this week" />
        <Stat icon={Layers} label="Active memories" value={String(memories.length * 214)} sub="32 pinned" delay={0.05} />
        <Stat icon={MessagesSquare} label="Conversations" value={String(conversations.length + 48)} sub="12 today" delay={0.1} />
        <Stat icon={Activity} label="Recall latency" value="42ms" sub="p95 global" delay={0.15} />
      </div>

      {/* Metrics and Health */}
      <div className="mt-6 grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display text-lg font-semibold tracking-tight">Productivity metrics</h3>
              <p className="text-xs text-muted-foreground">Memory recalls per day, last 14 days</p>
            </div>
            <Badge variant="outline" className="rounded-full border-border/60 bg-emerald-500/10 text-emerald-500 px-2.5 py-0.5 text-xs font-medium">+18%</Badge>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend}>
                <defs>
                  <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--brand)" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="var(--brand)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="d" hide />
                <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12, fontSize: 12 }} />
                <Area dataKey="v" stroke="var(--brand)" strokeWidth={2} fill="url(#g)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold tracking-tight">Memory health</h3>
            <Brain className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="relative mt-6 grid place-items-center">
            <svg viewBox="0 0 120 120" className="h-44 w-44 -rotate-90">
              <circle cx="60" cy="60" r="52" stroke="var(--muted)" strokeWidth="10" fill="none" />
              <circle cx="60" cy="60" r="52" stroke="url(#stroke)" strokeWidth="10" strokeLinecap="round" fill="none"
                strokeDasharray={`${(94 / 100) * 326.7} 326.7`} />
              <defs>
                <linearGradient id="stroke" x1="0" x2="1">
                  <stop offset="0%" stopColor="var(--brand)" />
                  <stop offset="100%" stopColor="var(--brand-cyan)" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute text-center">
              <div className="font-display text-4xl font-semibold tracking-tight">94</div>
              <div className="text-xs text-muted-foreground font-medium">Excellent</div>
            </div>
          </div>
          <div className="mt-4 space-y-2 text-xs text-muted-foreground">
            <div className="flex justify-between border-b border-white/5 pb-1"><span>Coherence</span><span className="text-foreground font-medium">98</span></div>
            <div className="flex justify-between border-b border-white/5 pb-1"><span>Coverage</span><span className="text-foreground font-medium">91</span></div>
            <div className="flex justify-between"><span>Freshness</span><span className="text-foreground font-medium">93</span></div>
          </div>
        </Card>
      </div>

      {/* Bottom Section Lists */}
      <div className="mt-6 grid gap-4 xl:grid-cols-3">
        <Card className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold tracking-tight">Recent conversations</h3>
            <a href="/chat" className="text-xs text-muted-foreground hover:text-foreground transition-colors font-medium">View all</a>
          </div>
          <ul className="space-y-2">
            {conversations.slice(0, 5).map((c) => (
              <li key={c.id}>
                <a href="/chat" className="flex items-center justify-between rounded-xl px-3 py-2.5 transition-all duration-200 hover:bg-neutral-500/10 border border-transparent hover:border-white/5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{c.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{new Date(c.updatedAt).toLocaleString()}</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0 ml-2" />
                </a>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold tracking-tight">AI insights</h3>
            <Sparkles className="h-4 w-4 text-primary" />
          </div>
          <ul className="space-y-3 text-sm">
            {[
              "User's tone preference shifted from technical to concise — adjusting responses.",
              "Three memories about 'launch date' are converging on Oct 14.",
              "Procedural memory 'standup template' was used 5× this week.",
            ].map((t) => (
              <li key={t} className="flex gap-2.5 rounded-xl border border-white/10 bg-white/5 p-3 text-sm leading-relaxed">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold tracking-tight">Active goals</h3>
            <Target className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="space-y-4">
            {[
              { t: "Ship OmniMemory beta", p: 72 },
              { t: "Reach 1k pinned memories", p: 41 },
              { t: "Cut recall p95 to 30ms", p: 58 },
            ].map((g) => (
              <div key={g.t}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="font-medium text-neutral-200">{g.t}</span>
                  <span className="text-muted-foreground font-mono text-xs">{g.p}%</span>
                </div>
                <Progress value={g.p} className="h-1.5 bg-neutral-800" />
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Memory Timeline & Recommendations */}
      <div className="mt-6 grid gap-4 xl:grid-cols-2">
        <Card className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold tracking-tight">Long-term memory</h3>
            <a href="/memory">
              <Button variant="ghost" size="sm" className="hover:bg-white/10 text-xs font-medium">Open timeline</Button>
            </a>
          </div>
          <ul className="space-y-2">
            {memories.slice(0, 4).map((m) => (
              <li key={m.id} className="flex items-start gap-3 rounded-xl p-3 transition-all duration-200 hover:bg-neutral-500/10 border border-transparent hover:border-white/5">
                <div className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary/15 text-primary">
                  {m.pinned ? <Pin className="h-4 w-4" /> : <Brain className="h-4 w-4" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{m.title}</p>
                  <p className="line-clamp-1 text-xs text-muted-foreground mt-0.5">{m.content}</p>
                </div>
                <Badge variant="outline" className="ml-auto rounded-full border-border/60 text-[10px] capitalize px-2 py-0.5 font-medium">{m.type}</Badge>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold tracking-tight">Personalized recommendations</h3>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </div>
          <ul className="space-y-3 text-sm">
            {[
              { t: "Pin your launch checklist", d: "It's been recalled 9× in the last 3 days." },
              { t: "Merge 2 similar memories", d: "'Beta cohort' and 'Closed cohort' appear to overlap." },
              { t: "Increase decay on chitchat", d: "Reduce noise from low-importance episodic entries." },
            ].map((r) => (
              <li key={r.t} className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-3">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-accent-foreground text-amber-400" />
                <div>
                  <p className="font-medium text-sm">{r.t}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 leading-normal">{r.d}</p>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </AppShell>
  );
}