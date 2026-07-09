import React from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTheme } from "@/lib/theme";

interface RowProps {
  label: string;
  desc: string;
  children: React.ReactNode;
}

function Row({ label, desc, children }: RowProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/40 dark:border-slate-800/40 py-4 last:border-0">
      <div className="space-y-0.5">
        <Label className="text-sm font-medium tracking-tight text-slate-900 dark:text-slate-100">
          {label}
        </Label>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {desc}
        </p>
      </div>
      <div className="flex items-center">
        {children}
      </div>
    </div>
  );
}

export default function Settings() {
  const { theme, setTheme } = useTheme();

  return (
    <AppShell title="Settings">
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-6">
        
        {/* Appearance Section */}
        <Card className="rounded-2xl border border-slate-200/40 dark:border-slate-800/40 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md p-6 shadow-sm">
          <h3 className="font-sans text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            Appearance
          </h3>
          <div className="mt-2 divide-y divide-slate-200/40 dark:divide-slate-800/40">
            <Row label="Theme" desc="Dark, light, or system.">
              <div className="flex gap-1 rounded-xl bg-slate-100/80 dark:bg-slate-800/80 p-1 backdrop-blur-sm">
                {(["dark", "light"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTheme(t)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-all duration-200 ${
                      theme === t
                        ? "bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-50 shadow-sm"
                        : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-50"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </Row>
            <Row label="Reduce motion" desc="Minimize animations across the app.">
              <Switch />
            </Row>
          </div>
        </Card>

        {/* Memory Section */}
        <Card className="rounded-2xl border border-slate-200/40 dark:border-slate-800/40 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md p-6 shadow-sm">
          <h3 className="font-sans text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            Memory
          </h3>
          <div className="mt-2 divide-y divide-slate-200/40 dark:divide-slate-800/40">
            <Row label="Autonomous insights" desc="Let OmniMemory surface patterns on its own.">
              <Switch defaultChecked />
            </Row>
            <Row label="Decay curve" desc="How fast low-importance memories fade.">
              <Input className="w-40 rounded-xl bg-white/50 dark:bg-slate-950/50" defaultValue="Moderate (30d)" />
            </Row>
            <Row label="Privacy mode" desc="Block training on your data.">
              <Switch defaultChecked />
            </Row>
          </div>
        </Card>

        {/* API Section */}
        <Card className="rounded-2xl border border-slate-200/40 dark:border-slate-800/40 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md p-6 shadow-sm">
          <h3 className="font-sans text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            API
          </h3>
          <div className="mt-2">
            <Row label="Production key" desc="Use this key from server-side code only.">
              <Input 
                className="w-full sm:w-64 rounded-xl font-mono text-xs bg-white/50 dark:bg-slate-950/50" 
                defaultValue="om_live_••••••••••••3a9f" 
                readOnly 
              />
            </Row>
            <div className="mt-6 flex justify-end gap-3">
              <Button variant="outline" className="rounded-xl px-4 py-2 text-sm font-medium">
                Rotate
              </Button>
              <Button className="rounded-xl bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 text-sm font-medium shadow-sm transition-colors">
                Create new key
              </Button>
            </div>
          </div>
        </Card>

        {/* Danger Zone Section */}
        <Card className="rounded-2xl border border-red-200/50 dark:border-red-900/30 bg-red-50/10 dark:bg-red-950/5 backdrop-blur-md p-6 shadow-sm">
          <h3 className="font-sans text-lg font-semibold tracking-tight text-red-600 dark:text-red-400">
            Danger zone
          </h3>
          <div className="mt-2">
            <Row label="Delete workspace" desc="Permanently remove all memories and conversations.">
              <Button variant="destructive" className="rounded-xl px-4 py-2 text-sm font-medium transition-colors">
                Delete
              </Button>
            </Row>
          </div>
        </Card>

      </div>
    </AppShell>
  );
}