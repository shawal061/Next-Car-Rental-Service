import {
  categories,
  fuelTypes,
  transmissions,
  type Category,
  type FuelType,
  type Transmission,
} from "./types";

/**
 * Catalogue filters live in the URL so results can be bookmarked and shared,
 * and the filter form works without JavaScript. Parsing is forgiving: a value
 * we don't recognise is dropped rather than turned into an error page.
 */

export const sortOptions = {
  recommended: "Recommended",
  "price-asc": "Price, lowest first",
  "price-desc": "Price, highest first",
  "seats-desc": "Most seats",
} as const;

export type SortOption = keyof typeof sortOptions;

export interface CatalogFilters {
  q: string;
  categories: Category[];
  fuels: FuelType[];
  transmission?: Transmission;
  minSeats?: number;
  maxPrice?: number;
  sort: SortOption;
  page: number;
}

export const defaultFilters: CatalogFilters = {
  q: "",
  categories: [],
  fuels: [],
  sort: "recommended",
  page: 1,
};

export type RawSearchParams = Record<string, string | string[] | undefined>;

const MAX_QUERY_LENGTH = 80;

function all(value: string | string[] | undefined): string[] {
  if (value === undefined) return [];
  return Array.isArray(value) ? value : [value];
}

function first(value: string | string[] | undefined): string | undefined {
  return all(value)[0];
}

function oneOf<T extends string>(allowed: readonly T[], value: string | undefined): T | undefined {
  return allowed.includes(value as T) ? (value as T) : undefined;
}

function manyOf<T extends string>(allowed: readonly T[], values: string[]): T[] {
  return [...new Set(values)].filter((v): v is T => allowed.includes(v as T));
}

function positiveInt(value: string | undefined): number | undefined {
  if (!value || !/^\d+$/.test(value)) return undefined;
  const n = Number(value);
  return n > 0 && Number.isSafeInteger(n) ? n : undefined;
}

export function parseCatalogParams(params: RawSearchParams): CatalogFilters {
  const filters: CatalogFilters = {
    q: (first(params.q) ?? "").trim().slice(0, MAX_QUERY_LENGTH),
    categories: manyOf(categories, all(params.category)),
    fuels: manyOf(fuelTypes, all(params.fuel)),
    sort: oneOf(Object.keys(sortOptions) as SortOption[], first(params.sort)) ?? "recommended",
    page: positiveInt(first(params.page)) ?? 1,
  };

  const transmission = oneOf(transmissions, first(params.transmission));
  if (transmission) filters.transmission = transmission;
  const minSeats = positiveInt(first(params.seats));
  if (minSeats) filters.minSeats = minSeats;
  const maxPrice = positiveInt(first(params.maxPrice));
  if (maxPrice) filters.maxPrice = maxPrice;

  return filters;
}

/** The inverse of parseCatalogParams: only non-default values are written. */
export function catalogSearchParams(filters: CatalogFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  filters.categories.forEach((c) => params.append("category", c));
  filters.fuels.forEach((f) => params.append("fuel", f));
  if (filters.transmission) params.set("transmission", filters.transmission);
  if (filters.minSeats) params.set("seats", String(filters.minSeats));
  if (filters.maxPrice) params.set("maxPrice", String(filters.maxPrice));
  if (filters.sort !== defaultFilters.sort) params.set("sort", filters.sort);
  if (filters.page > 1) params.set("page", String(filters.page));
  return params;
}

export function hasActiveFilters(filters: CatalogFilters): boolean {
  return (
    filters.q !== "" ||
    filters.categories.length > 0 ||
    filters.fuels.length > 0 ||
    filters.transmission !== undefined ||
    filters.minSeats !== undefined ||
    filters.maxPrice !== undefined
  );
}
