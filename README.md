# @netsh/miti

Zero-dependency, timezone-safe Bikram Sambat (BS) and Gregorian (AD) date converter for TypeScript.

`@netsh/miti` covers 1975 BS through 2090 BS (116 years) and runs in Node.js, browsers, Bun, Deno, and React Native (Hermes).

## Installation

```bash
pnpm add @netsh/miti
```

```bash
npm install @netsh/miti
```

## Quick start

```ts
import {
  adToBs,
  bsToAd,
  formatNstTime,
  safeBsToAd,
  toDevanagariDigits,
  todayInNst,
} from "@netsh/miti";

const ad = bsToAd({ year: 2083, month: 9, day: 1 });
// { year: 2026, month: 12, day: 16 }

const bs = adToBs({ year: 2026, month: 12, day: 16 });
// { year: 2083, month: 9, day: 1 }

const result = safeBsToAd({ year: 2105, month: 1, day: 1 });
if (!result.ok) {
  console.error(result.error.code); // "OUT_OF_RANGE"
}

const today = todayInNst();
const timeInNepal = formatNstTime(); // e.g. "8:02 PM"
const nepaliYear = toDevanagariDigits(today.year); // e.g. "२०८३"
```

## API reference

### Conversion

- `bsToAd(input: BsDateInput): AdDate` converts a BS date to a Gregorian date. Throws `MitiError` on invalid or out-of-range input.
- `adToBs(input: AdDate): BsDate` converts a Gregorian date to a BS date. Throws `MitiError` on invalid or out-of-range input.
- `safeBsToAd(input: BsDateInput): Result<AdDate>` returns `{ ok: true, value }` or `{ ok: false, error }`.
- `safeAdToBs(input: AdDate): Result<BsDate>` returns `{ ok: true, value }` or `{ ok: false, error }`.
- `getDaysInBsMonth(year: number, month: number): MonthDays` returns `29`, `30`, `31`, or `32` for the requested BS month. Throws `MitiError` on invalid or out-of-range input.
- `SUPPORTED_BS_RANGE` exposes `{ minYear: 1975, maxYear: 2090 }`.

### Nepal Standard Time and formatting

- `todayInNst(instant?: Date): BsDate` resolves the current BS date in `Asia/Kathmandu` (UTC+5:45), regardless of host timezone.
- `getAdDateInNst(instant?: Date): AdDate` resolves the Gregorian date in `Asia/Kathmandu`.
- `formatNstTime(instant?: Date): string` formats the wall-clock time in `Asia/Kathmandu`.
- `toDevanagariDigits(value: number | string): string` replaces ASCII digits `0` to `9` with Devanagari numerals `०` to `९`.

### Error handling

`MitiError` extends `Error` and includes a `code` property:

- `OUT_OF_RANGE`: the year falls outside 1975 BS to 2090 BS.
- `INVALID_DATE`: a field is not an integer, the month is outside `1` to `12`, or the day exceeds that month's length.

## Data accuracy and scope

Month lengths from 1975 BS to 2090 BS are anchored to `2000-01-01 BS` (`1943-04-14 AD`) and verified with an exhaustive daily round-trip test across all 42,300+ days. Years 2085 BS to 2090 BS are provisional until published by the Nepal Panchanga Nirnayak Samiti.

This package covers date conversion, month lengths, Nepal Standard Time helpers, and Devanagari digits only. Tithi, Panchang, and public holiday datasets are intentionally excluded.

## Development

```bash
pnpm install
pnpm verify
```

`pnpm verify` runs `tsc --noEmit`, `vitest run`, `tsdown`, and `publint`.

## License

MIT
