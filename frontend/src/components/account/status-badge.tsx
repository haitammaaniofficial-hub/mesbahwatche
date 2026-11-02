import { Badge } from "@/components/ui/badge";
import type { OrderStatus } from "@/lib/types";

const TONE: Record<OrderStatus, "neutral" | "accent" | "success" | "warning" | "danger" | "dark" | "outline"> = {
  pending: "warning",
  confirmed: "accent",
  processing: "accent",
  shipped: "dark",
  delivered: "success",
  cancelled: "danger",
  refunded: "outline",
};

export function OrderStatusBadge({ status, label }: { status: OrderStatus; label: string }) {
  return <Badge tone={TONE[status]}>{label}</Badge>;
}
