import React, { type ReactNode } from "react";
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { logoutUser } from '../../state/userSlice';
import { AppDispatch } from '../../state/store';
import {
  LayoutDashboard,
  MessagesSquare,
  Clock4,
  User,
  Settings as SettingsIcon,
  BarChart3,
  BookOpen,
  Search,
  Bell,
  LogOut,
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/brand/ThemeToggle";
import { Aurora } from "@/components/brand/Aurora";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const nav = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/chat", label: "AI Chat", icon: MessagesSquare },
  { to: "/memory", label: "Memory Timeline", icon: Clock4 },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/docs", label: "Documentation", icon: BookOpen },
] as const;

const secondary = [
  { to: "/profile", label: "Profile", icon: User },
  { to: "/settings", label: "Settings", icon: SettingsIcon },
] as const;

interface AppShellProps {
  children: ReactNode;
  title?: string;
  currentPath?: string; // Replaced TanStack's useRouterState with a direct prop
}

export function AppShell({ children, title, currentPath = "/" }: AppShellProps) {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  const handleLogout = async () => {
    try {
      await dispatch(logoutUser()).unwrap();
      navigate('/login');
    } catch (error) {
      console.error("Failed to log out:", error);
    }
  };

  return (
    <div className="relative min-h-screen font-sans antialiased text-foreground bg-background">
      <Aurora />
      <div className="flex min-h-screen">
        {/* Sidebar Container */}
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-border/40 bg-background/60 backdrop-blur-xl lg:flex lg:flex-col">
          <div className="flex h-16 items-center px-5">
            <Logo />
          </div>
          
          {/* Main Navigation */}
          <nav className="flex-1 space-y-1 px-3">
            {nav.map((n) => {
              const active = currentPath === n.to || currentPath.startsWith(n.to + "/");
              return (
                <a
                  key={n.to}
                  href={n.to}
                  className={cn(
                    "group relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-all duration-200",
                    active 
                      ? "bg-primary/10 text-foreground font-medium" 
                      : "text-muted-foreground hover:bg-accent/20 hover:text-foreground",
                  )}
                >
                  {active && (
                    <span className="absolute inset-y-1.5 left-0 w-0.5 rounded-r-full bg-[ some-brand-gradient-fallback ] [background:var(--gradient-brand)]" />
                  )}
                  <n.icon className={cn("h-4 w-4 transition-colors", active ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} />
                  {n.label}
                </a>
              );
            })}
            
            <div className="my-4 h-px bg-border/50" />
            
            {/* Secondary Navigation */}
            {secondary.map((n) => {
              const active = currentPath === n.to;
              return (
                <a 
                  key={n.to} 
                  href={n.to}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-all duration-200",
                    active 
                      ? "bg-primary/10 text-foreground font-medium" 
                      : "text-muted-foreground hover:bg-accent/20 hover:text-foreground",
                  )}
                >
                  <n.icon className={cn("h-4 w-4", active ? "text-primary" : "text-muted-foreground")} /> 
                  {n.label}
                </a>
              );
            })}
          </nav>
          
          {/* Upgrade Card (PostCSS-friendly Backdrop styles) */}
          <div className="m-3 rounded-2xl border border-border/40 bg-background/40 backdrop-blur-md p-4 shadow-sm">
            <p className="text-xs font-medium tracking-wide text-foreground">Memory usage</p>
            <p className="mt-1 text-xs text-muted-foreground">68% of 10k vectors</p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
              <div className="h-full w-[68%] bg-[var(--gradient-brand)] transition-all duration-500 ease-out" />
            </div>
            <a href="/pricing" className="block mt-3">
              <Button variant="outline" size="sm" className="w-full bg-background/50 backdrop-blur-sm hover:bg-accent">
                Upgrade
              </Button>
            </a>
          </div>
        </aside>

        {/* Content Wrapper */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Main Top Header */}
          <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border/40 bg-background/60 backdrop-blur-md px-4 lg:px-8">
            <div className="flex-1">
              {title ? (
                <h1 className="text-lg font-semibold tracking-tight">{title}</h1>
              ) : (
                <div className="relative max-w-md">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input placeholder="Search memories, chats, insights…" className="h-9 rounded-full pl-9 focus-visible:ring-primary" />
                </div>
              )}
            </div>
            
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Button variant="ghost" size="icon" className="rounded-full hover:bg-accent/50">
                <Bell className="h-4 w-4" />
              </Button>
              <Avatar className="h-9 w-9 ring-2 ring-primary/20 transition-all hover:ring-primary/40">
                <AvatarFallback className="text-xs font-semibold">OM</AvatarFallback>
              </Avatar>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={handleLogout} 
                className="rounded-full hover:bg-destructive/10 hover:text-destructive"
                title="Log Out"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </header>

          {/* Main App Content */}
          <main className="flex-1 px-4 py-6 lg:px-8 lg:py-8 transition-all duration-300">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}