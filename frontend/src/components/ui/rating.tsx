import { Star } from "lucide-react";
import { cn } from "@/lib/cn";

export function Rating({ value, count, size = "sm", className }: { value: number; count?: number; size?: "sm" | "md"; className?: string }) {
  const icon = size === "md" ? "size-4" : "size-3.5";
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <span className="inline-flex" role="img" aria-label={`Note : ${value.toFixed(1)} sur 5`}>
        {[1, 2, 3, 4, 5].map((i) => (
          <Star
            key={i}
            className={cn(icon, i <= Math.round(value) ? "fill-accent text-accent" : "fill-transparent text-border")}
            strokeWidth={1.5}
            aria-hidden="true"
          />
        ))}
      </span>
      {count !== undefined && <span className="text-xs text-muted">({count})</span>}
    </span>
  );
}
