<?php

namespace Database\Seeders;

use App\Models\Setting;
use App\Services\Settings\SettingsRepository;
use Illuminate\Database\Seeder;

/**
 * Store settings. Values marked "confirmed" come from the brand's published
 * policies; everything else is a neutral default to review in the admin.
 */
class SettingsSeeder extends Seeder
{
    public function run(SettingsRepository $repository): void
    {
        $settings = [
            // [group, key, value, public]
            ['store', 'store.name', 'Mesbah Watches', true],
            ['store', 'store.tagline', 'Montres, accessoires et coffrets cadeaux', true],
            ['store', 'store.logo', null, true],
            ['store', 'store.favicon', null, true],
            ['store', 'store.legal_name', 'Mesbah Watches', false],
            ['store', 'store.tax_id', null, false],
            ['store', 'store.copyright', 'Mesbah Watches', true],

            ['contact', 'contact.whatsapp', '+212766095406', true], // confirmed
            ['contact', 'contact.phone', '+212766095406', true],
            ['contact', 'contact.email', null, true],
            ['contact', 'contact.address', null, true],
            ['contact', 'contact.hours', null, true],

            ['social', 'social.instagram', 'https://www.instagram.com/mesbahwatches', true], // confirmed
            ['social', 'social.tiktok', 'https://www.tiktok.com/@mesbah_watch', true], // confirmed
            ['social', 'social.facebook', null, true],

            ['shipping', 'shipping.delivery_delay', '24 à 48 heures', true], // confirmed (shipping policy)
            ['shipping', 'shipping.cities', [
                'Casablanca', 'Rabat', 'Marrakech', 'Fès', 'Tanger', 'Agadir', 'Meknès', 'Oujda', 'Kénitra', 'Tétouan',
                'Salé', 'Témara', 'Mohammédia', 'El Jadida', 'Béni Mellal', 'Nador', 'Safi', 'Khouribga', 'Settat', 'Larache',
            ], true],

            ['payments', 'payments.enabled_methods', ['cod'], false],

            ['tax', 'tax.enabled', false, false],
            ['tax', 'tax.rate', 20, false],
            ['tax', 'tax.prices_include_tax', true, true],

            ['currency', 'currency.code', 'MAD', true],
            ['currency', 'currency.locale', 'fr-MA', true],

            ['email', 'email.order_notification_address', null, false],
            ['email', 'email.from_name', 'Mesbah Watches', false],

            // Confirmed exchange policy (refund policy page).
            ['policy', 'policy.refunds_accepted', false, true],
            ['policy', 'policy.exchange_window_hours', 48, true],
            ['policy', 'policy.exchange_fee', 70, true],

            ['reviews', 'reviews.require_purchase', true, false],

            ['offers', 'offer.trio_enabled', true, true],

            ['announcement', 'announcement.enabled', true, true],
            ['announcement', 'announcement.text', 'Livraison en 24 à 48 heures', true],
        ];

        foreach ($settings as [$group, $key, $value, $public]) {
            Setting::query()->firstOrCreate(['key' => $key], ['group' => $group, 'value' => $value, 'is_public' => $public]);
        }

        $repository->flush();
    }
}
