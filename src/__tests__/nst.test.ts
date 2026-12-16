import { describe, expect, it } from "vitest";
import {
  formatNstTime,
  getAdDateInNst,
  toDevanagariDigits,
  todayInNst,
} from "../index.js";

describe("@netsh/miti Nepal Standard Time helpers", () => {
  it("rolls over to the next BS day at 18:15 UTC (00:00 NPT)", () => {
    const beforeMidnight = new Date("2026-12-15T18:14:59.000Z");
    const atMidnight = new Date("2026-12-15T18:15:00.000Z");

    expect(getAdDateInNst(beforeMidnight)).toEqual({
      year: 2026,
      month: 12,
      day: 15,
    });
    expect(todayInNst(beforeMidnight)).toEqual({
      year: 2083,
      month: 8,
      day: 29,
    });

    expect(getAdDateInNst(atMidnight)).toEqual({
      year: 2026,
      month: 12,
      day: 16,
    });
    expect(todayInNst(atMidnight)).toEqual({ year: 2083, month: 9, day: 1 });
  });

  it("stays accurate across US fall-back Daylight Saving Time", () => {
    const usDstFallBack = new Date("2026-11-01T06:30:00.000Z");

    expect(getAdDateInNst(usDstFallBack)).toEqual({
      year: 2026,
      month: 11,
      day: 1,
    });
    expect(todayInNst(usDstFallBack)).toEqual({
      year: 2083,
      month: 7,
      day: 15,
    });
  });

  it("formats Nepal Standard Time without timezone drift", () => {
    const instant = new Date("2026-12-16T14:17:00.000Z");

    expect(formatNstTime(instant)).toMatch(/^8:02\sPM$/);
  });

  it("converts ASCII digits to Devanagari numerals", () => {
    expect(toDevanagariDigits(2083)).toBe("२०८३");
    expect(toDevanagariDigits("Poush 1, 2083")).toBe("Poush १, २०८३");
    expect(toDevanagariDigits("0123456789")).toBe("०१२३४५६७८९");
  });
});
