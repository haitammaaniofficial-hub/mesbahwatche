import type { ReactNode } from "react";
import { SectionHeading } from "@/components/ui/section-heading";
import type { ProductCard as ProductCardType } from "@/lib/types";
import { ProductCarousel } from "./product-carousel";

export function ProductRail({
  eyebrow,
  title,
  description,
  products,
  href,
  className,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  products: ProductCardType[];
  href?: string;
  className?: string;
  /** Rendered below the product carousel, inside the same section. */
  children?: ReactNode;
}) {
  if (!products.length) return null;
  return (
    <section className={className ?? "container-luxe py-16 md:py-24"}>
      <SectionHeading eyebrow={eyebrow} title={title} description={description} href={href} />
      <ProductCarousel products={products.slice(0, 8)} label={title} />
      {children}
    </section>
  );
}
