import React from 'react';
import { Link } from 'react-router-dom';
import { Wallet, TrendingUp, PiggyBank, CreditCard, Calculator, Building } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { SectionTitle } from '@/components/ui/section-title';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { useStore } from '@/state/store';
import { ROUTES, AGENT_TYPES } from '@/utils/constants';

const agentsList = [
  { type: AGENT_TYPES.BUDGET_ANALYZER, name: 'Budget Analyzer', description: 'Analyze spending patterns and create optimal budgets', icon: Wallet },
  { type: AGENT_TYPES.INVESTMENT_ADVISOR, name: 'Investment Advisor', description: 'Get personalized investment recommendations', icon: TrendingUp },
  { type: AGENT_TYPES.SAVINGS_PLANNER, name: 'Savings Planner', description: 'Plan and optimize your savings strategy', icon: PiggyBank },
  { type: AGENT_TYPES.DEBT_MANAGER, name: 'Debt Manager', description: 'Manage and reduce debt efficiently', icon: CreditCard },
  { type: AGENT_TYPES.TAX_OPTIMIZER, name: 'Tax Optimizer', description: 'Minimize tax burden legally', icon: Calculator },
  { type: AGENT_TYPES.RETIREMENT_PLANNER, name: 'Retirement Planner', description: 'Plan for a secure retirement', icon: Building },
];

const Agents = () => {
  const { selectAgent, setAgents } = useStore();

  const handleSelectAgent = (agent: typeof agentsList[0]) => {
    selectAgent({ id: agent.type, type: agent.type, name: agent.name, description: agent.description, icon: agent.type, isActive: true, config: {} });
  };

  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="flex-1 p-6">
          <SectionTitle title="AI Agents" subtitle="Choose an agent to analyze your finances" className="mb-8" decorated />
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {agentsList.map((agent, i) => (
              <Card key={agent.type} variant="glass" hover="lift" className="animate-fade-in cursor-pointer" style={{ animationDelay: `${i * 50}ms` }} onClick={() => handleSelectAgent(agent)}>
                <CardHeader>
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-3"><agent.icon className="w-6 h-6 text-primary" /></div>
                  <CardTitle className="text-lg">{agent.name}</CardTitle>
                  <CardDescription>{agent.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Link to={ROUTES.RUN_AGENT} onClick={() => handleSelectAgent(agent)}><Button variant="outline" className="w-full">Run Agent</Button></Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Agents;
