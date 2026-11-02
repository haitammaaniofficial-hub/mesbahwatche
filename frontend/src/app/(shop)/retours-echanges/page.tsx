import { CmsPage, cmsMetadata } from "@/components/content/cms-page";

export const generateMetadata = () => cmsMetadata("retours-echanges");

export default function ReturnsPage() {
  return <CmsPage slug="retours-echanges" eyebrow="Service client" />;
}
