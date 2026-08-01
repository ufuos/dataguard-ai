import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Shield,
  LayoutDashboard,
  PlayCircle,
  Database,
  ExternalLink,
  LogOut,
  ChevronRight,
  Activity,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    {
      label: 'Dashboard',
      icon: LayoutDashboard,
      path: '/dashboard',
      description: 'Incident overview & metrics',
    },
    {
      label: 'Run Agent',
      icon: PlayCircle,
      path: '/run-agent',
      description: 'Trigger autonomous remediation',
    },
  ];

  return (
    <aside className="w-64 h-screen bg-slate-950 border-r border-slate-800/80 flex flex-col justify-between select-none fixed left-0 top-0 z-40">
      {/* Top Section: Branding & Navigation */}
      <div className="flex flex-col flex-1 overflow-y-auto">
        {/* Brand Header */}
        <div className="p-6 pb-4 border-b border-slate-800/60 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shadow-md shadow-cyan-500/10">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-white tracking-tight flex items-center gap-1.5">
              DataGuard <span className="text-cyan-400 font-extrabold">AI</span>
            </h1>
            <p className="text-[10px] text-slate-400 font-mono tracking-wider uppercase">
              Lineage Healer v1.0
            </p>
          </div>
        </div>

        {/* System Health / DataHub Status Card */}
        <div className="mx-4 my-4 p-3 rounded-xl bg-slate-900/60 border border-slate-800/80">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-cyan-400" />
              DataHub Context
            </span>
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
          </div>
          <div className="space-y-1.5 text-[11px]">
            <div className="flex items-center justify-between text-slate-300">
              <span className="text-slate-500">Catalog Stream:</span>
              <span className="text-emerald-400 font-medium flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Connected
              </span>
            </div>
            <div className="flex items-center justify-between text-slate-300">
              <span className="text-slate-500">LangGraph Agent:</span>
              <span className="text-cyan-400 font-medium flex items-center gap-1">
                <Activity className="w-3 h-3" /> Ready
              </span>
            </div>
          </div>
        </div>

        {/* Primary Navigation Links */}
        <div className="px-3 py-2 space-y-1">
          <p className="px-3 text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">
            Main Menu
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `group relative flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 ${
                    isActive
                      ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-medium'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/80'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`w-4 h-4 transition-colors ${
                        isActive ? 'text-cyan-400' : 'text-slate-500 group-hover:text-slate-300'
                      }`}
                    />
                    <div className="flex-1">
                      <div className="text-xs font-medium leading-none">{item.label}</div>
                    </div>
                    {isActive && (
                      <ChevronRight className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </div>

        {/* External Systems & Admin Section */}
        <div className="px-3 py-2 mt-4 space-y-1 border-t border-slate-800/60 pt-4">
          <p className="px-3 text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">
            Documentation & Governance
          </p>

          <a
            href="http://127.0.0.1:8000/api/docs/swagger/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between px-3 py-2 rounded-lg text-xs text-slate-400 hover:text-slate-200 hover:bg-slate-900/80 transition-all group"
          >
            <span className="flex items-center gap-2">
              <Shield className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-400 transition-colors" />
              Swagger API Docs
            </span>
            <ExternalLink className="w-3 h-3 text-slate-600 group-hover:text-slate-400" />
          </a>

          <a
            href="http://127.0.0.1:8000/admin/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between px-3 py-2 rounded-lg text-xs text-slate-400 hover:text-slate-200 hover:bg-slate-900/80 transition-all group"
          >
            <span className="flex items-center gap-2">
              <Lock className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-400 transition-colors" />
              Django Admin Panel
            </span>
            <ExternalLink className="w-3 h-3 text-slate-600 group-hover:text-slate-400" />
          </a>
        </div>
      </div>

      {/* Footer Section: User Profile & Logout */}
      <div className="p-3 border-t border-slate-800/80 bg-slate-950">
        <div className="flex items-center justify-between p-2 rounded-lg bg-slate-900/50 border border-slate-800/60">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-semibold text-cyan-400 shrink-0">
              {user?.email ? user.email.charAt(0).toUpperCase() : 'DS'}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-medium text-slate-200 truncate">
                {user?.email || 'steward@dataguard.ai'}
              </p>
              <p className="text-[10px] text-slate-500 truncate capitalize">
                {user?.role || 'Data Steward (HITL)'}
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            title="Log out"
            className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};