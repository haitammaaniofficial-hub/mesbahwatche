import { CmsPage, cmsMetadata } from "@/components/content/cms-page";

export const generateMetadata = () => cmsMetadata("confidentialite");

export default function PrivacyPage() {
  return <CmsPage slug="confidentialite" eyebrow="Informations légales" />;
}
