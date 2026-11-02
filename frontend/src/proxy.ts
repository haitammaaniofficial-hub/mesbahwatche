import { NextResponse, type NextRequest } from "next/server";

/**
 * Optimistic auth redirects based on cookie presence. Real authorization is
 * enforced by the Laravel API on every request.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname.startsWith("/admin") && !pathname.startsWith("/admin/connexion") && !request.cookies.has("mw_admin_token")) {
    return NextResponse.redirect(new URL(`/admin/connexion?redirect=${encodeURIComponent(pathname + search)}`, request.url));
  }

  const authPages = ["/compte/connexion", "/compte/inscription", "/compte/mot-de-passe-oublie", "/compte/reinitialiser"];
  if (pathname.startsWith("/compte") && !authPages.some((p) => pathname.startsWith(p)) && !request.cookies.has("mw_token")) {
    return NextResponse.redirect(new URL(`/compte/connexion?redirect=${encodeURIComponent(pathname)}`, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/compte/:path*", "/admin/:path*"],
};
