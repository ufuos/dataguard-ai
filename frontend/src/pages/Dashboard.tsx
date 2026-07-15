// src/pages/dashboard.tsx
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Brain, TrendingUp, MessagesSquare, Sparkles, Target, Layers, Activity,
  ArrowUpRight, Pin, ChevronRight, Loader2, AlertCircle
} from "lucide-react";
import { getGreeting } from "@/utils/helpers";
import { useStore } from "@/state/store";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { dashboardApi, DashboardStats } from "@/api/dashboardApi";

export default function Dashboard() {
  const { user } = useStore(); // Access your global state store
  const [data, setData] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchDashboard() {
      try {
        setLoading(true);
        // If your useStore holds an auth token, pass it here: useStore.getState().token
        const result = await dashboardApi.getDashboardData();
        setData(result);
      } catch (err: any) {
        setError(err.message || "Something went wrong while loading your dashboard.");
      } finally {
        setLoading(false);
      }
    }

    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <AppShell>
        <div className="flex h-[60vh] w-full flex-col items-center justify-center gap-2">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading your creative engine...</p>
        </div>
      </AppShell>
    );
  }

  if (error || !data) {
    return (
      <AppShell>
        <div className="flex h-[60vh] w-full flex-col items-center justify-center gap-4 text-center">
          <AlertCircle className="h-12 w-12 text-destructive" />
          <h3 className="text-lg font-semibold">Failed to load Dashboard</h3>
          <p className="max-w-md text-sm text-muted-foreground">{error}</p>
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-8 p-6">
        {/* Header Section */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {getGreeting()}, {data.user.name}
            </h1>
            <p className="text-muted-foreground">
              Here is what's happening with your ideas today.
            </p>
          </div>
          <Button className="gap-2">
            <Sparkles className="h-4 w-4" /> New Project
          </Button>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {/* Card 1: Ideas Generated */}
          <Card className="p-6">
            <div className="flex items-center justify-between space-y-0 pb-2">
              <span className="text-sm font-medium text-muted-foreground">Ideas Generated</span>
              <Brain className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold">{data.metrics.ideasGenerated}</span>
              <span className="text-xs text-green-500 flex items-center font-medium">
                +{data.metrics.ideasGeneratedTrend}% <ArrowUpRight className="h-3 w-3" />
              </span>
            </div>
          </Card>

          {/* Card 2: Avg Validation Score */}
          <Card className="p-6">
            <div className="flex items-center justify-between space-y-0 pb-2">
              <span className="text-sm font-medium text-muted-foreground">Validation Score</span>
              <Target className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold">{data.metrics.validationScore}%</span>
              <Badge variant="secondary" className="text-[10px]">Optimal</Badge>
            </div>
          </Card>

          {/* Card 3: Active Chats */}
          <Card className="p-6">
            <div className="flex items-center justify-between space-y-0 pb-2">
              <span className="text-sm font-medium text-muted-foreground">Active Sessions</span>
              <MessagesSquare className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold">{data.metrics.activeChats}</span>
            </div>
          </Card>

          {/* Card 4: AI Usage */}
          <Card className="p-6">
            <div className="flex items-center justify-between space-y-0 pb-2">
              <span className="text-sm font-medium text-muted-foreground">AI Credits Used</span>
              <Layers className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span>{data.metrics.aiTokensUsed} / {data.metrics.aiTokensLimit} tokens</span>
              </div>
              <Progress value={(data.metrics.aiTokensUsed / data.metrics.aiTokensLimit) * 100} className="h-2" />
            </div>
          </Card>
        </div>

        {/* Charts and Recent Activities */}
        <div className="grid gap-4 md:grid-cols-7">
          {/* Activity Chart */}
          <Card className="col-span-4 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold flex items-center gap-2">
                <Activity className="h-4 w-4" /> Activity Pulse
              </h3>
            </div>
            <div className="h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.chartData}>
                  <XAxis dataKey="date" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Area type="monotone" dataKey="activity" stroke="hsl(var(--primary))" fillOpacity={0.2} fill="url(#colorActivity)" />
                  <defs>
                    <linearGradient id="colorActivity" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Recent Interactions */}
          <Card className="col-span-3 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold flex items-center gap-2">
                <Pin className="h-4 w-4" /> Recent Activities
              </h3>
            </div>
            <div className="space-y-4">
              {data.recentInteractions.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50 transition-colors">
                  <div className="space-y-1">
                    <p className="text-sm font-medium leading-none">{item.title}</p>
                    <p className="text-xs text-muted-foreground">{item.timestamp}</p>
                  </div>
                  <Button size="icon" variant="ghost">
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}