import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "brand" | "success" | "warning" | "error" | "neutral" | "outline";
  size?: "sm" | "md";
}

export function Badge({
  className,
  variant = "brand",
  size = "md",
  ...props
}: BadgeProps) {
  const variantStyles = {
    brand: "bg-tint text-brand-ink",
    success: "bg-status-success/10 text-status-success",
    warning: "bg-status-warning/10 text-status-warning",
    error: "bg-status-error/10 text-status-error",
    neutral: "bg-card-elevated text-text-secondary",
    outline: "bg-transparent text-text-primary border border-border-subtle",
  };

  const sizeStyles = {
    sm: "px-3 py-1 text-xs font-bold whitespace-nowrap",
    md: "px-3.5 py-1.5 text-xs font-bold whitespace-nowrap",
  };

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full select-none transition-colors",
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      {...props}
    />
  );
}
