<?php

namespace App\Services\Orders;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Events\OrderStatusChanged;
use App\Exceptions\DomainException;
use App\Models\Order;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\User;
use Illuminate\Support\Facades\DB;

/**
 * Enforces the order lifecycle and its side effects (stock release,
 * payment status, timestamps, audit history).
 */
class OrderStatusService
{
    /** @param array{reason?: string|null, carrier?: string|null, tracking_number?: string|null} $context */
    public function transition(Order $order, OrderStatus $to, ?User $actor = null, ?string $note = null, array $context = []): Order
    {
        $from = $order->status;
        if ($from === $to) {
            return $order;
        }
        if (! $from->canTransitionTo($to)) {
            throw new DomainException(sprintf('Transition impossible : %s → %s.', $from->label(), $to->label()));
        }

        DB::transaction(function () use ($order, $from, $to, $actor, $note, $context) {
            $updates = ['status' => $to];
            if ($column = $to->timestampColumn()) {
                $updates[$column] = now();
            }
            if ($to === OrderStatus::Cancelled) {
                $updates['cancellation_reason'] = $context['reason'] ?? $note;
            }
            if ($to === OrderStatus::Shipped) {
                $updates['carrier'] = $context['carrier'] ?? $order->carrier;
                $updates['tracking_number'] = $context['tracking_number'] ?? $order->tracking_number;
            }
            if ($to === OrderStatus::Delivered && $order->payment_method === 'cod') {
                $updates['payment_status'] = PaymentStatus::Paid;
                $order->payments()->where('status', PaymentStatus::Pending)->update(['status' => PaymentStatus::Paid]);
            }
            if ($to === OrderStatus::Refunded) {
                $updates['payment_status'] = PaymentStatus::Refunded;
                $order->payments()->update(['status' => PaymentStatus::Refunded]);
            }

            if ($to->releasesStock() && ! $from->releasesStock()) {
                $this->restock($order);
            }

            $order->update($updates);
            $order->histories()->create([
                'from_status' => $from,
                'to_status' => $to,
                'user_id' => $actor?->id,
                'note' => $note,
            ]);
        });

        OrderStatusChanged::dispatch($order, $from, $to);

        return $order->refresh();
    }

    private function restock(Order $order): void
    {
        foreach ($order->items()->get() as $item) {
            if ($item->variant_id) {
                ProductVariant::query()->whereKey($item->variant_id)->where('track_inventory', true)->increment('stock', $item->quantity);
            }
            if ($item->product_id) {
                Product::withTrashed()->whereKey($item->product_id)->where('sales_count', '>=', $item->quantity)->decrement('sales_count', $item->quantity);
            }
        }
    }
}
