import { CmsPage, cmsMetadata } from "@/components/content/cms-page";

export const generateMetadata = () => cmsMetadata("conditions");

export default function TermsPage() {
  return <CmsPage slug="conditions" eyebrow="Informations légales" />;
}
