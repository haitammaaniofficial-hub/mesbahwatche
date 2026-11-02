<x-mail::message>
# Nouvelle commande {{ $order->number }}

**Client :** {{ $order->customer_name }} — {{ $order->customer_phone }}<br>
**Ville :** {{ $order->city }}<br>
**Total :** {{ number_format($order->total, 2, ',', ' ') }} MAD ({{ $order->payment_method }})

<x-mail::table>
| Article | SKU | Qté |
|:--------|:----|:---:|
@foreach ($order->items as $item)
| {{ $item->product_name }} {{ $item->variant_name }} | {{ $item->sku }} | {{ $item->quantity }} |
@endforeach
</x-mail::table>

<x-mail::button :url="$url">
Ouvrir dans l’administration
</x-mail::button>
</x-mail::message>
