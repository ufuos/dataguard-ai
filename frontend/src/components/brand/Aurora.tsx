export function Aurora() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-slate-950">
      {/* Aurora Ambient Glow Effect */}
      <div className="absolute inset-0 opacity-50 mix-blend-screen filter blur-[100px] will-change-transform">
        <div className="absolute -top-[40%] -left-[20%] h-[80%] w-[80%] rounded-full bg-gradient-to-br from-emerald-500/30 to-cyan-500/0 animate-pulse duration-[8s]" />
        <div className="absolute -top-[30%] -right-[20%] h-[70%] w-[70%] rounded-full bg-gradient-to-bl from-indigo-500/30 to-purple-500/0 animate-pulse duration-[10s]" />
      </div>

      {/* Tailwind Native SVG Grid Overlay */}
      <div 
        className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:32px_32px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-60" 
      />

      {/* Top Border Highlight Line */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent" />
    </div>
  );
}