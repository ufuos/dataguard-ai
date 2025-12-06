/**
 * SectionTitle Component
 * Consistent heading styling with optional subtitle and decoration
 */

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const titleVariants = cva("font-serif font-semibold tracking-tight", {
  variants: {
    size: {
      sm: "text-lg",
      md: "text-xl",
      lg: "text-2xl md:text-3xl",
      xl: "text-3xl md:text-4xl",
      hero: "text-4xl md:text-5xl lg:text-6xl",
    },
    align: {
      left: "text-left",
      center: "text-center",
      right: "text-right",
    },
  },
  defaultVariants: {
    size: "lg",
    align: "left",
  },
});

interface SectionTitleProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof titleVariants> {
  title: string;
  subtitle?: string;
  badge?: string;
  highlight?: string;
  decorated?: boolean;
}

export const SectionTitle: React.FC<SectionTitleProps> = ({
  title,
  subtitle,
  badge,
  highlight,
  decorated = false,
  size,
  align,
  className,
  ...props
}) => {
  // Split title to highlight specific word
  const renderTitle = () => {
    if (!highlight) {
      return title;
    }

    const parts = title.split(highlight);
    return (
      <>
        {parts[0]}
        <span className="text-gradient-gold">{highlight}</span>
        {parts[1]}
      </>
    );
  };

  return (
    <div
      className={cn(
        "space-y-2",
        align === "center" && "flex flex-col items-center",
        align === "right" && "flex flex-col items-end",
        className
      )}
      {...props}
    >
      {badge && (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20">
          {badge}
        </span>
      )}

      <h2 className={cn(titleVariants({ size, align }))}>{renderTitle()}</h2>

      {subtitle && (
        <p
          className={cn(
            "text-muted-foreground max-w-2xl",
            size === "hero" && "text-lg md:text-xl",
            size === "xl" && "text-base md:text-lg",
            align === "center" && "text-center",
            align === "right" && "text-right"
          )}
        >
          {subtitle}
        </p>
      )}

      {decorated && (
        <div
          className={cn(
            "mt-4 h-1 rounded-full bg-gradient-to-r from-primary via-gold-light to-transparent",
            align === "center" && "w-24 mx-auto",
            align === "left" && "w-24",
            align === "right" && "w-24 ml-auto from-transparent via-gold-light to-primary"
          )}
        />
      )}
    </div>
  );
};

export default SectionTitle;
