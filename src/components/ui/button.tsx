import * as React from "react";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "danger" | "ghost";
  size?: "sm" | "md" | "lg" | "icon";
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      isLoading = false,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      "tekan inline-flex items-center justify-center font-bold whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-50 select-none";

    const variantStyles = {
      primary: "bg-brand text-white hover:bg-brand-hover",
      secondary: "bg-tint text-brand-ink hover:brightness-[.97]",
      outline: "bg-card-surface text-text-primary border border-border-subtle hover:border-aksen",
      danger: "bg-status-error/10 text-status-error hover:bg-status-error/15",
      ghost: "bg-transparent text-text-secondary hover:text-text-primary hover:bg-card-elevated",
    };

    const sizeStyles = {
      sm: "text-sm px-4 min-h-10 rounded-xl gap-1.5",
      md: "text-sm px-5 min-h-11 rounded-xl gap-2",
      lg: "text-base px-6 min-h-13 rounded-[14px] gap-2.5",
      icon: "h-11 w-11 p-0 rounded-xl",
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(
          baseStyles,
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        {...props}
      >
        {isLoading && <Loader2 className="w-4 h-4 animate-spin text-current" />}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
