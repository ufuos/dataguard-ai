import React from 'react';
import { 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  Database, 
  TrendingUp, 
  TrendingDown, 
  ShieldAlert,
  Activity
} from 'lucide-react';
import { Card } from '../common/Card';

export interface IncidentMetrics {
  totalIncidents: number;
  activeIncidents: number;
  awaitingApproval: number;
  resolvedIncidents: number;
  avgResolutionTimeMinutes: number;
  datahubSyncStatus: 'connected' | 'syncing' | 'error';
  weeklyTrendPercent: number;
}

interface MetricsOverviewProps {
  metrics?: IncidentMetrics;
  isLoading?: boolean;
}

const defaultMetrics: IncidentMetrics = {
  totalIncidents: 42,
  activeIncidents: 3,
  awaitingApproval: 2,
  resolvedIncidents: 37,
  avgResolutionTimeMinutes: 4.2,
  datahubSyncStatus: 'connected',
  weeklyTrendPercent: -14.5, // Negative is good for incidents
};

export const MetricsOverview: React.FC<MetricsOverviewProps> = ({
  metrics = defaultMetrics,
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="h-32 bg-slate-900/60 border border-slate-800 rounded-xl animate-pulse p-5 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <div className="w-24 h-4 bg-slate-800 rounded" />
              <div className="w-8 h-8 bg-slate-800 rounded-lg" />
            </div>
            <div className="w-16 h-8 bg-slate-800 rounded" />
          </div>
        ))}
      </div>
    );
  }

  const cards = [
    {
      title: 'Active Schema Drifts',
      value: metrics.activeIncidents,
      subtitle: `${metrics.totalIncidents} total logged`,
      icon: ShieldAlert,
      iconColor: 'text-rose-400',
      iconBg: 'bg-rose-500/10 border-rose-500/20',
      badge: {
        label: `${Math.abs(metrics.weeklyTrendPercent)}% vs last week`,
        isPositive: metrics.weeklyTrendPercent <= 0, // Decrease in incidents is positive
      },
    },
    {
      title: 'Awaiting HITL Approval',
      value: metrics.awaitingApproval,
      subtitle: 'Requires Data Steward review',
      icon: Clock,
      iconColor: 'text-amber-400',
      iconBg: 'bg-amber-500/10 border-amber-500/20',
      statusPulse: metrics.awaitingApproval > 0,
    },
    {
      title: 'Autonomously Healed',
      value: metrics.resolvedIncidents,
      subtitle: `Avg. time: ${metrics.avgResolutionTimeMinutes}m`,
      icon: CheckCircle2,
      iconColor: 'text-emerald-400',
      iconBg: 'bg-emerald-500/10 border-emerald-500/20',
      badge: {
        label: `${Math.round((metrics.resolvedIncidents / (metrics.totalIncidents || 1)) * 100)}% resolution rate`,
        isPositive: true,
      },
    },
    {
      title: 'DataHub Lineage Status',
      value: metrics.datahubSyncStatus === 'connected' ? 'Active' : 'Degraded',
      subtitle: 'Metadata catalog linked',
      icon: Database,
      iconColor: 'text-cyan-400',
      iconBg: 'bg-cyan-500/10 border-cyan-500/20',
      customIndicator: (
        <span className="flex items-center gap-1.5 text-xs font-medium text-cyan-400 bg-cyan-500/10 px-2.5 py-1 rounded-full border border-cyan-500/20">
          <Activity className="w-3.5 h-3.5 animate-pulse" />
          Live Catalog
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-100 flex items-center gap-2">
          <span>Operational Health & Metrics</span>
        </h2>
        <span className="text-xs text-slate-400">
          Updated just now
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <Card
              key={idx}
              className="relative overflow-hidden bg-slate-900/80 border-slate-800 hover:border-slate-700/80 transition-all p-5"
            >
              <div className="flex items-start justify-between">
                <span className="text-xs font-medium text-slate-400">
                  {card.title}
                </span>
                <div
                  className={`p-2 rounded-xl border ${card.iconBg} ${card.iconColor} shrink-0`}
                >
                  <Icon className="w-5 h-5" />
                </div>
              </div>

              <div className="mt-4 flex items-baseline justify-between">
                <span className="text-2xl font-bold tracking-tight text-white">
                  {card.value}
                </span>

                {card.badge && (
                  <span
                    className={`flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-md border ${
                      card.badge.isPositive
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                    }`}
                  >
                    {card.badge.isPositive ? (
                      <TrendingDown className="w-3 h-3" />
                    ) : (
                      <TrendingUp className="w-3 h-3" />
                    )}
                    {card.badge.label}
                  </span>
                )}

                {card.statusPulse && (
                  <span className="flex items-center gap-1.5 text-xs font-medium text-amber-400 bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/20">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
                    Pending Action
                  </span>
                )}

                {card.customIndicator && card.customIndicator}
              </div>

              <div className="mt-2 text-xs text-slate-400">
                {card.subtitle}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};