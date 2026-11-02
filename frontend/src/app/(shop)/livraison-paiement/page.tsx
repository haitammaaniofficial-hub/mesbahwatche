import { CmsPage, cmsMetadata } from "@/components/content/cms-page";

export const generateMetadata = () => cmsMetadata("livraison-paiement");

export default function DeliveryPage() {
  return <CmsPage slug="livraison-paiement" eyebrow="Service client" />;
}
