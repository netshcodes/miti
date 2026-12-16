import { describe, expect, it } from "vitest";
import {
  adToBs,
  bsToAd,
  getDaysInBsMonth,
  MitiError,
  safeAdToBs,
  safeBsToAd,
  SUPPORTED_BS_RANGE,
} from "../index.js";

describe("@netsh/miti boundary and input validation", () => {
  it("returns OUT_OF_RANGE for years outside the table", () => {
    const below = safeBsToAd({
      year: SUPPORTED_BS_RANGE.minYear - 1,
      month: 12,
      day: 30,
    });
    expect(below.ok).toBe(false);
    if (!below.ok) {
      expect(below.error).toBeInstanceOf(MitiError);
      expect(below.error.code).toBe("OUT_OF_RANGE");
    }

    const above = safeBsToAd({
      year: SUPPORTED_BS_RANGE.maxYear + 1,
      month: 1,
      day: 1,
    });
    expect(above.ok).toBe(false);
    if (!above.ok) {
      expect(above.error.code).toBe("OUT_OF_RANGE");
    }

    const adOutOfRange = safeAdToBs({ year: 2099, month: 1, day: 1 });
    expect(adOutOfRange.ok).toBe(false);
    if (!adOutOfRange.ok) {
      expect(adOutOfRange.error.code).toBe("OUT_OF_RANGE");
    }
  });

  it("returns INVALID_DATE for bad months, days, non-leap Feb 29, and non-integers", () => {
    const cases = [
      safeBsToAd({ year: 2083, month: 0, day: 1 }),
      safeBsToAd({ year: 2083, month: 13, day: 1 }),
      safeBsToAd({ year: 2083, month: 8, day: 30 }),
      safeBsToAd({ year: 2083, month: 1, day: 0 }),
      safeBsToAd({ year: 2083, month: 1.5, day: 1 }),
      safeBsToAd({ year: Number.NaN, month: 1, day: 1 }),
      safeAdToBs({ year: 2026, month: 2, day: 29 }),
      safeAdToBs({ year: 2026, month: 4, day: 31 }),
      safeAdToBs({ year: 2026, month: 13, day: 1 }),
    ];

    for (const result of cases) {
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBeInstanceOf(MitiError);
        expect(result.error.code).toBe("INVALID_DATE");
      }
    }
  });

  it("throws MitiError from throwing helpers", () => {
    expect(() => bsToAd({ year: 2105, month: 1, day: 1 })).toThrow(MitiError);
    expect(() => adToBs({ year: 2026, month: 2, day: 29 })).toThrow(MitiError);
    expect(() => getDaysInBsMonth(2083, 13)).toThrow(MitiError);
    expect(() => getDaysInBsMonth(2105, 1)).toThrow(MitiError);
  });
});
