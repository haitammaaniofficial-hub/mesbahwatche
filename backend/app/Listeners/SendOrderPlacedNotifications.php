<?php

namespace App\Listeners;

use App\Events\OrderPlaced;
use App\Mail\AdminNewOrderMail;
use App\Mail\OrderConfirmationMail;
use App\Services\Settings\SettingsRepository;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Throwable;

class SendOrderPlacedNotifications
{
    public function __construct(private readonly SettingsRepository $settings) {}

    public function handle(OrderPlaced $event): void
    {
        $order = $event->order;

        // A mail failure must never fail the order itself.
        try {
            if ($order->customer_email) {
                Mail::to($order->customer_email)->queue(new OrderConfirmationMail($order));
            }
            $admin = $this->settings->get('email.order_notification_address') ?: config('mail.admin_address');
            if ($admin) {
                Mail::to($admin)->queue(new AdminNewOrderMail($order));
            }
        } catch (Throwable $e) {
            Log::error('Order notification failed', ['order' => $order->number, 'error' => $e->getMessage()]);
        }
    }
}
