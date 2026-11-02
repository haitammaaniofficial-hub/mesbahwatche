import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, cookieOptions } from "@/lib/cookies";
import { API_URL, forwardedHeaders, isSameOrigin } from "@/lib/api/upstream";

/*
 * Authentication BFF. Tokens issued by Laravel Sanctum are stored in
 * httpOnly cookies and never exposed to client-side JavaScript.
 *   POST /api/auth/login | register | logout | admin-login | admin-logout
 *   GET  /api/auth/me | admin-me
 */

const DAY = 60 * 60 * 24;

const LOGIN_ACTIONS = {
  login: { path: "/api/v1/auth/login", cookie: COOKIE.token, maxAge: 30 * DAY },
  register: { path: "/api/v1/auth/register", cookie: COOKIE.token, maxAge: 30 * DAY },
  "admin-login": { path: "/api/v1/admin/auth/login", cookie: COOKIE.adminToken, maxAge: DAY / 2 },
} as const;

const LOGOUT_ACTIONS = {
  logout: COOKIE.token,
  "admin-logout": COOKIE.adminToken,
} as const;

export async function POST(req: NextRequest, ctx: RouteContext<"/api/auth/[action]">) {
  const { action } = await ctx.params;
  if (!isSameOrigin(req)) {
    return NextResponse.json({ message: "Origine non autorisée." }, { status: 403 });
  }

  if (action in LOGIN_ACTIONS) {
    const config = LOGIN_ACTIONS[action as keyof typeof LOGIN_ACTIONS];
    const upstream = await fetch(`${API_URL}${config.path}`, {
      method: "POST",
      headers: { ...forwardedHeaders(req), "Content-Type": "application/json" },
      body: await req.text(),
      cache: "no-store",
    });
    const body = await upstream.json().catch(() => ({}));
    if (!upstream.ok) return NextResponse.json(body, { status: upstream.status });

    const res = NextResponse.json({ user: body.user }, { status: upstream.status });
    res.cookies.set(config.cookie, body.token, cookieOptions(config.maxAge));
    return res;
  }

  if (action in LOGOUT_ACTIONS) {
    const cookie = LOGOUT_ACTIONS[action as keyof typeof LOGOUT_ACTIONS];
    const token = req.cookies.get(cookie)?.value;
    if (token) {
      await fetch(`${API_URL}/api/v1/auth/logout`, {
        method: "POST",
        headers: { ...forwardedHeaders(req), Authorization: `Bearer ${token}` },
        cache: "no-store",
      }).catch(() => undefined);
    }
    const res = NextResponse.json({ ok: true });
    res.cookies.set(cookie, "", cookieOptions(0));
    if (cookie === COOKIE.token) res.cookies.set(COOKIE.cart, "", cookieOptions(0));
    return res;
  }

  return NextResponse.json({ message: "Action inconnue." }, { status: 404 });
}

export async function GET(req: NextRequest, ctx: RouteContext<"/api/auth/[action]">) {
  const { action } = await ctx.params;
  const cookie = action === "admin-me" ? COOKIE.adminToken : action === "me" ? COOKIE.token : null;
  if (!cookie) return NextResponse.json({ message: "Action inconnue." }, { status: 404 });

  const token = req.cookies.get(cookie)?.value;
  if (!token) return NextResponse.json({ user: null });

  const upstream = await fetch(`${API_URL}/api/v1/auth/me`, {
    headers: { ...forwardedHeaders(req), Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  if (!upstream.ok) {
    const res = NextResponse.json({ user: null });
    if (upstream.status === 401 || upstream.status === 403) res.cookies.set(cookie, "", cookieOptions(0));
    return res;
  }

  const user = await upstream.json();
  if (action === "admin-me" && user.role === "customer") return NextResponse.json({ user: null });
  return NextResponse.json({ user }, { headers: { "Cache-Control": "no-store" } });
}
