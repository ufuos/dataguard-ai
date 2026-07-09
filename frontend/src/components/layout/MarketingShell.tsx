import { Link, NavLink } from "react-router-dom";
import { type ReactNode } from "react";
import { Logo } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/brand/ThemeToggle";
import { Aurora } from "@/components/brand/Aurora";
import { Button } from "@/components/ui/button";

const nav = [
  { to: "/features", label: "Features" },
  { to: "/pricing", label: "Pricing" },
  { to: "/docs", label: "Docs" },
] as const;

export function MarketingShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen bg-background font-sans antialiased selection:bg-primary/10 selection:text-primary">
      {/* Background Effect */}
      <Aurora />

      {/* Header */}
      <header className="sticky top-0 z-40 px-3 pt-3 sm:px-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between rounded-2xl border border-border/40 bg-background/60 px-4 py-2.5 shadow-sm backdrop-blur-md transition-all duration-300">
          
          {/* Logo Link */}
          <Link to="/" className="transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-lg">
            <Logo />
          </Link>

          {/* Navigation Links */}
          <nav className="hidden items-center gap-1 md:flex">
            {nav.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                className={({ isActive }) =>
                  `rounded-full px-3 py-1.5 text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    isActive
                      ? "bg-accent/50 text-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-accent/30 hover:text-foreground"
                  }`
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>

          {/* Action Actions */}
          <div className="flex items-center gap-2">
            <ThemeToggle />
            
            <Link to="/login" className="hidden sm:inline-flex focus-visible:outline-none">
              <Button variant="ghost" size="sm" className="font-medium">
                Sign in
              </Button>
            </Link>
            
            <Link to="/register" className="focus-visible:outline-none">
              <Button variant="hero" size="sm" className="shadow-sm hover:shadow transition-shadow">
                Get started
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10">{children}</main>

      {/* Footer */}
      <footer className="mt-32 border-t border-border/40 bg-muted/20 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-10 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="text-xs tracking-wide">© {new Date().getFullYear()} OmniMemory Inc.</span>
          </div>
          <div className="flex gap-5 font-medium">
            <Link to="/docs" className="transition-colors hover:text-foreground">Docs</Link>
            <Link to="/pricing" className="transition-colors hover:text-foreground">Pricing</Link>
            <Link to="/features" className="transition-colors hover:text-foreground">Features</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}