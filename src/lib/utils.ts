import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Locale } from "../i18n/config";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Comparator for sorting by date, newest first */
export function compareByDateDesc(
  a: { date: string },
  b: { date: string },
): number {
  return new Date(b.date).getTime() - new Date(a.date).getTime();
}

// Pinned so the output doesn't depend on the build machine's TZ (UTC on CI)
const TIME_ZONE = "Asia/Tokyo";

/** Display date in JST, e.g. "2026年2月25日" / "Feb 25, 2026" */
export function formatDate(date: string, locale: Locale): string {
  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: TIME_ZONE,
  }).format(new Date(date));
}

/** JST date as YYYY-MM-DD for the <time datetime> attribute */
export function toDateAttr(date: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(
    new Date(date),
  );
}

/** Time from a YYYY-MM month to now in JST, counting both end months, e.g. "1年9ヶ月" / "1 year 9 months" */
export function formatMonthsSince(
  since: string,
  now: Date,
  locale: Locale,
): string {
  const [startYear, startMonth] = since.split("-").map(Number);
  const [year, month] = toDateAttr(now.toISOString()).split("-").map(Number);
  const total = (year - startYear) * 12 + month - startMonth + 1;
  const years = Math.floor(total / 12);
  const months = total % 12;

  if (locale === "ja") {
    return `${years ? `${years}年` : ""}${months ? `${months}ヶ月` : ""}`;
  }
  return [
    years && `${years} ${years === 1 ? "year" : "years"}`,
    months && `${months} ${months === 1 ? "month" : "months"}`,
  ]
    .filter(Boolean)
    .join(" ");
}
