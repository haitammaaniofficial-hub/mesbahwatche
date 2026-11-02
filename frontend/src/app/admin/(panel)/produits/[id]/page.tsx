"use client";

import { useParams } from "next/navigation";
import { ProductForm } from "@/components/admin/product-form";
import { Skeleton } from "@/components/ui/skeleton";
import { useResource } from "@/lib/admin/use-resource";
import type { Product } from "@/lib/types";

export default function EditProductPage() {
  const { id } = useParams<{ id: string }>();
  const { data, error } = useResource<Product>(`/admin/products/${id}`);
  if (error) return <p className="text-danger">{error}</p>;
  if (!data) return <Skeleton className="h-[80vh] w-full" />;
  return <ProductForm key={data.id} product={data} />;
}
