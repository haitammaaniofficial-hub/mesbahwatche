const moneyFormatter = new Intl.NumberFormat("fr-MA", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** 1250 → "1 250,00 MAD" */
export function formatMoney(value: number | null | undefined, currency = "MAD"): string {
  if (value === null || value === undefined) return "—";
  return `${moneyFormatter.format(value).replace(/ | /g, " ")} ${currency}`;
}

export function formatDate(value: string | null | undefined, withTime = false): string {
  if (!value) return "—";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  }).format(new Date(value));
}

export function discountPercent(price: number, compareAt: number | null): number | null {
  if (!compareAt || compareAt <= price) return null;
  return Math.round((1 - price / compareAt) * 100);
}

/** "+212766095406" → "https://wa.me/212766095406?text=…" */
export function whatsappLink(phone: string | null | undefined, text?: string): string | null {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

/** "0766095406" or "+212766095406" → "07 66 09 54 06". */
export function formatPhone(phone: string): string {
  const raw = phone.replace(/\D/g, "");
  const d = raw.length === 12 && raw.startsWith("212") ? `0${raw.slice(3)}` : raw;
  return d.length === 10 ? d.replace(/(\d{2})(?=\d)/g, "$1 ").trim() : phone;
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count > 1 ? plural : singular}`;
}
