/**
 * Sidebar Component
 * Main navigation sidebar with links and agent shortcuts
 */

import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Bot,
  Play,
  User,
  Settings,
  ChevronLeft,
  Wallet,
  TrendingUp,
  PiggyBank,
  CreditCard,
  Calculator,
  Home,
} from 'lucide-react';
import { useStore } from '@/state/store';
import { ROUTES, AGENT_TYPES } from '@/utils/constants';
import { cn } from '@/lib/utils';

interface NavItem {
  label: string;
  icon: React.ElementType;
  path: string;
  badge?: number;
}

const mainNavItems: NavItem[] = [
  { label: 'Home', icon: Home, path: ROUTES.HOME },
  { label: 'Dashboard', icon: LayoutDashboard, path: ROUTES.DASHBOARD },
  { label: 'AI Agents', icon: Bot, path: ROUTES.AGENTS },
  { label: 'Run Agent', icon: Play, path: ROUTES.RUN_AGENT },
];

const agentShortcuts = [
  { label: 'Budget Analyzer', icon: Wallet, type: AGENT_TYPES.BUDGET_ANALYZER },
  { label: 'Investment Advisor', icon: TrendingUp, type: AGENT_TYPES.INVESTMENT_ADVISOR },
  { label: 'Savings Planner', icon: PiggyBank, type: AGENT_TYPES.SAVINGS_PLANNER },
  { label: 'Debt Manager', icon: CreditCard, type: AGENT_TYPES.DEBT_MANAGER },
  { label: 'Tax Optimizer', icon: Calculator, type: AGENT_TYPES.TAX_OPTIMIZER },
];

const bottomNavItems: NavItem[] = [
  { label: 'Profile', icon: User, path: ROUTES.PROFILE },
  { label: 'Settings', icon: Settings, path: ROUTES.SETTINGS },
];

export const Sidebar: React.FC = () => {
  const location = useLocation();
  const { sidebarOpen, setSidebarOpen, selectAgent, agents } = useStore();

  const handleAgentClick = (type: string) => {
    const agent = agents.find((a) => a.type === type);
    if (agent) {
      selectAgent(agent);
    }
  };

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed lg:sticky top-0 left-0 z-50 lg:z-30 h-screen w-64 bg-sidebar border-r border-sidebar-border transition-transform duration-300',
          'flex flex-col',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between h-16 px-4 border-b border-sidebar-border">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-gold-light flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">W</span>
            </div>
            <span className="font-serif font-semibold text-sidebar-foreground">
              WealthWise
            </span>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 rounded-lg hover:bg-sidebar-accent transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-sidebar-foreground" />
          </button>
        </div>

        {/* Main navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-3">
          <div className="space-y-1">
            {mainNavItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
                    isActive
                      ? 'bg-sidebar-accent text-sidebar-primary'
                      : 'text-sidebar-foreground hover:bg-sidebar-accent/50'
                  )
                }
              >
                <item.icon className="w-5 h-5" />
                {item.label}
                {item.badge && (
                  <span className="ml-auto px-2 py-0.5 rounded-full text-xs bg-primary text-primary-foreground">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            ))}
          </div>

          {/* Agent shortcuts */}
          <div className="mt-8">
            <h3 className="px-3 mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Quick Access
            </h3>
            <div className="space-y-1">
              {agentShortcuts.map((agent) => (
                <button
                  key={agent.type}
                  onClick={() => handleAgentClick(agent.type)}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-sidebar-foreground hover:bg-sidebar-accent/50 transition-all text-left"
                >
                  <agent.icon className="w-4 h-4 text-primary" />
                  {agent.label}
                </button>
              ))}
            </div>
          </div>
        </nav>

        {/* Bottom navigation */}
        <div className="p-3 border-t border-sidebar-border">
          <div className="space-y-1">
            {bottomNavItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
                    isActive
                      ? 'bg-sidebar-accent text-sidebar-primary'
                      : 'text-sidebar-foreground hover:bg-sidebar-accent/50'
                  )
                }
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </NavLink>
            ))}
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
