import * as React from "react";

// Standard mobile breakpoint for responsive layout orchestration
const MOBILE_BREAKPOINT = 768;

/**
 * Custom hook to detect mobile viewports based on a media query.
 * Optimized for omnimemory-ai to avoid layout thrashing during heavy UI renders.
 */
export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState<boolean>(() => {
    // Safe guard for SSR (Server-Side Rendering) frameworks like Next.js
    if (typeof window === "undefined") return false;
    return window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`).matches;
  });

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);
    
    // Use the event's match state directly to avoid recalculating window.innerWidth
    const onChange = (e: MediaQueryListEvent) => {
      setIsMobile(e.matches);
    };

    // Modern event listener setup
    mql.addEventListener("change", onChange);
    
    // Sync state on mount
    setIsMobile(mql.matches);

    return () => mql.removeEventListener("change", onChange);
  }, []);

  return isMobile;
}