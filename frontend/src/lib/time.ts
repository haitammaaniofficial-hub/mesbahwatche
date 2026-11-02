import { cacheLife } from "next/cache";

/** Current year, cached so it can be part of prerendered shells. */
export async function currentYear(): Promise<number> {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}
