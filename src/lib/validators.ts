export function cleanText(value: unknown, max: number) {
  return String(value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
}

export function cleanMultiline(value: unknown, max: number) {
  return String(value ?? "").replace(/\r\n/g, "\n").trim().slice(0, max);
}

export function cleanEmail(value: unknown) {
  return String(value ?? "").trim().toLowerCase().slice(0, 160);
}

export function validEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function cleanMedicine(value: unknown) {
  const text = String(value ?? "").replace(/\s+/g, " ").trim();
  if (/[\u0000-\u001F]/.test(text)) return "";
  return text;
}

export function cleanSymptom(value: unknown): string | null {
  const text = String(value ?? "").trim();
  if (!text) return "";
  if (!/^[A-Za-z][A-Za-z'-]{0,39}$/.test(text)) return null;
  return text;
}

export function cleanDay(value: unknown) {
  const text = String(value ?? "").trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!match) return "";
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 2000 || year > 2100) return "";
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return "";
  return text;
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function safeNext(value: unknown) {
  const next = String(value ?? "");
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return "/dashboard";
  return next;
}

export function cleanPath(value: unknown) {
  const text = String(value ?? "").trim().slice(0, 200);
  if (!text.startsWith("/")) return "";
  if (text.includes("..") || /\s/.test(text)) return "";
  return text;
}
