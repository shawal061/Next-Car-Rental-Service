import { describe, expect, it } from "vitest";
import { formatMoney, pluralize } from "./format";

describe("formatMoney", () => {
  it("shows whole amounts without cents", () => {
    expect(formatMoney(4_500)).toBe("$45");
    expect(formatMoney(123_400)).toBe("$1,234");
  });

  it("always shows two decimals when there are cents", () => {
    expect(formatMoney(24_570)).toBe("$245.70");
    expect(formatMoney(4_505)).toBe("$45.05");
  });
});

describe("pluralize", () => {
  it("picks the singular for one", () => {
    expect(pluralize(1, "day")).toBe("1 day");
    expect(pluralize(3, "day")).toBe("3 days");
    expect(pluralize(2, "person", "people")).toBe("2 people");
  });
});
