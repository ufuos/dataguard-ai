import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/lib/theme";

export function ThemeToggle() {
  const { theme, toggle } = useTheme();

  return (
    <button
      onClick={toggle}
      aria-label="Toggle theme"
      className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition-all duration-300 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-slate-100"
    >
      {/* Icon Wrapper with a subtle rotation/scale animation effect based on theme */}
      <span className="transform transition-transform duration-500 ease-in-out">
        {theme === "dark" ? (
          <Sun className="h-[1.2rem] w-[1.2rem] text-amber-500" />
        ) : (
          <Moon className="h-[1.2rem] w-[1.2rem] text-indigo-600" />
        )}
      </span>
    </button>
  );
}