<?php

namespace Database\Seeders;

use App\Models\Banner;
use App\Models\Faq;
use App\Models\Page;
use Database\Seeders\Support\ProductArt;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;

/**
 * Trust pages, FAQ and home banners. Policy wording reproduces the brand's
 * published shipping and exchange rules; legal templates (privacy, terms)
 * contain [à compléter] markers and must be reviewed before launch.
 */
class ContentSeeder extends Seeder
{
    public function run(ProductArt $art): void
    {
        foreach ($this->pages() as $slug => [$title, $description, $body]) {
            Page::query()->updateOrCreate(['slug' => $slug], [
                'title' => $title, 'body' => trim($body), 'seo_title' => "$title | Mesbah Watches",
                'seo_description' => $description, 'is_published' => true,
            ]);
        }

        Faq::query()->delete();
        foreach ($this->faqs() as $i => [$category, $question, $answer]) {
            Faq::query()->create(['category' => $category, 'question' => $question, 'answer' => $answer, 'position' => $i]);
        }

        Banner::query()->delete();
        Banner::query()->create([
            'placement' => 'hero',
            'eyebrow' => 'Offre 1+1=3 · le 3ème offert',
            'title' => 'L’élégance à offrir, ou à s’offrir.',
            'subtitle' => 'Montres, sacs et accessoires choisis avec soin — et des coffrets prêts à offrir.',
            'cta_label' => 'Découvrir la boutique',
            'cta_url' => '/boutique',
            'image' => $this->asset('hero.webp', 'banners/hero-2.webp'),
            'theme' => 'dark',
            'position' => 0,
        ]);
        Banner::query()->create([
            'placement' => 'promo',
            'eyebrow' => 'L’art d’offrir',
            'title' => 'Des packs pensés pour faire plaisir',
            'subtitle' => 'Montre, portefeuille, ceinture ou lunettes : des compositions prêtes à offrir.',
            'cta_label' => 'Voir les packs',
            'cta_url' => '/packs',
            'image' => $art->banner('banners/demo/promo.jpg', ['metal' => 'rose', 'strap' => 'rose', 'dial' => 'cream'], 1600, 900),
            'theme' => 'dark',
            'position' => 0,
        ]);
    }

    /** Copies a bundled image from seeders/assets onto the public disk. */
    private function asset(string $file, string $path): string
    {
        Storage::disk('public')->put($path, file_get_contents(__DIR__."/assets/$file"));

        return $path;
    }

    /** @return array<string, array{0: string, 1: string, 2: string}> */
    private function pages(): array
    {
        return [
            'a-propos' => ['À propos', 'Mesbah Watches : montres, accessoires et coffrets cadeaux au Maroc.', <<<'MD'
## Mesbah Watches

Mesbah Watches propose des montres pour homme et pour femme, des sacs, des portefeuilles, des ceintures, des lunettes de soleil, des casquettes et des packs cadeaux.

Notre idée est simple : vous aider à trouver la pièce qui vous ressemble — ou celle qui fera plaisir à quelqu’un que vous aimez — et vous la livrer rapidement.

## Ce qui compte pour nous

- **Des photos et des descriptions fidèles.** Ce que vous voyez est ce que vous recevez.
- **Une livraison rapide**, en 24 à 48 heures.
- **Un échange possible** dans les 48 heures suivant la réception (voir notre politique de retours et d’échanges).
- **Une équipe joignable** au 07 66 09 54 06 (appel et WhatsApp) et sur Instagram pour vous conseiller avant et après votre achat.

_[À compléter par la marque : histoire, fondateur, valeurs.]_
MD],
            'livraison-paiement' => ['Livraison & paiement', 'Délais de livraison et moyens de paiement Mesbah Watches.', <<<'MD'
## Livraison

- **Délai de livraison : 24 à 48 heures.**
- Les frais de livraison applicables vous sont indiqués lors de la commande ou confirmés par téléphone avant l’expédition.

## Paiement

Les moyens de paiement disponibles sont affichés à l’étape « Paiement » de la commande.

- **Paiement à la livraison** : vous réglez en espèces à la réception de votre colis.

## Confirmation de commande

Après votre commande, notre équipe peut vous contacter par téléphone ou WhatsApp pour confirmer votre adresse avant l’expédition.
MD],
            'retours-echanges' => ['Retours & échanges', 'Politique d’échange Mesbah Watches : conditions et délais.', <<<'MD'
## Remboursements

Chez Mesbah Watches, nous n’acceptons pas les remboursements.

## Échanges

- **Article endommagé ou erreur de notre part :** l’échange est **gratuit**. En cas d’erreur de notre part, l’échange se fait uniquement contre l’article que vous avez initialement commandé.
- **Autre motif :** les frais d’échange sont de **70 DH** (livraison aller-retour).

## Délai

La demande d’échange doit être faite **dans un délai de 48 heures après la réception** de votre commande. Passé ce délai, aucun échange ne sera accepté, même en cas d’erreur de notre part.

## Comment faire une demande ?

Contactez-nous sur WhatsApp avec votre numéro de commande et une photo de l’article.
MD],
            'confidentialite' => ['Politique de confidentialité', 'Comment Mesbah Watches collecte et protège vos données personnelles.', <<<'MD'
_Modèle à faire valider par un conseil juridique avant publication._

## Responsable du traitement

[À compléter : raison sociale, adresse, e-mail de contact.]

## Données collectées

Lors d’une commande : nom, numéro de téléphone, ville, adresse de livraison et, si vous la fournissez, votre adresse e-mail. Lors de la création d’un compte : nom, e-mail et mot de passe (stocké de façon chiffrée).

## Finalités

- traiter, confirmer et livrer vos commandes ;
- gérer votre compte client et votre historique de commandes ;
- vous envoyer notre newsletter, uniquement si vous y êtes inscrit(e) ;
- mesurer l’origine de nos visites (par exemple le réseau social d’où vous venez) afin d’améliorer notre service.

## Conservation et partage

Vos données ne sont jamais vendues. Elles sont partagées uniquement avec les prestataires nécessaires à la livraison de votre commande.

## Vos droits

Conformément à la loi n° 09-08 relative à la protection des personnes physiques à l’égard du traitement des données à caractère personnel, vous disposez d’un droit d’accès, de rectification et d’opposition. Pour l’exercer, contactez-nous : [à compléter].
MD],
            'conditions' => ['Conditions générales de vente', 'Conditions générales de vente du site Mesbah Watches.', <<<'MD'
_Modèle à faire valider par un conseil juridique avant publication._

## 1. Objet

Les présentes conditions régissent les ventes effectuées sur ce site par [à compléter : raison sociale et coordonnées].

## 2. Prix

Les prix sont indiqués en dirhams marocains (MAD). Les éventuels frais de livraison sont précisés avant la validation de la commande ou confirmés par téléphone.

## 3. Commande

La commande est enregistrée après validation du formulaire. Elle peut faire l’objet d’une confirmation par téléphone avant expédition.

## 4. Livraison

Délai indicatif : 24 à 48 heures. Voir la page « Livraison & paiement ».

## 5. Échanges

Voir la page « Retours & échanges ». Les remboursements ne sont pas acceptés.

## 6. Propriété intellectuelle

Les textes, photos et éléments graphiques de ce site sont protégés. Toute reproduction sans autorisation est interdite.
MD],
        ];
    }

    /** @return list<array{0: string, 1: string, 2: string}> */
    private function faqs(): array
    {
        return [
            ['Livraison', 'Quel est le délai de livraison ?', 'Nos commandes sont livrées en 24 à 48 heures.'],
            ['Livraison', 'Comment se passe la confirmation de ma commande ?', 'Après votre commande, notre équipe peut vous contacter par téléphone ou WhatsApp pour confirmer votre adresse avant l’expédition.'],
            ['Paiement', 'Comment puis-je payer ?', 'Les moyens de paiement disponibles sont affichés lors de la commande. Avec le paiement à la livraison, vous réglez en espèces à la réception.'],
            ['Retours & échanges', 'Puis-je être remboursé(e) ?', 'Nous n’acceptons pas les remboursements. Un échange est possible dans les conditions de notre politique de retours et d’échanges.'],
            ['Retours & échanges', 'Dans quel délai puis-je demander un échange ?', 'La demande doit être faite dans les 48 heures suivant la réception de votre commande.'],
            ['Retours & échanges', 'L’échange est-il payant ?', 'Il est gratuit si l’article est endommagé ou en cas d’erreur de notre part. Pour tout autre motif, les frais d’échange sont de 70 DH (livraison aller-retour).'],
            ['Commande', 'Dois-je créer un compte pour commander ?', 'Non. Vous pouvez commander en tant qu’invité avec votre nom, votre téléphone, votre ville et votre adresse. Un compte vous permet de suivre vos commandes et d’enregistrer vos adresses.'],
            ['Cadeaux', 'Quelle est la différence entre « Boîte simple » et « Avec coffret » ?', 'Certaines montres sont proposées en deux présentations : une boîte simple, ou un coffret pour un cadeau prêt à offrir. Le prix de chaque option est affiché sur la fiche produit.'],
            ['Contact', 'Comment vous contacter ?', 'Le plus simple est WhatsApp ou un appel au 07 66 09 54 06. Vous pouvez aussi utiliser le formulaire de la page Contact ou nous écrire sur Instagram.'],
        ];
    }
}
