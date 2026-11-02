import { CmsPage, cmsMetadata } from "@/components/content/cms-page";

export const generateMetadata = () => cmsMetadata("a-propos");

export default function AboutPage() {
  return <CmsPage slug="a-propos" eyebrow="La maison" />;
}
