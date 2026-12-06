import { describe, expect, it } from "vitest";
import { defaultFilters } from "./catalog-params";
import {
  getAllVehicles,
  getFeaturedVehicles,
  getVehicleBySlug,
  listVehicles,
  PAGE_SIZE,
} from "./repository";

const all = getAllVehicles();

describe("fleet data", () => {
  it("has unique slugs", () => {
    const slugs = all.map((v) => v.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("has at least one featured car", () => {
    expect(getFeaturedVehicles().length).toBeGreaterThan(0);
  });
});

describe("getVehicleBySlug", () => {
  it("finds a car by slug and returns undefined otherwise", () => {
    expect(getVehicleBySlug("toyota-corolla")?.model).toBe("Corolla");
    expect(getVehicleBySlug("nope")).toBeUndefined();
  });
});

describe("listVehicles", () => {
  it("returns the first page of every car by default", () => {
    const result = listVehicles(defaultFilters);
    expect(result.total).toBe(all.length);
    expect(result.items).toHaveLength(Math.min(PAGE_SIZE, all.length));
    expect(result.page).toBe(1);
    expect(result.pageCount).toBe(Math.ceil(all.length / PAGE_SIZE));
  });

  it("filters by category, fuel, transmission, seats and price together", () => {
    const result = listVehicles({
      ...defaultFilters,
      categories: ["suv", "premium"],
      fuels: ["hybrid"],
      transmission: "automatic",
      minSeats: 7,
      maxPrice: 130,
    });
    expect(result.items.map((v) => v.slug)).toEqual(["volvo-xc90"]);
  });

  it("matches every word of the search text against make, model, category and fuel", () => {
    expect(listVehicles({ ...defaultFilters, q: "toyota hybrid" }).total).toBe(4);
    expect(
      listVehicles({ ...defaultFilters, q: "  SUV  " }).items.every(
        (v) => v.category === "suv" || v.bodyType === "suv",
      ),
    ).toBe(true);
    expect(listVehicles({ ...defaultFilters, q: "golf" }).items.map((v) => v.slug)).toEqual([
      "volkswagen-golf",
    ]);
  });

  it("sorts by price in both directions", () => {
    const asc = listVehicles({ ...defaultFilters, sort: "price-asc" }).items.map(
      (v) => v.dailyRate,
    );
    expect(asc).toEqual([...asc].sort((a, b) => a - b));
    const desc = listVehicles({ ...defaultFilters, sort: "price-desc" }).items.map(
      (v) => v.dailyRate,
    );
    expect(desc).toEqual([...desc].sort((a, b) => b - a));
  });

  it("puts featured cars first in the recommended order", () => {
    const featuredCount = getFeaturedVehicles().length;
    const items = listVehicles({ ...defaultFilters, sort: "recommended" }).items;
    expect(items.slice(0, featuredCount).every((v) => v.featured)).toBe(true);
  });

  it("clamps a page past the end to the last page", () => {
    const result = listVehicles({ ...defaultFilters, page: 99 });
    expect(result.page).toBe(result.pageCount);
    expect(result.items.length).toBeGreaterThan(0);
  });

  it("returns an empty first page when nothing matches", () => {
    const result = listVehicles({ ...defaultFilters, q: "spaceship" });
    expect(result).toMatchObject({ total: 0, page: 1, pageCount: 0, items: [] });
  });
});
