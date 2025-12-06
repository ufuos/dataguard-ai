import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bot, TrendingUp, Shield, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { SectionTitle } from '@/components/ui/section-title';
import { Footer } from '@/components/layout/Footer';
import { ROUTES } from '@/utils/constants';
import aiAgentImage from '@/assets/welcome/ai_agent_welcome.png';

const features = [
  { icon: Bot, title: 'AI-Powered Insights', description: 'Get personalized financial advice from intelligent agents' },
  { icon: TrendingUp, title: 'Smart Investments', description: 'Optimize your portfolio with data-driven recommendations' },
  { icon: Shield, title: 'Secure & Private', description: 'Your financial data is encrypted and protected' },
  { icon: Sparkles, title: 'Real-time Analysis', description: 'Instant analysis of your spending and savings patterns' },
];

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-gold-light/5" />
        <div className="container mx-auto px-6 py-20 lg:py-32">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8 animate-fade-in">
              <SectionTitle
                badge="AI Finance Advisor"
                title="Take Control of Your Financial Future"
                highlight="Financial"
                subtitle="WealthWise uses advanced AI agents to analyze your finances, provide personalized insights, and help you make smarter money decisions."
                size="hero"
              />
              <div className="flex flex-wrap gap-4">
                <Link to={ROUTES.REGISTER}>
                  <Button variant="gold" size="lg" rightIcon={<ArrowRight className="w-5 h-5" />}>Get Started Free</Button>
                </Link>
                <Link to={ROUTES.LOGIN}>
                  <Button variant="outline" size="lg">Sign In</Button>
                </Link>
              </div>
              <div className="flex items-center gap-6 pt-4">
                <div className="flex -space-x-2">
                  {[1,2,3,4].map(i => <div key={i} className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/60 to-gold-light/60 border-2 border-background" />)}
                </div>
                <p className="text-sm text-muted-foreground"><span className="font-semibold text-foreground">10,000+</span> users trust WealthWise</p>
              </div>
            </div>
            <div className="relative animate-fade-in-up" style={{ animationDelay: '200ms' }}>
              <div className="absolute -inset-4 bg-gradient-to-r from-primary/20 to-gold-light/20 blur-3xl rounded-full" />
              <img src={aiAgentImage} alt="AI Financial Advisor" className="relative rounded-2xl shadow-2xl border border-border/50" />
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-card/30">
        <div className="container mx-auto px-6">
          <SectionTitle title="Powerful Features" subtitle="Everything you need to manage your finances intelligently" align="center" className="mb-12" decorated />
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, i) => (
              <Card key={i} variant="glass" hover="lift" className="animate-fade-in" style={{ animationDelay: `${i * 100}ms` }}>
                <CardContent className="pt-6">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                    <feature.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-semibold font-serif mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="container mx-auto px-6 text-center">
          <Card variant="gradient" className="p-12">
            <h2 className="text-3xl md:text-4xl font-serif font-semibold mb-4">Ready to Transform Your Finances?</h2>
            <p className="text-muted-foreground mb-8 max-w-xl mx-auto">Join thousands of users who are already making smarter financial decisions with WealthWise.</p>
            <Link to={ROUTES.REGISTER}><Button variant="gold" size="xl">Start Your Free Trial</Button></Link>
          </Card>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
