import { cn } from "@/lib/cn";
import type { ProductCard } from "@/lib/types";

const TONES = {
  success: { text: "text-success", dot: "bg-success" },
  warning: { text: "text-warning", dot: "bg-warning" },
  danger: { text: "text-danger", dot: "bg-danger" },
};

/** Stock line with a pulsing dot while the piece can be bought; sold-out pieces get a still one. */
export function StockStatus({ product, className }: { product: Pick<ProductCard, "in_stock" | "low_stock">; className?: string }) {
  const [label, tone] = !product.in_stock
    ? (["Rupture de stock", "danger"] as const)
    : product.low_stock
      ? ([product.low_stock === 1 ? "Dernière pièce" : `Plus que ${product.low_stock} en stock`, "warning"] as const)
      : (["En stock", "success"] as const);

  return (
    <p className={cn("flex items-center gap-2 whitespace-nowrap text-xs font-medium", TONES[tone].text, className)}>
      <span className="relative flex size-1.5" aria-hidden="true">
        {product.in_stock && <span className={cn("absolute inline-flex size-full rounded-full opacity-75 motion-safe:animate-ping", TONES[tone].dot)} />}
        <span className={cn("relative inline-flex size-1.5 rounded-full", TONES[tone].dot)} />
      </span>
      {label}
    </p>
  );
}
