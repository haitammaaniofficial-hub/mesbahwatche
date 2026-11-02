<?php

namespace App\Http\Controllers\Api\Admin;

use App\Enums\OrderStatus;
use App\Http\Controllers\Controller;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\Review;
use App\Models\User;
use Carbon\CarbonImmutable;
use Carbon\CarbonPeriod;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;

/**
 * Analytics separate the order funnel: submitted (placed) → confirmed →
 * delivered, plus cancelled. "Revenue" is realised revenue from delivered
 * orders; the pipeline is the value of open orders.
 */
class DashboardController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $days = in_array($request->integer('days'), [7, 30, 90, 365], true) ? $request->integer('days') : 30;
        $to = CarbonImmutable::now()->endOfDay();
        $from = $to->subDays($days - 1)->startOfDay();
        $prevFrom = $from->subDays($days);
        $prevTo = $from->subSecond();

        $current = $this->funnel($from, $to);
        $previous = $this->funnel($prevFrom, $prevTo);

        $open = [OrderStatus::Pending, OrderStatus::Confirmed, OrderStatus::Processing, OrderStatus::Shipped];

        return response()->json([
            'period' => ['days' => $days, 'from' => $from->toDateString(), 'to' => $to->toDateString()],
            'kpis' => [
                ...$current,
                'previous' => $previous,
                'pipeline_value' => (float) Order::query()->whereIn('status', $open)->sum('total'),
                'awaiting_confirmation' => Order::query()->where('status', OrderStatus::Pending)->count(),
                'customers_total' => User::query()->where('role', 'customer')->count(),
                'customers_new' => User::query()->where('role', 'customer')->whereBetween('created_at', [$from, $to])->count(),
                'repeat_customers' => Order::query()->whereNotIn('status', [OrderStatus::Cancelled])
                    ->select('customer_phone')->groupBy('customer_phone')->havingRaw('COUNT(*) > 1')->get()->count(),
                'products_active' => Product::query()->where('is_active', true)->count(),
                'reviews_pending' => Review::query()->where('status', 'pending')->count(),
            ],
            'series' => $this->series($from, $to),
            'previous_series' => $this->series($prevFrom, $prevTo),
            'status_breakdown' => Order::query()->whereBetween('created_at', [$from, $to])
                ->selectRaw('status, COUNT(*) as total')->groupBy('status')->pluck('total', 'status'),
            'top_products' => $this->topProducts($from, $to),
            'top_cities' => Order::query()->whereBetween('created_at', [$from, $to])->whereNotIn('status', ['cancelled'])
                ->selectRaw('city, COUNT(*) as orders')->groupBy('city')->orderByDesc('orders')->limit(5)->get(),
            'sources' => Order::query()->whereBetween('created_at', [$from, $to])
                ->selectRaw("COALESCE(JSON_UNQUOTE(JSON_EXTRACT(attribution, '$.utm_source')), 'direct') as source, COUNT(*) as orders")
                ->groupBy('source')->orderByDesc('orders')->limit(6)->get(),
            'latest_orders' => OrderResource::collection(Order::query()->withCount('items')->latest()->limit(8)->get()),
            'inventory' => [
                'out_of_stock' => ProductVariant::query()->where('track_inventory', true)->where('stock', '<=', 0)->count(),
                'low_stock' => ProductVariant::query()->where('track_inventory', true)->where('stock', '>', 0)->whereColumn('stock', '<=', 'low_stock_threshold')->count(),
                'items' => ProductVariant::query()->with('product:id,name,slug')->whereHas('product')
                    ->where('track_inventory', true)->whereColumn('stock', '<=', 'low_stock_threshold')
                    ->orderBy('stock')->limit(8)->get()
                    ->map(fn ($v) => ['id' => $v->id, 'product' => $v->product->name, 'product_id' => $v->product_id, 'variant' => $v->name, 'sku' => $v->sku, 'stock' => $v->stock]),
            ],
        ]);
    }

    /** Best sellers by units, with a thumbnail and rating for the table. */
    private function topProducts(CarbonImmutable $from, CarbonImmutable $to): Collection
    {
        $rows = OrderItem::query()
            ->whereHas('order', fn ($q) => $q->whereBetween('created_at', [$from, $to])->whereNotIn('status', ['cancelled', 'refunded']))
            ->selectRaw('product_id, product_name, SUM(quantity) as units, SUM(line_total) as revenue')
            ->groupBy('product_id', 'product_name')
            ->orderByDesc('units')
            ->limit(5)
            ->get();
        $products = Product::query()->with('images')->whereIn('id', $rows->pluck('product_id'))->get()->keyBy('id');

        return $rows->map(fn ($row) => [
            'product_id' => $row->product_id,
            'product_name' => $row->product_name,
            'units' => (int) $row->units,
            'revenue' => round((float) $row->revenue, 2),
            'image' => $products->get($row->product_id)?->images->first()?->url(),
            'rating_avg' => $products->get($row->product_id)?->rating_avg,
        ]);
    }

    /** @return array<string, float|int> */
    private function funnel(CarbonImmutable $from, CarbonImmutable $to): array
    {
        $placed = Order::query()->whereBetween('created_at', [$from, $to]);
        $submitted = (clone $placed)->count();
        $confirmed = (clone $placed)->whereNotNull('confirmed_at')->count()
            + (clone $placed)->whereNull('confirmed_at')->whereIn('status', ['processing', 'shipped', 'delivered', 'refunded'])->count();
        $delivered = (clone $placed)->where('status', OrderStatus::Delivered)->count();
        $cancelled = (clone $placed)->where('status', OrderStatus::Cancelled)->count();
        $submittedValue = (float) (clone $placed)->sum('total');

        $revenue = (float) Order::query()->where('status', OrderStatus::Delivered)->whereBetween('delivered_at', [$from, $to])->sum('total');
        $deliveredInPeriod = Order::query()->where('status', OrderStatus::Delivered)->whereBetween('delivered_at', [$from, $to])->count();

        return [
            'orders_submitted' => $submitted,
            'orders_confirmed' => $confirmed,
            'orders_delivered' => $delivered,
            'orders_cancelled' => $cancelled,
            'submitted_value' => round($submittedValue, 2),
            'revenue' => round($revenue, 2),
            'average_order_value' => $deliveredInPeriod ? round($revenue / $deliveredInPeriod, 2) : 0,
            'confirmation_rate' => $submitted ? round($confirmed / $submitted * 100, 1) : 0,
            'delivery_rate' => $submitted ? round($delivered / $submitted * 100, 1) : 0,
            'cancellation_rate' => $submitted ? round($cancelled / $submitted * 100, 1) : 0,
        ];
    }

    /** @return list<array<string, mixed>> */
    private function series(CarbonImmutable $from, CarbonImmutable $to): array
    {
        $placed = Order::query()->whereBetween('created_at', [$from, $to])
            ->selectRaw('DATE(created_at) as d, COUNT(*) as orders, SUM(total) as value')
            ->groupBy('d')->get()->keyBy('d');
        $delivered = Order::query()->where('status', OrderStatus::Delivered)->whereBetween('delivered_at', [$from, $to])
            ->selectRaw('DATE(delivered_at) as d, COUNT(*) as orders, SUM(total) as revenue')
            ->groupBy('d')->get()->keyBy('d');

        $series = [];
        foreach (CarbonPeriod::create($from, $to) as $day) {
            $key = $day->toDateString();
            $series[] = [
                'date' => $key,
                'orders' => (int) ($placed[$key]->orders ?? 0),
                'submitted_value' => round((float) ($placed[$key]->value ?? 0), 2),
                'delivered' => (int) ($delivered[$key]->orders ?? 0),
                'revenue' => round((float) ($delivered[$key]->revenue ?? 0), 2),
            ];
        }

        return $series;
    }
}
