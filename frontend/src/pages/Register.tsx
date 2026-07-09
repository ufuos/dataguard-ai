import { useState } from "react";
import { AuthCard } from "@/components/auth/AuthCard";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function Register() {
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    setTimeout(() => {
      toast.success("Workspace ready");
      // Standard browser navigation replacing TanStack's navigate()
      window.location.href = "/dashboard";
    }, 700);
  };

  return (
    <AuthCard
      title="Create your workspace"
      subtitle="Spin up an OmniMemory workspace in seconds."
      footer={
        <>
          Already have an account?{" "}
          <a 
            href="/login" 
            className="text-foreground font-medium underline-offset-4 hover:underline transition-colors"
          >
            Sign in
          </a>
        </>
      }
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="space-y-1.5">
          <Label htmlFor="name" className="text-sm font-medium text-foreground">
            Full name
          </Label>
          <Input 
            id="name" 
            required 
            placeholder="Ada Lovelace" 
            className="h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" 
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="email" className="text-sm font-medium text-foreground">
            Work email
          </Label>
          <Input 
            id="email" 
            type="email" 
            required 
            placeholder="ada@company.com" 
            className="h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" 
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password" className="text-sm font-medium text-foreground">
            Password
          </Label>
          <Input 
            id="password" 
            type="password" 
            required 
            placeholder="At least 12 characters" 
            className="h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" 
          />
        </div>

        <Button 
          type="submit" 
          variant="hero" 
          className="h-11 w-full rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed" 
          disabled={loading}
        >
          {loading ? "Creating…" : "Create workspace"}
        </Button>

        <p className="text-center text-xs text-muted-foreground leading-relaxed">
          By signing up you agree to our{" "}
          <a href="/terms" className="underline underline-offset-2 hover:text-foreground">Terms</a>
          {" "}and{" "}
          <a href="/privacy" className="underline underline-offset-2 hover:text-foreground">Privacy Policy</a>.
        </p>
      </form>
    </AuthCard>
  );
}