import React from 'react';
import { RegisterForm } from '../components/auth/RegisterForm';
import { Shield, GitBranch, Database, Cpu } from 'lucide-react';

export const RegisterPage: React.FC = () => {
  return (
    <div className="min-h-screen w-full bg-slate-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Glow Overlay */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[400px] h-[400px] bg-blue-600/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Grid Overlay for Engineering Aesthetic */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b15_1px,transparent_1px),linear-gradient(to_bottom,#1e293b15_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 flex flex-col items-center">
        {/* Render Register Form */}
        <RegisterForm />

        {/* Value Proposition Badges */}
        <div className="mt-8 grid grid-cols-3 gap-4 w-full text-center">
          <div className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-slate-900/50 border border-slate-800/80 backdrop-blur-sm">
            <GitBranch className="w-4 h-4 text-cyan-400" />
            <span className="text-[11px] font-medium text-slate-300">DataHub Lineage</span>
          </div>
          <div className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-slate-900/50 border border-slate-800/80 backdrop-blur-sm">
            <Cpu className="w-4 h-4 text-emerald-400" />
            <span className="text-[11px] font-medium text-slate-300">LangGraph Agent</span>
          </div>
          <div className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-slate-900/50 border border-slate-800/80 backdrop-blur-sm">
            <Database className="w-4 h-4 text-blue-400" />
            <span className="text-[11px] font-medium text-slate-300">HITL Governance</span>
          </div>
        </div>

        {/* Footer info */}
        <p className="mt-8 text-center text-xs text-slate-500">
          &copy; {new Date().getFullYear()} DataGuard AI. Autonomous Data Incident Healer.
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;