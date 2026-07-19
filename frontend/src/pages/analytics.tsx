import React, { useEffect, useState } from "react";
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

// Mock data structured to match the original layout features
const mockAnalyticsData = {
  metrics: [
    { l: "Total Memories", v: "1,248", s: "+12% this week" },
    { l: "Recall Rate", v: "94.2%", s: "High accuracy" },
    { l: "Avg Latency", v: "142ms", s: "-18ms vs last week" },
    { l: "Active Users", v: "342", s: "+5% active now" }
  ],
  recalls: [
    { d: "Mon", v: 120 },
    { d: "Tue", v: 150 },
    { d: "Wed", v: 180 },
    { d: "Thu", v: 220 },
    { d: "Fri", v: 200 },
    { d: "Sat", v: 240 },
    { d: "Sun", v: 270 }
  ],
  memoryMix: [
    { name: "Text Notes", value: 520, fill: "#3b82f6" },
    { name: "Images & Files", value: 380, fill: "#10b981" },
    { name: "Web Links", value: 210, fill: "#f59e0b" },
    { name: "Voice Memos", value: 138, fill: "#8b5cf6" }
  ],
  latency: [
    { d: "Mon", v: 160 },
    { d: "Tue", v: 155 },
    { d: "Wed", v: 148 },
    { d: "Thu", v: 145 },
    { d: "Fri", v: 142 },
    { d: "Sat", v: 138 },
    { d: "Sun", v: 135 }
  ]
};

export default function Analytics() {
  const [data] = useState(mockAnalyticsData);

  useEffect(() => {
    document.title = "Analytics — OmniMemory";
  }, []);

  return (
    <AppShell title="Analytics">
      {/* Metrics Grid */}
      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
        {data.metrics.map((s) => (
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
              <AreaChart data={data.recalls} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
                <Pie data={data.memoryMix} dataKey="value" innerRadius={65} outerRadius={90} paddingAngle={5}>
                  {data.memoryMix.map((e, i) => (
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
            {data.memoryMix.map((b) => (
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
            <BarChart data={data.latency} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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