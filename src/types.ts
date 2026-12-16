export type BsMonth = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export type MonthDays = 29 | 30 | 31 | 32;

export type BsYearRow = readonly [
  MonthDays,
  MonthDays,
  MonthDays,
  MonthDays,
  MonthDays,
  MonthDays,
  MonthDays,
  MonthDays,
  MonthDays,
  MonthDays,
  MonthDays,
  MonthDays,
];

export interface BsDate {
  readonly year: number;
  readonly month: BsMonth;
  readonly day: number;
}

export interface AdDate {
  readonly year: number;
  readonly month: number;
  readonly day: number;
}

export interface BsDateInput {
  readonly year: number;
  readonly month: number;
  readonly day: number;
}

export interface SupportedBsRange {
  readonly minYear: number;
  readonly maxYear: number;
}

export type MitiErrorCode = "OUT_OF_RANGE" | "INVALID_DATE";

export class MitiError extends Error {
  readonly code: MitiErrorCode;

  constructor(code: MitiErrorCode, message: string) {
    super(message);
    this.name = "MitiError";
    this.code = code;
  }
}

export type Result<T, E = MitiError> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: E };
