export function Logo({ className, showText = true }: { className?: string; showText?: boolean }) {
  return (
    <div className={`flex items-center gap-2.5 ${className || ""}`}>
      {/* Container with a native Tailwind gradient and shadow */}
      <div className="relative grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 shadow-lg shadow-indigo-500/20">
        
        {/* Backdrop overlay */}
        <div className="absolute inset-[3px] rounded-md bg-white/80 dark:bg-zinc-950/80 backdrop-blur" />
        
        {/* SVG Icon */}
        <svg 
          viewBox="0 0 24 24" 
          className="relative h-4 w-4 text-zinc-900 dark:text-zinc-50" 
          fill="none" 
          stroke="currentColor" 
          strokeWidth="2.2"
        >
          <circle cx="12" cy="12" r="2.2" />
          <circle cx="5" cy="6" r="1.4" />
          <circle cx="19" cy="6" r="1.4" />
          <circle cx="5" cy="18" r="1.4" />
          <circle cx="19" cy="18" r="1.4" />
          <path d="M6 7l5 4M18 7l-5 4M6 17l5-4M18 17l-5-4" />
        </svg>
      </div>
      
      {/* Logo Text */}
      {showText && (
        <span className="font-sans text-[17px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Omni
          <span className="bg-gradient-to-r from-indigo-500 to-pink-500 bg-clip-text text-transparent">
            Memory
          </span>
        </span>
      )}
    </div>
  );
}