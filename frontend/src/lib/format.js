const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

export const formatCount = (n) => compact.format(Number(n) || 0);

const currency = import.meta.env.VITE_CURRENCY || "INR";
let priceFmt;
try {
  priceFmt = new Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 2 });
} catch {
  priceFmt = new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" });
}

export const formatPrice = (n) => (n === undefined || n === null || n === "" ? "" : priceFmt.format(Number(n)));

const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const UNITS = [
  ["year", 31536000],
  ["month", 2592000],
  ["week", 604800],
  ["day", 86400],
  ["hour", 3600],
  ["minute", 60],
];

export function timeAgo(date) {
  const secs = Math.round((new Date(date).getTime() - Date.now()) / 1000);
  for (const [unit, size] of UNITS) {
    if (Math.abs(secs) >= size) return rtf.format(Math.round(secs / size), unit);
  }
  return "just now";
}

export const initials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("") || "?";

export const partnerOf = (item) =>
  item?.foodPartner && typeof item.foodPartner === "object"
    ? item.foodPartner
    : item?.foodPartner
    ? { _id: item.foodPartner }
    : null;
