<?php

namespace App\Mail;

use App\Models\Order;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class AdminNewOrderMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public function __construct(public Order $order) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: "Nouvelle commande {$this->order->number} — {$this->order->total} MAD");
    }

    public function content(): Content
    {
        return new Content(markdown: 'mail.admin-new-order', with: [
            'order' => $this->order->loadMissing('items'),
            'url' => rtrim(config('app.frontend_url'), '/')."/admin/commandes/{$this->order->number}",
        ]);
    }
}
