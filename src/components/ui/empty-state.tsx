import * as React from "react";
import { cn } from "@/lib/utils";
import { I3 } from "./i3";
import { Button } from "./button";

export interface EmptyStateProps {
  icon?: string;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center p-8 sm:p-12 text-center rounded-[22px] bg-card-surface border border-border-subtle",
        className
      )}
    >
      {icon && <I3 name={icon} size={72} className="mb-4" />}
      <h4 className="text-lg font-bold">
        {title}
      </h4>
      {description && <p className="text-sm text-text-secondary max-w-sm mt-1">{description}</p>}
      {actionLabel && onAction && (
        <div className="mt-6">
          <Button variant="primary" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
