import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  GitFork, 
  ShieldAlert, 
  LayoutDashboard, 
  ArrowLeft, 
  SearchX, 
  Terminal 
} from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen w-full bg-slate-950 text-slate-100 flex items-center justify-center p-4 sm:p-6 relative overflow-hidden font-sans">
      {/* Background Grid Pattern */}
      <div 
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(#06b6d4 1px, transparent 1px), radial-gradient(#3b82f6 1px, #020617 1px)`,
          backgroundSize: '40px 40px',
          backgroundPosition: '0 0, 20px 20px',
        }}
      />

      {/* Subtle Glowing Orb Effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[300px] bg-cyan-500/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/3 w-[400px] h-[250px] bg-blue-600/10 blur-[100px] rounded-full pointer-events-none" />

      <div className="relative z-10 w-full max-w-2xl text-center">
        {/* Animated Badge & Graphic */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-mono uppercase tracking-widest mb-8 shadow-inner">
            <ShieldAlert className="w-4 h-4 animate-pulse" />
            <span>Lineage Error • 404 Node Not Found</span>
          </div>

          <div className="relative flex items-center justify-center my-4">
            {/* 404 Large Display */}
            <span className="text-8xl sm:text-9xl font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-slate-700 via-slate-800 to-slate-950 tracking-tighter select-none">
              404
            </span>

            {/* Overlaid Animated Node Icon */}
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: [0.95, 1.05, 0.95] }}
              transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-2xl backdrop-blur-md text-cyan-400">
                <GitFork className="w-12 h-12 text-cyan-400" />
              </div>
            </motion.div>
          </div>
        </motion.div>

        {/* Text Details */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="space-y-3 mt-2"
        >
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Broken Lineage Path
          </h1>
          <p className="text-slate-400 text-sm sm:text-base max-w-lg mx-auto leading-relaxed">
            The dataset, view, or operational node you are looking for does not exist or has been shifted in the DataHub metadata catalog.
          </p>
        </motion.div>

        {/* Terminal / Trace Log Snippet */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25 }}
          className="mt-8 text-left bg-slate-900/80 border border-slate-800/80 rounded-xl p-4 font-mono text-xs text-slate-400 shadow-xl backdrop-blur-sm max-w-lg mx-auto"
        >
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800 text-slate-500">
            <span className="flex items-center gap-1.5 text-[11px] font-medium">
              <Terminal className="w-3.5 h-3.5 text-cyan-400" /> dataguard-tracer.log
            </span>
            <span className="text-[10px] text-red-400 font-semibold">ERR_URN_UNRESOLVED</span>
          </div>
          <div className="space-y-1 text-slate-300">
            <p><span className="text-cyan-400">&gt; GET</span> {window.location.pathname}</p>
            <p><span className="text-slate-500">&gt; Querying DataHub Catalog...</span></p>
            <p className="text-red-400">&gt; Error: No matching metadata URN found in active graph.</p>
          </div>
        </motion.div>

        {/* Navigation Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.35 }}
          className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3"
        >
          <button
            onClick={() => navigate(-1)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 font-medium text-sm transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Go Back</span>
          </button>

          <Link
            to="/dashboard"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-medium text-sm shadow-lg shadow-cyan-500/20 transition-all cursor-pointer"
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Return to Dashboard</span>
          </Link>
        </motion.div>

        {/* Footer info */}
        <div className="mt-12 text-xs text-slate-500 flex items-center justify-center gap-2">
          <SearchX className="w-3.5 h-3.5" />
          <span>Need help? Check your active incident logs or contact your Data Steward.</span>
        </div>
      </div>
    </div>
  );
};