import React, { useState } from 'react';
import { Play, StopCircle, Sparkles } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { SectionTitle } from '@/components/ui/section-title';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { DotsLoader } from '@/components/ui/loader';
import { EmptyState } from '@/components/common/EmptyState';
import { useStore } from '@/state/store';
import { useAgentRunner } from '@/hooks/useAgentRunner';
import { formatCurrency } from '@/utils/formatters';

const RunAgent = () => {
  const { selectedAgent, currentRun, isRunning } = useStore();
  const { executeDemo, cancel, reset } = useAgentRunner();
  const [input, setInput] = useState('');

  const handleRun = () => {
    if (selectedAgent) executeDemo({ agentType: selectedAgent.type as any, data: { query: input } });
  };

  if (!selectedAgent) {
    return (
      <div className="min-h-screen bg-background flex">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <Navbar />
          <main className="flex-1 p-6 flex items-center justify-center">
            <EmptyState icon={Sparkles} title="No Agent Selected" description="Please select an agent from the Agents page to run" actionLabel="Browse Agents" onAction={() => window.location.href = '/agents'} />
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="flex-1 p-6">
          <SectionTitle title={`Run ${selectedAgent.name}`} subtitle={selectedAgent.description} className="mb-8" />
          
          <div className="grid lg:grid-cols-2 gap-6">
            <Card variant="glass">
              <CardHeader><CardTitle>Input</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <textarea value={input} onChange={e => setInput(e.target.value)} placeholder="Describe what you'd like to analyze..." className="w-full h-32 p-4 rounded-lg bg-secondary border border-border text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary" />
                <div className="flex gap-3">
                  {isRunning ? (
                    <Button variant="destructive" onClick={cancel} leftIcon={<StopCircle className="w-4 h-4" />}>Stop</Button>
                  ) : (
                    <Button variant="gold" onClick={handleRun} leftIcon={<Play className="w-4 h-4" />}>Run Analysis</Button>
                  )}
                  <Button variant="outline" onClick={reset}>Reset</Button>
                </div>
              </CardContent>
            </Card>

            <Card variant="default">
              <CardHeader><CardTitle>Results</CardTitle></CardHeader>
              <CardContent>
                {isRunning ? (
                  <div className="flex flex-col items-center justify-center py-12"><DotsLoader /><p className="mt-4 text-muted-foreground">Analyzing your data...</p></div>
                ) : currentRun?.output ? (
                  <div className="space-y-6">
                    <p className="text-muted-foreground">{currentRun.output.summary}</p>
                    <div>
                      <h4 className="font-semibold mb-3">Recommendations</h4>
                      <div className="space-y-3">
                        {currentRun.output.recommendations.map(rec => (
                          <div key={rec.id} className="p-3 rounded-lg bg-secondary/50 border border-border">
                            <div className="flex justify-between items-start mb-1">
                              <span className="font-medium text-sm">{rec.title}</span>
                              {rec.potentialSavings && <span className="text-success text-sm">{formatCurrency(rec.potentialSavings)}/mo</span>}
                            </div>
                            <p className="text-xs text-muted-foreground">{rec.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-12">Run the agent to see results</p>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
};

export default RunAgent;
