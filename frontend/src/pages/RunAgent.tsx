import React from 'react';
import { Sparkles } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { AgentRunner } from '../components/Agents/AgentRunner';
import { SectionTitle } from '@/components/ui/section-title';
import { EmptyState } from '@/components/common/EmptyState';
import { useStore } from '@/state/store';

const RunAgent = () => {
  const { selectedAgent } = useStore();

  if (!selectedAgent) {
    return (
      <AppShell>
        <div className="flex-1 p-6 flex items-center justify-center min-h-[80vh]">
          <EmptyState 
            icon={Sparkles} 
            title="No Agent Selected" 
            description="Please select an agent from the Agents page to run" 
            actionLabel="Browse Agents" 
            onAction={() => window.location.href = '/agents'} 
          />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="p-6">
        <SectionTitle 
          title={`Run ${selectedAgent.name}`} 
          subtitle={selectedAgent.description} 
          className="mb-8" 
        />
        
        {/* Render the specialized AgentRunner UI directly */}
        <AgentRunner agent={selectedAgent} />
      </div>
    </AppShell>
  );
};

export default RunAgent;