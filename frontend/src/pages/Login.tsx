import { useState } from "react";
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { loginUser } from '../state/userSlice';
import { AppDispatch, RootState } from '../state/store';
import { AuthCard } from "@/components/auth/AuthCard";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function Login() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  // Pulling loading/error state directly from your Redux user slice
  const { loading, error } = useSelector((state: RootState) => state.user);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    try {
      // Dispatches the login action and waits for it to resolve/reject
      await dispatch(loginUser({ email, password })).unwrap();
      
      toast.success("Signed in successfully!");
      navigate("/dashboard");
    } catch (err: any) {
      toast.error(err?.message || "Failed to sign in. Please try again.");
    }
  };

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Sign in to your OmniMemory workspace."
      footer={
        <>
          Don't have an account?{" "}
          <a href="/register" className="text-foreground underline-offset-4 hover:underline">
            Create one
          </a>
        </>
      }
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input 
            id="email" 
            name="email"
            type="email" 
            required 
            placeholder="you@company.com" 
            className="h-11 rounded-xl" 
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <Input 
            id="password" 
            name="password"
            type="password" 
            required 
            placeholder="••••••••" 
            className="h-11 rounded-xl" 
          />
        </div>
        
        {error && (
          <p className="text-xs text-destructive font-medium">{error}</p>
        )}

        <Button type="submit" variant="hero" className="h-11 w-full rounded-xl" disabled={loading}>
          {loading ? "Signing in…" : "Sign in"}
        </Button>
        <div className="relative my-4 text-center text-xs text-muted-foreground">
          <span className="absolute inset-y-1/2 left-0 h-px w-full bg-border" />
          <span className="relative bg-transparent px-2">or continue with</span>
        </div>
        <Button type="button" variant="glass" className="h-11 w-full rounded-xl">
          Continue with Google
        </Button>
      </form>
    </AuthCard>
  );
}