import { adToBs } from "./converter.js";
import type { AdDate, BsDate } from "./types.js";

const NST_TIME_ZONE = "Asia/Kathmandu";

const NST_DATE_PARTS_FORMATTER = new Intl.DateTimeFormat("en-US", {
  timeZone: NST_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const NST_TIME_FORMATTER = new Intl.DateTimeFormat("en-US", {
  timeZone: NST_TIME_ZONE,
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

const DEVANAGARI_DIGITS = [
  "०",
  "१",
  "२",
  "३",
  "४",
  "५",
  "६",
  "७",
  "८",
  "९",
] as const;

export function getAdDateInNst(instant: Date = new Date()): AdDate {
  const parts = NST_DATE_PARTS_FORMATTER.formatToParts(instant);
  let year = 0;
  let month = 0;
  let day = 0;

  for (const part of parts) {
    if (part.type === "year") year = Number(part.value);
    if (part.type === "month") month = Number(part.value);
    if (part.type === "day") day = Number(part.value);
  }

  return { year, month, day };
}

export function todayInNst(instant: Date = new Date()): BsDate {
  return adToBs(getAdDateInNst(instant));
}

export function formatNstTime(instant: Date = new Date()): string {
  return NST_TIME_FORMATTER.format(instant);
}

export function toDevanagariDigits(value: number | string): string {
  const text = String(value);
  let output = "";
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    if (code >= 48 && code <= 57) {
      output += DEVANAGARI_DIGITS[code - 48] ?? text[i] ?? "";
    } else {
      output += text[i] ?? "";
    }
  }
  return output;
}
