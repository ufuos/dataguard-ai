import { Link } from "react-router-dom";
import { type ReactNode } from "react";
import { Logo } from "@/components/brand/Logo";
import { Aurora } from "@/components/brand/Aurora";

export function AuthCard({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div className="relative grid min-h-screen place-items-center bg-slate-950 px-4 py-10 overflow-hidden">
      {/* Background aurora element */}
      <Aurora />
      
      <div className="relative z-10 w-full max-w-md">
        {/* Logo Link wrapper */}
        <Link to="/" className="mb-8 flex justify-center transition-transform hover:scale-[1.02] active:scale-[0.98]">
          <Logo />
        </Link>
        
        {/* Card Body - Styled with native Tailwind backdrop blur and subtle borders */}
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-xl p-8 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
          <h1 className="text-2xl font-semibold tracking-tight text-white font-sans">
            {title}
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            {subtitle}
          </p>
          <div className="mt-6">
            {children}
          </div>
        </div>
        
        {/* Footer section */}
        <p className="mt-6 text-center text-sm text-slate-400">
          {footer}
        </p>
      </div>
    </div>
  );
}