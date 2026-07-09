import React from "react";
import { MarketingShell } from "@/components/layout/MarketingShell";
import { 
  Brain, Network, Clock4, Sparkles, ShieldCheck, Zap, 
  FileText, Workflow, Boxes, GitBranch, Gauge, Lock 
} from "lucide-react";
import { motion } from "framer-motion";

const features = [
  { icon: Brain, t: "Episodic memory", d: "Time-anchored events with rich context windows and replay." },
  { icon: Boxes, t: "Semantic memory", d: "Concepts, facts, and preferences extracted from every conversation." },
  { icon: Workflow, t: "Procedural memory", d: "Workflows the agent learns and re-executes autonomously." },
  { icon: Network, t: "Hybrid retrieval", d: "Vector search fused with knowledge-graph traversal." },
  { icon: Clock4, t: "Decay & importance", d: "Tunable forgetting curves keep the right memories alive." },
  { icon: Sparkles, t: "Autonomous insights", d: "The agent surfaces patterns and contradictions on its own." },
  { icon: ShieldCheck, t: "Enterprise security", d: "SOC 2, SAML SSO, audit logs, regional residency." },
  { icon: Zap, t: "Sub-50ms recall", d: "Tiered caching delivers p95 retrieval below 50 milliseconds." },
  { icon: FileText, t: "Document ingestion", d: "PDFs, transcripts, emails — chunked and embedded automatically." },
  { icon: GitBranch, t: "Versioned memories", d: "Every edit is tracked; roll back individual facts at any time." },
  { icon: Gauge, t: "Live analytics", d: "See recall hits, decay curves, and memory health in real time." },
  { icon: Lock, t: "Private by default", d: "Customer-managed keys; zero training on your data." },
];

export default function Features() {
  return (
    <MarketingShell>
      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-6 pt-20 pb-12 text-center">
        <h1 className="tracking-tight text-5xl font-semibold text-slate-900 dark:text-white sm:text-6xl font-sans">
          Everything an agent needs
          <br />
          <span className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
            to truly remember.
          </span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-base text-slate-600 dark:text-slate-400">
          A complete memory operating system — modeled on how humans actually remember, engineered for production AI.
        </p>
      </section>

      {/* Grid Section */}
      <section className="mx-auto grid max-w-6xl gap-6 px-6 pb-24 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f, i) => (
          <motion.div
            key={f.t}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.03 }}
            className="group relative rounded-2xl border border-slate-200/60 bg-white/60 p-6 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-indigo-500/30 hover:shadow-[0_0_30px_-5px_rgba(99,102,241,0.15)] dark:border-slate-800/60 dark:bg-slate-950/60 dark:hover:border-indigo-500/30"
          >
            {/* Icon Wrapper */}
            <div className="mb-4 grid h-10 w-10 place-items-center rounded-xl bg-indigo-500/10 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400 transition-colors group-hover:bg-indigo-500 group-hover:text-white">
              <f.icon className="h-5 w-5" />
            </div>

            {/* Content */}
            <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {f.t}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {f.d}
            </p>
          </motion.div>
        ))}
      </section>
    </MarketingShell>
  );
}