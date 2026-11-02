import { cn } from "@/lib/cn";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative overflow-hidden rounded-lg bg-surface-2 before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_1.6s_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/40 before:to-transparent dark:before:via-white/5",
        className,
      )}
    />
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="@container space-y-3 rounded-xl bg-surface p-1.5 ring-1 ring-border/60 sm:p-2.5">
      <Skeleton className="aspect-square w-full" />
      <div className="space-y-2 px-1.5">
        <Skeleton className="h-2.5 w-1/4" />
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-3.5 w-2/3" />
      </div>
      <div className="flex flex-col gap-2.5 px-1.5 @min-[20rem]:flex-row @min-[20rem]:items-end @min-[20rem]:justify-between @min-[20rem]:gap-3 @min-[20rem]:pr-0">
        <Skeleton className="h-6 w-1/2" />
        <div className="flex w-full gap-2 @min-[20rem]:w-[7.25rem]">
          <Skeleton className="size-11 shrink-0" />
          <Skeleton className="h-11 flex-1" />
        </div>
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 9 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-6 md:gap-x-6 md:gap-y-10 lg:grid-cols-3" role="status" aria-label="Chargement des produits">
      {Array.from({ length: count }, (_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}
