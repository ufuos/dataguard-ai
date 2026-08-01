import React from 'react';
import { Loader2 } from 'lucide-react';

export type SpinnerSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type SpinnerVariant = 'cyan' | 'blue' | 'emerald' | 'white' | 'slate';

export interface SpinnerProps {
  size?: SpinnerSize;
  variant?: SpinnerVariant;
  label?: string;
  fullScreen?: boolean;
  className?: string;
}

const sizeMap: Record<SpinnerSize, string> = {
  xs: 'w-3 h-3',
  sm: 'w-4 h-4',
  md: 'w-6 h-6',
  lg: 'w-8 h-8',
  xl: 'w-12 h-12',
};

const variantMap: Record<SpinnerVariant, string> = {
  cyan: 'text-cyan-400',
  blue: 'text-blue-500',
  emerald: 'text-emerald-400',
  white: 'text-white',
  slate: 'text-slate-400',
};

export const Spinner: React.FC<SpinnerProps> = ({
  size = 'md',
  variant = 'cyan',
  label,
  fullScreen = false,
  className = '',
}) => {
  const spinnerContent = (
    <div
      className={`inline-flex flex-col items-center justify-center gap-3 ${className}`}
      role="status"
      aria-label={label || 'Loading...'}
    >
      <Loader2
        className={`animate-spin ${sizeMap[size]} ${variantMap[variant]} shrink-0`}
      />
      {label && (
        <p className="text-xs font-medium text-slate-300 animate-pulse tracking-wide">
          {label}
        </p>
      )}
      <span className="sr-only">{label || 'Loading...'}</span>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm">
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800/80 shadow-2xl flex flex-col items-center">
          {spinnerContent}
        </div>
      </div>
    );
  }

  return spinnerContent;
};

export default Spinner;