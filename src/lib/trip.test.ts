import { describe, expect, it } from "vitest";
import { parseTrip, tripSearchParams } from "./trip";

const today = "2026-12-07";

describe("parseTrip", () => {
  it("reads a valid trip and counts the days", () => {
    expect(parseTrip({ location: "airport", from: "2026-12-10", to: "2026-12-14" }, today)).toEqual(
      { location: "airport", from: "2026-12-10", to: "2026-12-14", days: 4 },
    );
  });

  it("keeps a known location even without dates", () => {
    expect(parseTrip({ location: "city-centre" }, today)).toEqual({ location: "city-centre" });
  });

  it("ignores dates that are invalid, in the past, reversed or too long", () => {
    expect(parseTrip({ from: "2026-12-10" }, today)).toEqual({});
    expect(parseTrip({ from: "2026-12-01", to: "2026-12-04" }, today)).toEqual({});
    expect(parseTrip({ from: "2026-12-14", to: "2026-12-10" }, today)).toEqual({});
    expect(parseTrip({ from: "2026-12-10", to: "2027-03-01" }, today)).toEqual({});
    expect(parseTrip({ from: "2026-12-10", to: "soon" }, today)).toEqual({});
  });

  it("ignores unknown locations", () => {
    expect(parseTrip({ location: "moon" }, today)).toEqual({});
  });
});

describe("tripSearchParams", () => {
  it("writes the trip back to query parameters", () => {
    expect(
      tripSearchParams({
        location: "airport",
        from: "2026-12-10",
        to: "2026-12-14",
        days: 4,
      }).toString(),
    ).toBe("location=airport&from=2026-12-10&to=2026-12-14");
    expect(tripSearchParams({}).toString()).toBe("");
  });
});
