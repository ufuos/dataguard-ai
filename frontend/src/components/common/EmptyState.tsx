import React from 'react';
import { LucideIcon, BrainCircuit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils.ts';

interface EmptyStateProps {
  /** Optional override for the central illustration icon. Defaults to BrainCircuit for OmniMemory branding. */
  icon?: LucideIcon;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon = BrainCircuit,
  title,
  description,
  actionLabel,
  onAction,
  className,
}) => {
  return (
    <div 
      className={cn(
        'flex flex-col items-center justify-center py-20 px-6 text-center animate-fade-in', 
        className
      )}
    >
      {/* Icon Container with subtle memory-network themed background glow */}
      <div className="relative w-24 h-24 rounded-2xl bg-gradient-to-b from-secondary/80 to-secondary/30 flex items-center justify-center mb-6 border border-border/50 shadow-inner group">
        <Icon className="w-11 h-11 text-primary/80 transition-transform duration-300 group-hover:scale-105" />
        <div className="absolute inset-0 rounded-2xl bg-primary/5 blur-xl -z-10 opacity-50" />
      </div>
      
      {/* Typography matches OmniMemory's sleek, modern Sans interface rather than traditional Serif */}
      <h3 className="text-xl font-bold tracking-tight mb-2 text-foreground">{title}</h3>
      
      {description && (
        <p className="text-muted-foreground text-sm max-w-sm leading-relaxed mb-8">
          {description}
        </p>
      )}
      
      {actionLabel && onAction && (
        <Button 
          variant="gold" 
          onClick={onAction}
          className="shadow-md hover:shadow-lg transition-all duration-200 px-6"
        >
          {actionLabel}
        </Button>
      )}
    </div>
  );
};

export default EmptyState;