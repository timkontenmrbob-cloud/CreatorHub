import * as React from "react";
import { cn } from "@/lib/utils";

interface AreaTeksProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
}

/** Kotak tulisan panjang yang tingginya mengikuti isi. */
export function AreaTeks({ label, className, id, ...props }: AreaTeksProps) {
  const otomatis = React.useId();
  return (
    <div className="flex flex-col gap-1.5 min-w-0">
      {label && (
        <label htmlFor={id ?? otomatis} className="text-sm font-bold">
          {label}
        </label>
      )}
      <textarea
        id={id ?? otomatis}
        rows={2}
        className={cn(
          "w-full rounded-[13px] bg-card-surface border-[1.5px] border-border-subtle px-4 py-3 text-base font-medium leading-snug placeholder:text-text-secondary placeholder:font-normal outline-none focus:border-aksen resize-none [field-sizing:content] min-h-12",
          className
        )}
        {...props}
      />
    </div>
  );
}
