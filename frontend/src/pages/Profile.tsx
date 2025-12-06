import React from 'react';
import { User, Mail, Calendar } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { SectionTitle } from '@/components/ui/section-title';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { useStore } from '@/state/store';
import { getInitials } from '@/utils/helpers';

const Profile = () => {
  const { user } = useStore();
  const mockUser = user || { name: 'Demo User', email: 'demo@wealthwise.ai', createdAt: '2024-01-15' };

  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="flex-1 p-6">
          <SectionTitle title="Profile" subtitle="Manage your account information" className="mb-8" />
          <Card variant="glass" className="max-w-2xl">
            <CardHeader>
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-gold-light flex items-center justify-center text-2xl font-bold text-primary-foreground">{getInitials(mockUser.name)}</div>
                <div><CardTitle className="text-2xl">{mockUser.name}</CardTitle><p className="text-muted-foreground">{mockUser.email}</p></div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary"><User className="w-5 h-5 text-muted-foreground" /><div><p className="text-xs text-muted-foreground">Full Name</p><p className="font-medium">{mockUser.name}</p></div></div>
              <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary"><Mail className="w-5 h-5 text-muted-foreground" /><div><p className="text-xs text-muted-foreground">Email</p><p className="font-medium">{mockUser.email}</p></div></div>
              <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary"><Calendar className="w-5 h-5 text-muted-foreground" /><div><p className="text-xs text-muted-foreground">Member Since</p><p className="font-medium">{mockUser.createdAt}</p></div></div>
              <Button variant="outline" className="mt-4">Edit Profile</Button>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
};

export default Profile;
