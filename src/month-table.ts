import type { AdDate, BsYearRow } from "./types.js";

export interface CalendarAnchor {
  readonly bsYear: number;
  readonly adDate: AdDate;
}

export const BS_CALENDAR_ANCHOR: CalendarAnchor = {
  bsYear: 2083,
  adDate: { year: 2026, month: 4, day: 14 },
};

export const BS_MONTH_TABLE: Readonly<Record<number, BsYearRow>> = {
  2083: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
};
