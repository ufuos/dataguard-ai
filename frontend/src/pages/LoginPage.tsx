import React from 'react';
import { LoginForm } from '../components/auth/LoginForm';
import { ShieldCheck, Database, GitBranch, Bot, CheckCircle2 } from 'lucide-react';

export const LoginPage: React.FC = () => {
  return (
    <div className="relative min-h-screen w-full bg-slate-950 flex flex-col justify-between overflow-hidden text-slate-100 font-sans selection:bg-cyan-500 selection:text-white">
      {/* Background Decorator Grids and Glows */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b15_1px,transparent_1px),linear-gradient(to_bottom,#1e293b15_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />
      
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-cyan-500/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[400px] h-[300px] bg-blue-600/10 blur-[100px] rounded-full pointer-events-none" />

      {/* Top Navigation Bar Branding */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <span className="text-lg font-bold tracking-tight text-white">
            DataGuard <span className="text-cyan-400">AI</span>
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-slate-400 bg-slate-900/80 px-3 py-1.5 rounded-full border border-slate-800">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>DataHub Integration: Online</span>
        </div>
      </header>

      {/* Main Container */}
      <main className="relative z-10 w-full max-w-7xl mx-auto px-6 py-12 flex-1 flex flex-col lg:flex-row items-center justify-between gap-12">
        {/* Left Side: Product Showcase & Value Props */}
        <div className="flex-1 max-w-xl space-y-8 text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-medium uppercase tracking-wider">
            <Bot className="w-3.5 h-3.5" />
            <span>Autonomous Lineage Healer</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.15]">
            Resolve Schema Drift & Pipeline Incidents <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-400">
              Before Downstream Failure.
            </span>
          </h1>

          <p className="text-base text-slate-400 leading-relaxed">
            DataGuard AI interfaces directly with DataHub to detect metadata drift, construct automated SQL patch remediations, and execute human-governed write-backs.
          </p>

          {/* Feature Badges */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80">
              <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400 shrink-0">
                <Database className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-slate-200">DataHub Context</h4>
                <p className="text-xs text-slate-400 mt-0.5">Automated upstream & downstream dependency mapping.</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80">
              <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400 shrink-0">
                <GitBranch className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-slate-200">Zero-Hallucination SQL</h4>
                <p className="text-xs text-slate-400 mt-0.5">Deterministic SQL view generation for lineage restoration.</p>
              </div>
            </div>
          </div>

          {/* Governance Checklist */}
          <div className="space-y-2.5 pt-2">
            {[
              'Human-in-the-Loop (HITL) Steward Approvals',
              'Real-Time LangGraph Execution Streaming',
              'DataHub Lineage Tagging & Incident Resolution',
            ].map((text, idx) => (
              <div key={idx} className="flex items-center gap-2.5 text-xs text-slate-300 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side: Rendered Login Form */}
        <div className="w-full lg:w-auto flex justify-center">
          <LoginForm />
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full max-w-7xl mx-auto px-6 py-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
        <p>© 2026 DataGuard AI. Powered by LangGraph & DataHub metadata architecture.</p>
        <div className="flex items-center gap-6">
          <a href="/api/docs/swagger/" target="_blank" rel="noreferrer" className="hover:text-slate-300 transition-colors">
            Swagger API Docs
          </a>
          <a href="/api/schema/" target="_blank" rel="noreferrer" className="hover:text-slate-300 transition-colors">
            OpenAPI Schema
          </a>
        </div>
      </footer>
    </div>
  );
};

export default LoginPage;