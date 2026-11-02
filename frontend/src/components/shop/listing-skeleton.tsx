import { ProductGridSkeleton, Skeleton } from "@/components/ui/skeleton";

export function ListingSkeleton() {
  return (
    <div className="grid gap-10 lg:grid-cols-[15rem_1fr] lg:gap-14">
      <div className="hidden space-y-4 lg:block">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-5 w-3/4" />
        ))}
      </div>
      <div>
        <div className="mb-8 flex justify-between border-b border-border pb-4">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-9 w-40" />
        </div>
        <ProductGridSkeleton count={8} />
      </div>
    </div>
  );
}
