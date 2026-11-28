export const CURRENCY = "$";
const nf = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
});
export const price = (n) => nf.format(n);
export const num = (n) => new Intl.NumberFormat("en-US").format(n);
const df = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", timeZone: "UTC" });
const dfLong = new Intl.DateTimeFormat("fr-FR", {
    day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
});
export const dateShort = (iso) => df.format(new Date(iso));
export const dateLong = (iso) => dfLong.format(new Date(iso));
export const initials = (name) => name.split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase();
/** Date « du jour » de la démo, alignée sur les données d'exemple. */
export const DEMO_NOW = Date.UTC(2026, 10, 24, 12);
export const DAY_MS = 86_400_000;
