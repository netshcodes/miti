import { BS_CALENDAR_ANCHOR, BS_MONTH_TABLE } from "./month-table.js";
import {
  type AdDate,
  type BsDate,
  type BsDateInput,
  type BsMonth,
  type BsYearRow,
  MitiError,
  type MonthDays,
  type Result,
  type SupportedBsRange,
} from "./types.js";

const MS_PER_DAY = 86_400_000;

const BS_MONTHS: readonly BsMonth[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

interface IndexedBsYear {
  readonly year: number;
  readonly startUtcDay: number;
  readonly endUtcDay: number;
  readonly row: BsYearRow;
}

function toUtcDayNumber(ad: AdDate): number {
  return Math.floor(Date.UTC(ad.year, ad.month - 1, ad.day) / MS_PER_DAY);
}

function fromUtcDayNumber(utcDay: number): AdDate {
  const date = new Date(utcDay * MS_PER_DAY);
  return {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
  };
}

function sumYearDays(row: BsYearRow): number {
  let total = 0;
  for (const days of row) {
    total += days;
  }
  return total;
}

function buildYearIndex(): {
  readonly byYear: ReadonlyMap<number, IndexedBsYear>;
  readonly sorted: readonly IndexedBsYear[];
  readonly minBsYear: number;
  readonly maxBsYear: number;
  readonly minUtcDay: number;
  readonly maxUtcDay: number;
} {
  const years = Object.keys(BS_MONTH_TABLE)
    .map(Number)
    .sort((a, b) => a - b);

  const anchorIndex = years.indexOf(BS_CALENDAR_ANCHOR.bsYear);
  if (anchorIndex === -1) {
    throw new MitiError(
      "INVALID_DATE",
      `Anchor year ${BS_CALENDAR_ANCHOR.bsYear} is missing from BS_MONTH_TABLE.`,
    );
  }

  const startDays = new Map<number, number>();
  const anchorUtcDay = toUtcDayNumber(BS_CALENDAR_ANCHOR.adDate);
  startDays.set(BS_CALENDAR_ANCHOR.bsYear, anchorUtcDay);

  let cursor = anchorUtcDay;
  for (let i = anchorIndex; i < years.length - 1; i += 1) {
    const year = years[i];
    const nextYear = years[i + 1];
    if (year === undefined || nextYear === undefined) continue;
    const row = BS_MONTH_TABLE[year];
    if (row === undefined) continue;
    cursor += sumYearDays(row);
    startDays.set(nextYear, cursor);
  }

  cursor = anchorUtcDay;
  for (let i = anchorIndex - 1; i >= 0; i -= 1) {
    const year = years[i];
    if (year === undefined) continue;
    const row = BS_MONTH_TABLE[year];
    if (row === undefined) continue;
    cursor -= sumYearDays(row);
    startDays.set(year, cursor);
  }

  const byYear = new Map<number, IndexedBsYear>();
  const sorted: IndexedBsYear[] = [];

  for (const year of years) {
    const row = BS_MONTH_TABLE[year];
    const startUtcDay = startDays.get(year);
    if (row === undefined || startUtcDay === undefined) continue;
    const entry: IndexedBsYear = {
      year,
      startUtcDay,
      endUtcDay: startUtcDay + sumYearDays(row) - 1,
      row,
    };
    byYear.set(year, entry);
    sorted.push(entry);
  }

  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  if (first === undefined || last === undefined) {
    throw new MitiError(
      "INVALID_DATE",
      "BS_MONTH_TABLE must contain at least one year.",
    );
  }

  return {
    byYear,
    sorted,
    minBsYear: first.year,
    maxBsYear: last.year,
    minUtcDay: first.startUtcDay,
    maxUtcDay: last.endUtcDay,
  };
}

const INDEX = buildYearIndex();

export const SUPPORTED_BS_RANGE: SupportedBsRange = {
  minYear: INDEX.minBsYear,
  maxYear: INDEX.maxBsYear,
};

function parseBsMonth(month: number): BsMonth | undefined {
  if (!Number.isInteger(month) || month < 1 || month > 12) {
    return undefined;
  }
  return BS_MONTHS[month - 1];
}

export function getDaysInBsMonth(year: number, month: number): MonthDays {
  const entry = INDEX.byYear.get(year);
  if (entry === undefined) {
    throw new MitiError(
      "OUT_OF_RANGE",
      `Supported range is ${INDEX.minBsYear} BS to ${INDEX.maxBsYear} BS.`,
    );
  }
  const validMonth = parseBsMonth(month);
  if (validMonth === undefined) {
    throw new MitiError("INVALID_DATE", `Invalid BS month: ${month}.`);
  }
  const days = entry.row[validMonth - 1];
  if (days === undefined) {
    throw new MitiError("INVALID_DATE", `Invalid BS month: ${month}.`);
  }
  return days;
}

export function safeBsToAd(input: BsDateInput): Result<AdDate> {
  if (
    !Number.isInteger(input.year) ||
    !Number.isInteger(input.month) ||
    !Number.isInteger(input.day)
  ) {
    return {
      ok: false,
      error: new MitiError("INVALID_DATE", "BS date fields must be integers."),
    };
  }

  const entry = INDEX.byYear.get(input.year);
  if (entry === undefined) {
    return {
      ok: false,
      error: new MitiError(
        "OUT_OF_RANGE",
        `Supported range is ${INDEX.minBsYear} BS to ${INDEX.maxBsYear} BS.`,
      ),
    };
  }

  const validMonth = parseBsMonth(input.month);
  if (validMonth === undefined) {
    return {
      ok: false,
      error: new MitiError("INVALID_DATE", `Invalid BS month: ${input.month}.`),
    };
  }

  const maxDay = entry.row[validMonth - 1];
  if (maxDay === undefined || input.day < 1 || input.day > maxDay) {
    return {
      ok: false,
      error: new MitiError(
        "INVALID_DATE",
        `Invalid BS day ${input.day} for ${input.year}-${validMonth}.`,
      ),
    };
  }

  let offset = input.day - 1;
  for (let m = 0; m < validMonth - 1; m += 1) {
    const monthLength = entry.row[m];
    if (monthLength !== undefined) {
      offset += monthLength;
    }
  }

  return {
    ok: true,
    value: fromUtcDayNumber(entry.startUtcDay + offset),
  };
}

export function bsToAd(input: BsDateInput): AdDate {
  const result = safeBsToAd(input);
  if (!result.ok) {
    throw result.error;
  }
  return result.value;
}

function isValidAdDate(input: AdDate): boolean {
  if (
    !Number.isInteger(input.year) ||
    !Number.isInteger(input.month) ||
    !Number.isInteger(input.day)
  ) {
    return false;
  }
  if (input.month < 1 || input.month > 12 || input.day < 1 || input.day > 31) {
    return false;
  }
  const check = new Date(Date.UTC(input.year, input.month - 1, input.day));
  return (
    check.getUTCFullYear() === input.year &&
    check.getUTCMonth() + 1 === input.month &&
    check.getUTCDate() === input.day
  );
}

export function safeAdToBs(input: AdDate): Result<BsDate> {
  if (!isValidAdDate(input)) {
    return {
      ok: false,
      error: new MitiError(
        "INVALID_DATE",
        `Invalid Gregorian date: ${input.year}-${input.month}-${input.day}.`,
      ),
    };
  }

  const targetUtcDay = toUtcDayNumber(input);
  if (targetUtcDay < INDEX.minUtcDay || targetUtcDay > INDEX.maxUtcDay) {
    return {
      ok: false,
      error: new MitiError(
        "OUT_OF_RANGE",
        `Date is outside supported BS range ${INDEX.minBsYear} BS to ${INDEX.maxBsYear} BS.`,
      ),
    };
  }

  let low = 0;
  let high = INDEX.sorted.length - 1;
  let matched: IndexedBsYear | undefined;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const candidate = INDEX.sorted[mid];
    if (candidate === undefined) break;

    if (targetUtcDay < candidate.startUtcDay) {
      high = mid - 1;
    } else if (targetUtcDay > candidate.endUtcDay) {
      low = mid + 1;
    } else {
      matched = candidate;
      break;
    }
  }

  if (matched === undefined) {
    return {
      ok: false,
      error: new MitiError(
        "OUT_OF_RANGE",
        "Date is outside supported BS range.",
      ),
    };
  }

  let remaining = targetUtcDay - matched.startUtcDay;
  for (let m = 0; m < 12; m += 1) {
    const monthLength = matched.row[m];
    const bsMonth = BS_MONTHS[m];
    if (monthLength === undefined || bsMonth === undefined) continue;
    if (remaining < monthLength) {
      return {
        ok: true,
        value: {
          year: matched.year,
          month: bsMonth,
          day: remaining + 1,
        },
      };
    }
    remaining -= monthLength;
  }

  return {
    ok: false,
    error: new MitiError("INVALID_DATE", "Unable to resolve BS month."),
  };
}

export function adToBs(input: AdDate): BsDate {
  const result = safeAdToBs(input);
  if (!result.ok) {
    throw result.error;
  }
  return result.value;
}
