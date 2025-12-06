import React from 'react';
import { Bell, Shield, Palette } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { SectionTitle } from '@/components/ui/section-title';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';

const settingsSections = [
  { icon: Bell, title: 'Notifications', description: 'Manage email and push notifications', action: 'Configure' },
  { icon: Shield, title: 'Privacy & Security', description: 'Password, 2FA, and data settings', action: 'Manage' },
  { icon: Palette, title: 'Appearance', description: 'Theme and display preferences', action: 'Customize' },
];

const Settings = () => (
  <div className="min-h-screen bg-background flex">
    <Sidebar />
    <div className="flex-1 flex flex-col">
      <Navbar />
      <main className="flex-1 p-6">
        <SectionTitle title="Settings" subtitle="Customize your WealthWise experience" className="mb-8" />
        <div className="space-y-4 max-w-2xl">
          {settingsSections.map((section, i) => (
            <Card key={i} variant="glass" hover="lift">
              <CardContent className="flex items-center justify-between py-6">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center"><section.icon className="w-5 h-5 text-primary" /></div>
                  <div><CardTitle className="text-base">{section.title}</CardTitle><CardDescription>{section.description}</CardDescription></div>
                </div>
                <Button variant="outline" size="sm">{section.action}</Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
    </div>
  </div>
);

export default Settings;
