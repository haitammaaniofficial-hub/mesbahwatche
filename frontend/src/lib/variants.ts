import type { Variant } from "@/lib/types";

export function findVariant(variants: Variant[], selection: Record<string, string>): Variant | undefined {
  return variants.find((v) => Object.entries(selection).every(([k, val]) => v.options?.[k] === val));
}
