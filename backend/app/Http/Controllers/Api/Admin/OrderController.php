<?php

namespace App\Http\Controllers\Api\Admin;

use App\Enums\OrderStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateOrderRequest;
use App\Http\Requests\Admin\UpdateOrderStatusRequest;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Services\Orders\OrderStatusService;
use App\Services\Settings\SettingsRepository;
use App\Support\Media;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Symfony\Component\HttpFoundation\StreamedResponse;

class OrderController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $orders = $this->filtered($request)->withCount('items')->latest()->paginate($request->integer('per_page', 20))->withQueryString();

        $counts = Order::query()->selectRaw('status, COUNT(*) as total')->groupBy('status')->pluck('total', 'status');

        return OrderResource::collection($orders)->additional(['status_counts' => $counts]);
    }

    public function show(Order $order): OrderResource
    {
        $order->load(['items.product:id,slug', 'histories.user:id,name']);
        $order->customer_orders_count = Order::query()->where('customer_phone', $order->customer_phone)->count();

        return new OrderResource($order);
    }

    public function update(UpdateOrderRequest $request, Order $order): OrderResource
    {
        $order->update($request->validated());

        return $this->show($order);
    }

    public function updateStatus(UpdateOrderStatusRequest $request, Order $order, OrderStatusService $service): OrderResource
    {
        $service->transition(
            $order,
            OrderStatus::from($request->validated('status')),
            $request->user(),
            $request->validated('note'),
            $request->safe()->only(['carrier', 'tracking_number']) + ['reason' => $request->validated('note')],
        );

        return $this->show($order->refresh());
    }

    /** Data for the printable invoice rendered by the admin front-end. */
    public function invoice(Order $order, SettingsRepository $settings): JsonResponse
    {
        $order->load('items');

        return response()->json([
            'order' => new OrderResource($order),
            'store' => [
                'name' => $settings->get('store.name'),
                'legal_name' => $settings->get('store.legal_name'),
                'address' => $settings->get('contact.address'),
                'phone' => $settings->get('contact.phone'),
                'email' => $settings->get('contact.email'),
                'tax_id' => $settings->get('store.tax_id'),
                'logo' => Media::url($settings->get('store.logo')),
            ],
        ]);
    }

    public function export(Request $request): StreamedResponse
    {
        $query = $this->filtered($request)->latest();

        return response()->streamDownload(function () use ($query) {
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF");
            fputcsv($out, ['Numéro', 'Date', 'Statut', 'Client', 'Téléphone', 'Ville', 'Adresse', 'Total (MAD)', 'Paiement', 'Coupon', 'Source']);
            $query->chunk(500, function ($orders) use ($out) {
                foreach ($orders as $o) {
                    fputcsv($out, [
                        $o->number, $o->created_at->format('Y-m-d H:i'), $o->status->label(), $o->customer_name, $o->customer_phone,
                        $o->city, $o->address_line, $o->total, $o->payment_method, $o->coupon_code, $o->attribution['utm_source'] ?? '',
                    ]);
                }
            });
            fclose($out);
        }, 'commandes-'.now()->format('Ymd-His').'.csv', ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    /** @return Builder<Order> */
    private function filtered(Request $request)
    {
        $request->validate([
            'status' => ['nullable', 'string'],
            'from' => ['nullable', 'date'],
            'to' => ['nullable', 'date'],
            'q' => ['nullable', 'string', 'max:100'],
        ]);

        return Order::query()
            ->when($request->query('status'), fn ($q, $s) => $q->whereIn('status', explode(',', $s)))
            ->when($request->query('payment_method'), fn ($q, $m) => $q->where('payment_method', $m))
            ->when($request->query('from'), fn ($q, $d) => $q->whereDate('created_at', '>=', $d))
            ->when($request->query('to'), fn ($q, $d) => $q->whereDate('created_at', '<=', $d))
            ->when(trim((string) $request->query('q')), function ($q, $term) {
                $like = '%'.addcslashes($term, '%_\\').'%';
                $q->where(fn ($w) => $w->where('number', 'like', $like)
                    ->orWhere('customer_name', 'like', $like)
                    ->orWhere('customer_phone', 'like', $like)
                    ->orWhere('customer_email', 'like', $like)
                    ->orWhere('city', 'like', $like));
            });
    }
}
