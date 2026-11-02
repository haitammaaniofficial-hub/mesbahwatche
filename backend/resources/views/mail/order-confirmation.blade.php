<x-mail::message>
# Merci, {{ $order->customer_name }} !

Nous avons bien reçu votre commande **{{ $order->number }}**. Notre équipe vous contactera par téléphone pour la confirmer avant l’expédition.

<x-mail::table>
| Article | Qté | Total |
|:--------|:---:|------:|
@foreach ($order->items as $item)
| {{ $item->product_name }}@if($item->variant_name) — {{ $item->variant_name }}@endif | {{ $item->quantity }} | {{ number_format($item->line_total, 2, ',', ' ') }} MAD |
@endforeach
</x-mail::table>

Sous-total : {{ number_format($order->subtotal, 2, ',', ' ') }} MAD
@if ($order->discount_total > 0)
<br>Réduction ({{ $order->coupon_code }}) : −{{ number_format($order->discount_total, 2, ',', ' ') }} MAD
@endif
<br>Livraison : @if($order->shipping_fee_pending) confirmée par téléphone @else {{ number_format($order->shipping_total, 2, ',', ' ') }} MAD @endif
<br>**Total : {{ number_format($order->total, 2, ',', ' ') }} MAD**

Livraison à : {{ $order->address_line }}, {{ $order->city }}

<x-mail::button :url="$url">
Suivre ma commande
</x-mail::button>

@if ($phone = app(\App\Services\Settings\SettingsRepository::class)->get('contact.phone'))
Une question ? Appelez-nous ou écrivez-nous sur WhatsApp au **{{ preg_replace('/^\+?212/', '0', $phone) }}**.

@endif
À très vite,<br>
{{ config('app.name') }}
</x-mail::message>
