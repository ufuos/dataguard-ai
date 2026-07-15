import { NavLink as RouterNavLink, NavLinkProps } from "react-router-dom";
import { forwardRef } from "react";
import { cn } from "@/lib/utils";

interface NavLinkCompatProps extends Omit<NavLinkProps, "className"> {
  className?: string;
  activeClassName?: string;
  pendingClassName?: string;
}

const NavLink = forwardRef<HTMLAnchorElement, NavLinkCompatProps>(
  ({ className, activeClassName, pendingClassName, to, ...props }, ref) => {
    return (
      <RouterNavLink
        ref={ref}
        to={to}
        className={({ isActive, isPending }) =>
          cn(
            // Base omnimemory structural & interactive layout styling
            "flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ease-in-out",
            "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 backdrop-blur-sm",
            
            // Custom fallback styling or explicit dynamic styles injected from parent layout
            className, 
            
            // Active State: Simulates a highlighted/recalled memory node
            isActive && cn(
              "text-cyan-400 bg-cyan-950/40 border border-cyan-500/30 shadow-[0_0_12px_rgba(34,211,238,0.15)] font-semibold",
              activeClassName
            ), 
            
            // Pending State: Pulse animation indicating data/memory processing/indexing
            isPending && cn(
              "animate-pulse text-amber-400 bg-amber-950/20",
              pendingClassName
            )
          )
        }
        {...props}
      />
    );
  },
);

NavLink.displayName = "NavLink";

export { NavLink };