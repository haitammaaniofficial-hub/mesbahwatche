import { Suspense } from "react";
import { AccountShell } from "@/components/account/account-shell";
import { Skeleton } from "@/components/ui/skeleton";

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="container-luxe py-16"><Skeleton className="h-80 w-full" /></div>}>
      <AccountShell>{children}</AccountShell>
    </Suspense>
  );
}
