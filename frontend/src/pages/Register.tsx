import { useState, useEffect } from "react";
import { AuthCard } from "@/components/auth/AuthCard";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { api } from "../lib/api";

export function Register() {
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Set page title on mount (replaces TanStack's head configuration)
  useEffect(() => {
    document.title = "Create account — OmniMemory";
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Sends registration details to your auth endpoint (adjust URL path if needed)
      await api.post("/auth/register", { name, email, password });
      
      toast.success("Workspace ready!");
      
      // Replaces TanStack's navigate() with native window navigation
      window.location.href = "/dashboard";
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || "Failed to create account. Please try again.";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Create your workspace"
      subtitle="Spin up an OmniMemory workspace in seconds."
      footer={
        <>
          Already have an account?{" "}
          <a href="/login" className="text-foreground underline-offset-4 hover:underline">
            Sign in
          </a>
        </>
      }
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="space-y-1.5">
          <Label htmlFor="name">Full name</Label>
          <Input 
            id="name" 
            required 
            placeholder="Ada Lovelace" 
            className="h-11 rounded-xl" 
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="email">Work email</Label>
          <Input 
            id="email" 
            type="email" 
            required 
            placeholder="ada@company.com" 
            className="h-11 rounded-xl" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <Input 
            id="password" 
            type="password" 
            required 
            placeholder="At least 12 characters" 
            className="h-11 rounded-xl" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <Button type="submit" variant="hero" className="h-11 w-full rounded-xl" disabled={loading}>
          {loading ? "Creating…" : "Create workspace"}
        </Button>
        <p className="text-center text-xs text-muted-foreground">
          By signing up you agree to our Terms and Privacy Policy.
        </p>
      </form>
    </AuthCard>
  );
}