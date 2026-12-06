import { locationIds, siteConfig, type LocationId } from "@/config/site";
import { daysBetween, isIsoDate } from "@/lib/dates";
import type { RawSearchParams } from "@/lib/fleet/catalog-params";

/**
 * The trip a customer is planning: where and when. Chosen on the home page,
 * carried through the catalogue in the URL, and used to prefill the booking form.
 * Dates are only kept as a pair, and only if they would be bookable.
 */
export interface Trip {
  location?: LocationId;
  from?: string;
  to?: string;
  days?: number;
}

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export function parseTrip(params: RawSearchParams, today: string): Trip {
  const trip: Trip = {};

  const location = first(params.location);
  if (location && (locationIds as string[]).includes(location)) {
    trip.location = location as LocationId;
  }

  const from = first(params.from);
  const to = first(params.to);
  if (from && to && isIsoDate(from) && isIsoDate(to) && from >= today) {
    const days = daysBetween(from, to);
    if (days >= siteConfig.rental.minDays && days <= siteConfig.rental.maxDays) {
      Object.assign(trip, { from, to, days });
    }
  }

  return trip;
}

export function tripSearchParams(trip: Trip): URLSearchParams {
  const params = new URLSearchParams();
  if (trip.location) params.set("location", trip.location);
  if (trip.from && trip.to) {
    params.set("from", trip.from);
    params.set("to", trip.to);
  }
  return params;
}
