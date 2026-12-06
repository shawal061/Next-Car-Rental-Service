import { describe, expect, it } from "vitest";
import { calculateQuote, extraOptions } from "./pricing";

describe("calculateQuote", () => {
  it("multiplies the daily rate by the number of days", () => {
    const quote = calculateQuote({ dailyRate: 45, days: 3, extras: [] });
    expect(quote.baseCents).toBe(13_500);
    expect(quote.discountCents).toBe(0);
    expect(quote.extrasCents).toBe(0);
    expect(quote.totalCents).toBe(13_500);
  });

  it("applies the weekly discount from 7 days, to the car only", () => {
    const six = calculateQuote({ dailyRate: 50, days: 6, extras: ["child-seat"] });
    expect(six.discountCents).toBe(0);

    const seven = calculateQuote({ dailyRate: 50, days: 7, extras: ["child-seat"] });
    expect(seven.baseCents).toBe(35_000);
    expect(seven.discountCents).toBe(3_500);
    expect(seven.extrasCents).toBe(7 * 600);
    expect(seven.totalCents).toBe(35_000 - 3_500 + 4_200);
  });

  it("charges each extra per day and lists them in menu order", () => {
    const quote = calculateQuote({
      dailyRate: 40,
      days: 2,
      extras: ["additional-driver", "full-protection"],
    });
    expect(quote.extras).toEqual([
      expect.objectContaining({ id: "full-protection", totalCents: 3_600 }),
      expect.objectContaining({ id: "additional-driver", totalCents: 1_600 }),
    ]);
    expect(quote.totalCents).toBe(8_000 + 1_600 + 3_600);
  });

  it("ignores duplicate and unknown extras", () => {
    const quote = calculateQuote({
      dailyRate: 40,
      days: 1,
      extras: ["child-seat", "child-seat", "jetpack"],
    });
    expect(quote.extras).toHaveLength(1);
    expect(quote.extrasCents).toBe(600);
  });

  it("rounds the discount to whole cents", () => {
    const quote = calculateQuote({ dailyRate: 33, days: 7, extras: [] });
    expect(Number.isInteger(quote.discountCents)).toBe(true);
    expect(quote.discountCents).toBe(2_310);
  });

  it("rejects a rental shorter than one day", () => {
    expect(() => calculateQuote({ dailyRate: 40, days: 0, extras: [] })).toThrow(RangeError);
  });
});

describe("extraOptions", () => {
  it("has unique ids", () => {
    const ids = extraOptions.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
