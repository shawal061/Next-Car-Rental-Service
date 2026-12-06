import { describe, expect, it } from "vitest";
import { catalogSearchParams, defaultFilters, parseCatalogParams } from "./catalog-params";

describe("parseCatalogParams", () => {
  it("returns the defaults for an empty query", () => {
    expect(parseCatalogParams({})).toEqual(defaultFilters);
  });

  it("reads single and repeated values", () => {
    expect(
      parseCatalogParams({
        q: " corolla ",
        category: ["suv", "van"],
        fuel: "electric",
        transmission: "manual",
        seats: "7",
        maxPrice: "100",
        sort: "price-desc",
        page: "2",
      }),
    ).toEqual({
      q: "corolla",
      categories: ["suv", "van"],
      fuels: ["electric"],
      transmission: "manual",
      minSeats: 7,
      maxPrice: 100,
      sort: "price-desc",
      page: 2,
    });
  });

  it("drops values it does not recognise instead of failing", () => {
    expect(
      parseCatalogParams({
        category: ["suv", "spaceship"],
        fuel: "coal",
        transmission: "cvt",
        seats: "lots",
        maxPrice: "-5",
        sort: "random",
        page: "0",
      }),
    ).toEqual({ ...defaultFilters, categories: ["suv"] });
  });

  it("removes duplicate values and limits the search text", () => {
    const parsed = parseCatalogParams({ category: ["suv", "suv"], q: "x".repeat(500) });
    expect(parsed.categories).toEqual(["suv"]);
    expect(parsed.q).toHaveLength(80);
  });
});

describe("catalogSearchParams", () => {
  it("writes only values that differ from the defaults", () => {
    expect(catalogSearchParams(defaultFilters).toString()).toBe("");
    expect(
      catalogSearchParams({ ...defaultFilters, categories: ["suv", "van"], page: 2 }).toString(),
    ).toBe("category=suv&category=van&page=2");
  });

  it("round-trips through parseCatalogParams", () => {
    const filters = {
      ...defaultFilters,
      q: "kia",
      fuels: ["hybrid" as const],
      minSeats: 5,
      sort: "price-asc" as const,
    };
    const params = Object.fromEntries(
      [...catalogSearchParams(filters).keys()].map((k) => [
        k,
        catalogSearchParams(filters).getAll(k),
      ]),
    );
    expect(parseCatalogParams(params)).toEqual(filters);
  });
});
