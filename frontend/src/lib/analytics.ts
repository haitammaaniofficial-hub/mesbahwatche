/*
 * Lightweight analytics facade. Events go to window.dataLayer and, when the
 * visitor has consented and the IDs are configured, to Meta Pixel / GA4.
 * First-touch attribution (UTM, referrer) is attached to orders so the admin
 * can see which social channel converts into delivered orders.
 */

type Params = Record<string, unknown>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    fbq?: (...args: unknown[]) => void;
    gtag?: (...args: unknown[]) => void;
  }
}

const ATTRIBUTION_KEY = "mw_attribution";
const ATTRIBUTION_TTL = 30 * 24 * 60 * 60 * 1000;
const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content"] as const;

const META_EVENTS: Record<string, string> = {
  view_item: "ViewContent",
  add_to_cart: "AddToCart",
  begin_checkout: "InitiateCheckout",
  purchase: "Purchase",
  search: "Search",
  add_to_wishlist: "AddToWishlist",
};

export function track(event: string, params: Params = {}): void {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer ?? [];
  window.dataLayer.push({ event, ...params });
  window.gtag?.("event", event, params);
  const metaEvent = META_EVENTS[event];
  if (metaEvent) {
    window.fbq?.("track", metaEvent, {
      value: params.value,
      currency: params.currency ?? "MAD",
      content_ids: params.content_ids,
      content_type: "product",
    });
  }
}

export function captureAttribution(): void {
  if (typeof window === "undefined") return;
  try {
    const url = new URL(window.location.href);
    const fromUrl = Object.fromEntries(
      UTM_KEYS.map((k) => [k, url.searchParams.get(k)]).filter(([, v]) => v),
    ) as Record<string, string>;
    if (!fromUrl.utm_source && url.searchParams.get("fbclid")) fromUrl.utm_source = "facebook";
    if (!fromUrl.utm_source && url.searchParams.get("ttclid")) fromUrl.utm_source = "tiktok";

    const existing = readAttribution();
    // First touch wins unless a new campaign link is clicked.
    if (existing && !fromUrl.utm_source) return;

    const referrer = document.referrer && !document.referrer.startsWith(window.location.origin) ? document.referrer : "";
    const value = {
      ...fromUrl,
      ...(referrer ? { referrer: referrer.slice(0, 250) } : {}),
      landing: url.pathname.slice(0, 250),
      at: Date.now(),
    };
    localStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(value));
  } catch {
    // storage unavailable (private mode)
  }
}

function readAttribution(): Record<string, string | number> | null {
  try {
    const raw = localStorage.getItem(ATTRIBUTION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Date.now() - parsed.at > ATTRIBUTION_TTL) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function getAttribution(): Record<string, string> | undefined {
  const data = readAttribution();
  if (!data) return undefined;
  const { at: _at, ...rest } = data;
  void _at;
  return Object.fromEntries(Object.entries(rest).map(([k, v]) => [k, String(v)]));
}
