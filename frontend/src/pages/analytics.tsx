import React, { useEffect } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Area, 
  AreaChart, 
  Bar, 
  BarChart, 
  CartesianGrid, 
  Cell, 
  Pie, 
  PieChart, 
  ResponsiveContainer, 
  Tooltip, 
  XAxis, 
  YAxis 
} from "recharts";

// Mock Data
const recalls = Array.from({ length: 30 }, (_, i) => ({ 
  d: i + 1, 
  v: 40 + Math.round(Math.sin(i / 3) * 20 + i * 1.4) 
}));

const byType = [
  { name: "Semantic", value: 540, fill: "var(--brand)" },
  { name: "Episodic", value: 380, fill: "var(--brand-glow)" },
  { name: "Procedural", value: 220, fill: "var(--brand-cyan)" },
];

const latency = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d, i) => ({ 
  d, 
  v: 30 + i * 2 + Math.round(Math.random() * 8) 
}));

export default function Analytics() {
  // Head metadata injection handled locally via document API since routing wrapper is removed
  useEffect(() => {
    document.title = "Analytics — OmniMemory";
  }, []);

  return (
    <AppShell title="Analytics">
      {/* Metrics Grid */}
      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
        {[
          { l: "Recalls / day", v: "1.2k", s: "+18%" },
          { l: "Hit rate", v: "96.4%", s: "+1.2pp" },
          { l: "p95 latency", v: "42ms", s: "-6ms" },
          { l: "Cost / 1k", v: "$0.14", s: "-9%" },
        ].map((s) => (
          <Card key={s.l} className="rounded-2xl border border-border/40 bg-background/50 p-5 backdrop-blur-md shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{s.l}</p>
            <p className="mt-2 font-sans text-3xl font-bold tracking-tight text-foreground">{s.v}</p>
            <Badge variant="outline" className="mt-2 rounded-full border-border/60 text-[10px] font-medium px-2 py-0.5">
              {s.s}
            </Badge>
          </Card>
        ))}
      </div>

      {/* Main Charts Row */}
      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        {/* Recall Volume */}
        <Card className="rounded-2xl border border-border/40 bg-background/50 p-6 backdrop-blur-md shadow-sm xl:col-span-2">
          <h3 className="text-lg font-semibold tracking-tight text-foreground">Recall volume (30d)</h3>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={recalls} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="ag" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--brand)" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="var(--brand)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} opacity={0.5} />
                <XAxis dataKey="d" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ 
                    background: "var(--popover)", 
                    border: "1px solid var(--border)", 
                    borderRadius: "12px", 
                    fontSize: "12px",
                    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)"
                  }} 
                />
                <Area dataKey="v" stroke="var(--brand)" strokeWidth={2} fill="url(#ag)" activeDot={{ r: 6 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Memory Mix */}
        <Card className="rounded-2xl border border-border/40 bg-background/50 p-6 backdrop-blur-md shadow-sm">
          <h3 className="text-lg font-semibold tracking-tight text-foreground">Memory mix</h3>
          <div className="mt-2 h-72 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={byType} dataKey="value" innerRadius={65} outerRadius={90} paddingAngle={5}>
                  {byType.map((e, i) => (
                    <Cell key={i} fill={e.fill} className="transition-opacity hover:opacity-80" />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    background: "var(--popover)", 
                    border: "1px solid var(--border)", 
                    borderRadius: "12px", 
                    fontSize: "12px" 
                  }} 
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="mt-2 space-y-2 text-xs text-muted-foreground font-medium">
            {byType.map((b) => (
              <li key={b.name} className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ background: b.fill }} />
                <span className="text-foreground">{b.name}</span>
                <span className="ml-auto text-muted-foreground">{b.value} items</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {/* Latency Bar Chart */}
      <Card className="mt-4 rounded-2xl border border-border/40 bg-background/50 p-6 backdrop-blur-md shadow-sm">
        <h3 className="text-lg font-semibold tracking-tight text-foreground">Latency by day</h3>
        <div className="mt-4 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={latency} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} opacity={0.5} />
              <XAxis dataKey="d" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip 
                contentStyle={{ 
                  background: "var(--popover)", 
                  border: "1px solid var(--border)", 
                  borderRadius: "12px", 
                  fontSize: "12px" 
                }} 
              />
              <Bar dataKey="v" radius={[6, 6, 0, 0]} fill="var(--brand)" maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </AppShell>
  );
}