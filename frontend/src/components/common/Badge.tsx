import React from 'react';

export type BadgeVariant =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'outline';

export type BadgeSize = 'sm' | 'md' | 'lg';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  children: React.ReactNode;
  variant?: BadgeVariant;
  size?: BadgeSize;
  dot?: boolean;
  pulse?: boolean;
  icon?: React.ReactNode;
  className?: string;
}

const variantStyles: Record<BadgeVariant, { bg: string; text: string; border: string; dotBg: string }> = {
  default: {
    bg: 'bg-slate-800/80',
    text: 'text-slate-300',
    border: 'border-slate-700',
    dotBg: 'bg-slate-400',
  },
  primary: {
    bg: 'bg-cyan-500/10',
    text: 'text-cyan-400',
    border: 'border-cyan-500/20',
    dotBg: 'bg-cyan-400',
  },
  secondary: {
    bg: 'bg-indigo-500/10',
    text: 'text-indigo-400',
    border: 'border-indigo-500/20',
    dotBg: 'bg-indigo-400',
  },
  success: {
    bg: 'bg-emerald-500/10',
    text: 'text-emerald-400',
    border: 'border-emerald-500/20',
    dotBg: 'bg-emerald-400',
  },
  warning: {
    bg: 'bg-amber-500/10',
    text: 'text-amber-400',
    border: 'border-amber-500/20',
    dotBg: 'bg-amber-400',
  },
  danger: {
    bg: 'bg-rose-500/10',
    text: 'text-rose-400',
    border: 'border-rose-500/20',
    dotBg: 'bg-rose-400',
  },
  info: {
    bg: 'bg-sky-500/10',
    text: 'text-sky-400',
    border: 'border-sky-500/20',
    dotBg: 'bg-sky-400',
  },
  outline: {
    bg: 'bg-transparent',
    text: 'text-slate-300',
    border: 'border-slate-700',
    dotBg: 'bg-slate-400',
  },
};

const sizeStyles: Record<BadgeSize, { padding: string; text: string; iconSize: string; dotSize: string }> = {
  sm: {
    padding: 'px-2 py-0.5',
    text: 'text-[11px] font-medium leading-4',
    iconSize: 'w-3 h-3',
    dotSize: 'w-1.5 h-1.5',
  },
  md: {
    padding: 'px-2.5 py-1',
    text: 'text-xs font-medium leading-4',
    iconSize: 'w-3.5 h-3.5',
    dotSize: 'w-2 h-2',
  },
  lg: {
    padding: 'px-3 py-1.5',
    text: 'text-sm font-semibold leading-5',
    iconSize: 'w-4 h-4',
    dotSize: 'w-2.5 h-2.5',
  },
};

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  size = 'md',
  dot = false,
  pulse = false,
  icon,
  className = '',
  ...props
}) => {
  const currentVariant = variantStyles[variant] || variantStyles.default;
  const currentSize = sizeStyles[size] || sizeStyles.md;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border transition-all ${currentVariant.bg} ${currentVariant.text} ${currentVariant.border} ${currentSize.padding} ${currentSize.text} ${className}`}
      {...props}
    >
      {/* Optional Status Indicator Dot */}
      {dot && (
        <span className="relative flex items-center justify-center shrink-0">
          {pulse && (
            <span
              className={`absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping ${currentVariant.dotBg}`}
            />
          )}
          <span
            className={`inline-block rounded-full ${currentSize.dotSize} ${currentVariant.dotBg}`}
          />
        </span>
      )}

      {/* Optional Icon */}
      {icon && <span className={`shrink-0 ${currentSize.iconSize}`}>{icon}</span>}

      {/* Badge Content */}
      <span className="truncate">{children}</span>
    </span>
  );
};