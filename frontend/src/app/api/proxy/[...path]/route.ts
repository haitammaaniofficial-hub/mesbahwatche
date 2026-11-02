import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, cookieOptions } from "@/lib/cookies";
import { API_URL, forwardedHeaders, isSameOrigin } from "@/lib/api/upstream";

/*
 * Same-origin proxy to the Laravel API. It attaches the bearer token and
 * cart token from httpOnly cookies, rejects cross-site mutations (CSRF) and
 * revalidates cached storefront data after back-office writes.
 */

const CART_HEADER = "x-cart-token";
const SAFE_METHODS = new Set(["GET", "HEAD"]);

/** Which cached tags a successful admin write invalidates. */
function tagsFor(path: string): string[] {
  if (path.startsWith("v1/admin/settings") || path.startsWith("v1/admin/shipping-methods")) return ["settings"];
  if (/^v1\/admin\/(banners|pages|faqs)/.test(path)) return ["content"];
  if (/^v1\/admin\/(products|categories|collections|brands|inventory|reviews|uploads)/.test(path)) return ["catalog"];
  return [];
}

async function handle(req: NextRequest, ctx: RouteContext<"/api/proxy/[...path]">) {
  const { path: segments } = await ctx.params;
  const path = segments.map(encodeURIComponent).join("/");
  const method = req.method.toUpperCase();

  if (!path.startsWith("v1/")) return NextResponse.json({ message: "Introuvable." }, { status: 404 });
  if (!SAFE_METHODS.has(method) && !isSameOrigin(req)) {
    return NextResponse.json({ message: "Origine non autorisée." }, { status: 403 });
  }

  const isAdmin = path.startsWith("v1/admin/");
  const token = req.cookies.get(isAdmin ? COOKIE.adminToken : COOKIE.token)?.value;
  const cartToken = req.cookies.get(COOKIE.cart)?.value;

  const headers: Record<string, string> = forwardedHeaders(req);
  const contentType = req.headers.get("content-type");
  if (contentType) headers["Content-Type"] = contentType;
  if (token) headers.Authorization = `Bearer ${token}`;
  if (cartToken && !isAdmin) headers["X-Cart-Token"] = cartToken;

  const upstream = await fetch(`${API_URL}/api/${path}${req.nextUrl.search}`, {
    method,
    headers,
    body: SAFE_METHODS.has(method) ? undefined : await req.arrayBuffer(),
    cache: "no-store",
    redirect: "manual",
  });

  const responseHeaders = new Headers({ "Cache-Control": "no-store" });
  for (const name of ["content-type", "content-disposition", "retry-after"]) {
    const value = upstream.headers.get(name);
    if (value) responseHeaders.set(name, value);
  }

  const res = new NextResponse(upstream.status === 204 ? null : upstream.body, {
    status: upstream.status,
    headers: responseHeaders,
  });

  const newCartToken = upstream.headers.get(CART_HEADER);
  if (newCartToken && newCartToken !== cartToken) {
    res.cookies.set(COOKIE.cart, newCartToken, cookieOptions(60 * 60 * 24 * 30));
  }
  if (upstream.status === 401 && token) {
    res.cookies.set(isAdmin ? COOKIE.adminToken : COOKIE.token, "", cookieOptions(0));
  }

  if (isAdmin && !SAFE_METHODS.has(method) && upstream.ok) {
    for (const tag of tagsFor(path)) revalidateTag(tag, { expire: 0 });
  }
  if (path === "v1/checkout" && upstream.ok) {
    revalidateTag("catalog", "max");
  }

  return res;
}

export const GET = handle;
export const POST = handle;
export const PUT = handle;
export const PATCH = handle;
export const DELETE = handle;
