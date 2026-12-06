import { z } from "zod";
import type { CatalogFilters } from "./catalog-params";
import { fleetData } from "./data";
import { categoryLabels, fuelLabels, vehicleSchema, type Vehicle } from "./types";

/**
 * Read access to the fleet. Pages only talk to these functions, so moving the
 * fleet to a database or CMS later means changing this file alone.
 */

export const PAGE_SIZE = 9;

const fleet: readonly Vehicle[] = Object.freeze(z.array(vehicleSchema).parse(fleetData));

const duplicate = fleet.find((v, i) => fleet.findIndex((w) => w.slug === v.slug) !== i);
if (duplicate) throw new Error(`Duplicate vehicle slug in fleet data: ${duplicate.slug}`);

export function getAllVehicles(): readonly Vehicle[] {
  return fleet;
}

export function getVehicleBySlug(slug: string): Vehicle | undefined {
  return fleet.find((v) => v.slug === slug);
}

export function getFeaturedVehicles(): Vehicle[] {
  return fleet.filter((v) => v.featured);
}

export function getLowestDailyRate(): number {
  return Math.min(...fleet.map((v) => v.dailyRate));
}

function searchText(v: Vehicle): string {
  return [v.make, v.model, v.category, categoryLabels[v.category], v.bodyType, fuelLabels[v.fuel]]
    .join(" ")
    .toLowerCase();
}

function matches(v: Vehicle, f: CatalogFilters): boolean {
  if (f.categories.length && !f.categories.includes(v.category)) return false;
  if (f.fuels.length && !f.fuels.includes(v.fuel)) return false;
  if (f.transmission && v.transmission !== f.transmission) return false;
  if (f.minSeats && v.seats < f.minSeats) return false;
  if (f.maxPrice && v.dailyRate > f.maxPrice) return false;
  if (f.q) {
    const text = searchText(v);
    const words = f.q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.every((w) => text.includes(w))) return false;
  }
  return true;
}

const comparators: Record<CatalogFilters["sort"], (a: Vehicle, b: Vehicle) => number> = {
  recommended: (a, b) => Number(b.featured) - Number(a.featured) || a.dailyRate - b.dailyRate,
  "price-asc": (a, b) => a.dailyRate - b.dailyRate,
  "price-desc": (a, b) => b.dailyRate - a.dailyRate,
  "seats-desc": (a, b) => b.seats - a.seats || a.dailyRate - b.dailyRate,
};

export interface VehiclePage {
  items: Vehicle[];
  total: number;
  page: number;
  pageCount: number;
}

export function listVehicles(filters: CatalogFilters, pageSize = PAGE_SIZE): VehiclePage {
  const matched = fleet.filter((v) => matches(v, filters)).sort(comparators[filters.sort]);
  const total = matched.length;
  const pageCount = Math.ceil(total / pageSize);
  const page = Math.min(Math.max(filters.page, 1), Math.max(pageCount, 1));
  const start = (page - 1) * pageSize;
  return { items: matched.slice(start, start + pageSize), total, page, pageCount };
}
