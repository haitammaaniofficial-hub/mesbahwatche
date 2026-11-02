export const COOKIE = {
  token: "mw_token",
  adminToken: "mw_admin_token",
  cart: "mw_cart",
} as const;

export const cookieOptions = (maxAge: number) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge,
});
