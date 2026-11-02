import { Suspense } from "react";
import { AdminShell } from "@/components/admin/shell";
import { Spinner } from "@/components/ui/spinner";

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="flex min-h-dvh items-center justify-center"><Spinner className="text-subtle" /></div>}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
