import React from 'react';
import { TrendingUp, TrendingDown, DollarSign, PiggyBank, CreditCard, Target } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { SectionTitle } from '@/components/ui/section-title';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { formatCurrency, formatPercentage } from '@/utils/formatters';
import { getGreeting } from '@/utils/helpers';
import { useStore } from '@/state/store';

const stats = [
  { label: 'Net Worth', value: 125430, change: 12.5, icon: DollarSign, trend: 'up' },
  { label: 'Monthly Savings', value: 2340, change: 8.2, icon: PiggyBank, trend: 'up' },
  { label: 'Total Debt', value: 15600, change: -5.3, icon: CreditCard, trend: 'down' },
  { label: 'Goals Progress', value: 67, change: 15, icon: Target, trend: 'up', isPercent: true },
];

const Dashboard = () => {
  const { user, sidebarOpen } = useStore();
  const greeting = getGreeting();

  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="flex-1 p-6">
          <SectionTitle title={`${greeting}, ${user?.name || 'User'}`} subtitle="Here's your financial overview" className="mb-8" />
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats.map((stat, i) => (
              <Card key={i} variant="glass" hover="glow" className="animate-fade-in" style={{ animationDelay: `${i * 100}ms` }}>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">{stat.label}</p>
                      <p className="text-2xl font-bold font-serif">{stat.isPercent ? `${stat.value}%` : formatCurrency(stat.value)}</p>
                    </div>
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center"><stat.icon className="w-5 h-5 text-primary" /></div>
                  </div>
                  <div className={`flex items-center gap-1 mt-3 text-sm ${stat.trend === 'up' ? 'text-success' : 'text-destructive'}`}>
                    {stat.trend === 'up' ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                    <span>{formatPercentage(stat.change)}</span>
                    <span className="text-muted-foreground ml-1">vs last month</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <Card variant="default">
              <CardHeader><CardTitle>Recent Transactions</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {['Grocery Store', 'Electric Bill', 'Salary Deposit', 'Netflix'].map((item, i) => (
                    <div key={i} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                      <span className="text-sm">{item}</span>
                      <span className={`text-sm font-medium ${i === 2 ? 'text-success' : 'text-foreground'}`}>{i === 2 ? '+$4,500' : `-$${(Math.random() * 100 + 20).toFixed(2)}`}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            <Card variant="default">
              <CardHeader><CardTitle>AI Recommendations</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {['Reduce dining expenses by 15%', 'Consider index fund investment', 'Review subscription services'].map((rec, i) => (
                    <div key={i} className="flex items-start gap-3 py-2">
                      <div className="w-2 h-2 rounded-full bg-primary mt-2" />
                      <p className="text-sm text-muted-foreground">{rec}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
