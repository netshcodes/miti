import { describe, expect, it } from "vitest";
import {
  adToBs,
  bsToAd,
  getDaysInBsMonth,
  SUPPORTED_BS_RANGE,
} from "../index.js";

const MS_PER_DAY = 86_400_000;

describe("@netsh/miti converter", () => {
  it("round-trips every supported BS day consecutively with no gaps", () => {
    let previousUtcDay: number | undefined;
    let totalDays = 0;

    for (
      let year = SUPPORTED_BS_RANGE.minYear;
      year <= SUPPORTED_BS_RANGE.maxYear;
      year += 1
    ) {
      for (let month = 1; month <= 12; month += 1) {
        const maxDay = getDaysInBsMonth(year, month);
        for (let day = 1; day <= maxDay; day += 1) {
          const ad = bsToAd({ year, month, day });
          const roundTripped = adToBs(ad);
          expect(roundTripped).toEqual({ year, month, day });

          const utcDay = Math.floor(
            Date.UTC(ad.year, ad.month - 1, ad.day) / MS_PER_DAY,
          );
          if (previousUtcDay !== undefined) {
            expect(utcDay - previousUtcDay).toBe(1);
          }
          previousUtcDay = utcDay;
          totalDays += 1;
        }
      }
    }

    expect(totalDays).toBeGreaterThanOrEqual(365);
    expect(SUPPORTED_BS_RANGE).toEqual({ minYear: 1975, maxYear: 2090 });
  });

  it("matches verified 2083 BS dates", () => {
    const anchors = [
      {
        bs: { year: 2083, month: 1, day: 1 },
        ad: { year: 2026, month: 4, day: 14 },
      },
      {
        bs: { year: 2083, month: 3, day: 32 },
        ad: { year: 2026, month: 7, day: 16 },
      },
      {
        bs: { year: 2083, month: 4, day: 1 },
        ad: { year: 2026, month: 7, day: 17 },
      },
      {
        bs: { year: 2083, month: 6, day: 12 },
        ad: { year: 2026, month: 9, day: 28 },
      },
      {
        bs: { year: 2083, month: 8, day: 28 },
        ad: { year: 2026, month: 12, day: 14 },
      },
      {
        bs: { year: 2083, month: 9, day: 1 },
        ad: { year: 2026, month: 12, day: 16 },
      },
      {
        bs: { year: 2083, month: 9, day: 15 },
        ad: { year: 2026, month: 12, day: 30 },
      },
      {
        bs: { year: 2083, month: 9, day: 27 },
        ad: { year: 2027, month: 1, day: 11 },
      },
      {
        bs: { year: 2083, month: 10, day: 1 },
        ad: { year: 2027, month: 1, day: 15 },
      },
      {
        bs: { year: 2083, month: 12, day: 30 },
        ad: { year: 2027, month: 4, day: 13 },
      },
    ] as const;

    for (const anchor of anchors) {
      expect(bsToAd(anchor.bs)).toEqual(anchor.ad);
      expect(adToBs(anchor.ad)).toEqual(anchor.bs);
    }
  });
});
