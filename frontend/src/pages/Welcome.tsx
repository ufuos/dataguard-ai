import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SectionTitle } from '@/components/ui/section-title';
import { ROUTES } from '@/utils/constants';
import aiAgentImage from '@/assets/welcome/ai_agent_welcome.png';

const Welcome = () => (
  <div className="min-h-screen bg-background flex items-center justify-center p-6">
    <div className="max-w-4xl text-center space-y-8 animate-fade-in">
      <img src={aiAgentImage} alt="AI Advisor" className="w-64 h-auto mx-auto rounded-2xl shadow-xl" />
      <SectionTitle title="Welcome to WealthWise" subtitle="Your AI-powered personal finance advisor is ready to help you achieve your financial goals." size="xl" align="center" />
      <div className="flex justify-center gap-4">
        <Link to={ROUTES.DASHBOARD}><Button variant="gold" size="lg" rightIcon={<ArrowRight />}>Go to Dashboard</Button></Link>
        <Link to={ROUTES.AGENTS}><Button variant="outline" size="lg">Explore Agents</Button></Link>
      </div>
    </div>
  </div>
);

export default Welcome;
