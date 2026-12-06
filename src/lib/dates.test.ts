import { describe, expect, it } from "vitest";
import { addDays, daysBetween, isIsoDate, todayIn } from "./dates";

describe("isIsoDate", () => {
  it("accepts real calendar dates", () => {
    expect(isIsoDate("2026-02-28")).toBe(true);
    expect(isIsoDate("2028-02-29")).toBe(true);
  });

  it("rejects impossible or malformed dates", () => {
    expect(isIsoDate("2026-02-30")).toBe(false);
    expect(isIsoDate("2026-13-01")).toBe(false);
    expect(isIsoDate("2026-1-01")).toBe(false);
    expect(isIsoDate("tomorrow")).toBe(false);
    expect(isIsoDate("")).toBe(false);
  });
});

describe("daysBetween", () => {
  it("counts whole days between two dates", () => {
    expect(daysBetween("2026-12-10", "2026-12-13")).toBe(3);
    expect(daysBetween("2026-12-31", "2027-01-01")).toBe(1);
  });

  it("is not affected by daylight saving changes", () => {
    expect(daysBetween("2026-03-07", "2026-03-09")).toBe(2);
    expect(daysBetween("2026-10-31", "2026-11-02")).toBe(2);
  });

  it("is negative when the end is before the start", () => {
    expect(daysBetween("2026-12-13", "2026-12-10")).toBe(-3);
  });
});

describe("addDays", () => {
  it("rolls over months and years", () => {
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
  });
});

describe("todayIn", () => {
  it("returns the calendar date in the given time zone", () => {
    const instant = new Date("2026-12-07T02:30:00Z");
    expect(todayIn("UTC", instant)).toBe("2026-12-07");
    expect(todayIn("America/New_York", instant)).toBe("2026-12-06");
    expect(todayIn("Asia/Dhaka", instant)).toBe("2026-12-07");
  });
});
