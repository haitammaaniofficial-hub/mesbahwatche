import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";

const ALLOWED = new Set(["catalog", "content", "settings"]);

/** Lets the Laravel API (or a deploy hook) purge storefront caches. */
export async function POST(req: NextRequest) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || req.headers.get("x-revalidate-secret") !== secret) {
    return NextResponse.json({ message: "Non autorisé." }, { status: 401 });
  }
  const { tags } = (await req.json().catch(() => ({}))) as { tags?: string[] };
  const valid = (tags ?? []).filter((t) => ALLOWED.has(t) || t.startsWith("product:"));
  valid.forEach((tag) => revalidateTag(tag, { expire: 0 }));
  return NextResponse.json({ revalidated: valid });
}
