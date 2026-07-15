import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from '@/assets/logo.png'; 
import { AuthCard } from "@/components/auth/AuthCard";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function Login() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  // Replaces the TanStack head() meta config
  useEffect(() => {
    document.title = "Sign in — OmniMemory";
  }, []);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    
    setTimeout(() => {
      toast.success("Signed in successfully");
      navigate("/dashboard");
    }, 600);
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        <AuthCard
          title="Welcome back"
          subtitle="Sign in to your OmniMemory workspace."
          footer={
            <span className="text-sm text-muted-foreground">
              Don't have an account?{" "}
              <Link 
                to="/register" 
                className="font-medium text-primary underline-offset-4 hover:underline transition-colors"
              >
                Create one
              </Link>
            </span>
          }
        >
          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-sm font-medium text-foreground">
                Email
              </Label>
              <Input 
                id="email" 
                type="email" 
                required 
                placeholder="you@company.com" 
                className="h-11 rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" 
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-sm font-medium text-foreground">
                  Password
                </Label>
              </div>
              <Input 
                id="password" 
                type="password" 
                required 
                placeholder="••••••••" 
                className="h-11 rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" 
              />
            </div>

            <Button 
              type="submit" 
              variant="hero" 
              className="mt-2 h-11 w-full rounded-xl font-medium shadow-sm transition-all duration-200 hover:opacity-90 disabled:opacity-50" 
              disabled={loading}
            >
              {loading ? "Signing in…" : "Sign in"}
            </Button>

            <div className="relative my-6 flex items-center justify-center text-xs uppercase">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border" />
              </div>
              <span className="relative bg-background px-3 text-muted-foreground">
                or continue with
              </span>
            </div>

            <Button 
              type="button" 
              variant="glass" 
              className="h-11 w-full rounded-xl border border-input font-medium backdrop-blur-sm transition-all duration-200 hover:bg-muted/50"
            >
              Continue with Google
            </Button>
          </form>
        </AuthCard>
      </div>
    </div>
  );
}