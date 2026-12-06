import type { Metadata } from "next";
import Link from "next/link";
import { FiltersForm } from "@/components/catalog/filters-form";
import { Pagination } from "@/components/catalog/pagination";
import { TripSearchForm } from "@/components/trip-search-form";
import { Select } from "@/components/ui/field";
import { VehicleCard } from "@/components/vehicle-card";
import { getLocationName, siteConfig } from "@/config/site";
import { formatDate, todayIn } from "@/lib/dates";
import {
  catalogSearchParams,
  defaultFilters,
  hasActiveFilters,
  parseCatalogParams,
  sortOptions,
  type RawSearchParams,
} from "@/lib/fleet/catalog-params";
import { listVehicles } from "@/lib/fleet/repository";
import { pluralize } from "@/lib/format";
import { tripSearchParams, parseTrip } from "@/lib/trip";

export const metadata: Metadata = {
  title: "Our cars",
  description: `Browse every car in the ${siteConfig.name} fleet and compare prices by the day.`,
  alternates: { canonical: "/cars" },
};

function withQuery(path: string, ...parts: URLSearchParams[]): string {
  const merged = new URLSearchParams();
  parts.forEach((p) => p.forEach((value, key) => merged.append(key, value)));
  const query = merged.toString();
  return query ? `${path}?${query}` : path;
}

export default async function CarsPage(props: { searchParams: Promise<RawSearchParams> }) {
  const searchParams = await props.searchParams;
  const today = todayIn(siteConfig.timeZone);
  const filters = parseCatalogParams(searchParams);
  const trip = parseTrip(searchParams, today);
  const result = listVehicles(filters);
  const tripParams = tripSearchParams(trip);
  const filterParams = catalogSearchParams({ ...filters, page: 1 });

  const filtersActive = hasActiveFilters(filters);
  const clearHref = withQuery(
    "/cars",
    tripParams,
    catalogSearchParams({ ...defaultFilters, sort: filters.sort }),
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:py-14">
      <h1 className="text-4xl font-black tracking-tight sm:text-5xl">Our cars</h1>

      <section aria-labelledby="trip-heading" className="mt-8 rounded-xl bg-concrete p-5 sm:p-6">
        <h2 id="trip-heading" className="font-extrabold">
          {trip.days && trip.from && trip.to ? (
            <>
              Prices for {pluralize(trip.days, "day")}: {formatDate(trip.from, siteConfig.locale)}{" "}
              to {formatDate(trip.to, siteConfig.locale)}
              {trip.location && <>, from {getLocationName(trip.location)}</>}
            </>
          ) : (
            "Add your dates to see the total price for each car"
          )}
        </h2>
        <div className="mt-4">
          <TripSearchForm
            variant="bar"
            trip={trip}
            today={today}
            preserve={[...filterParams.entries()]}
          />
        </div>
      </section>

      <div className="mt-10 grid gap-10 lg:grid-cols-[16rem_1fr]">
        <aside aria-label="Filters">
          <details className="group lg:hidden">
            <summary className="flex h-12 cursor-pointer list-none items-center justify-between rounded-lg border border-concrete-line px-4 font-extrabold">
              Filters{filtersActive ? " (on)" : ""}
              <span aria-hidden className="text-2xl leading-none group-open:rotate-45">
                +
              </span>
            </summary>
            <div className="pt-5">
              <FiltersForm
                filters={filters}
                hidden={[
                  ...tripParams.entries(),
                  ...(filters.sort === defaultFilters.sort
                    ? []
                    : [["sort", filters.sort] as [string, string]]),
                ]}
                clearHref={clearHref}
                idPrefix="m"
              />
            </div>
          </details>
          <div className="hidden lg:block">
            <FiltersForm
              filters={filters}
              hidden={[...tripParams.entries()]}
              clearHref={clearHref}
              idPrefix="d"
            />
          </div>
        </aside>

        <section aria-labelledby="results-heading">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 id="results-heading" className="text-lg font-extrabold" aria-live="polite">
              {result.total === 0
                ? "No cars match"
                : `${pluralize(result.total, "car")}${filtersActive ? " match" : ""}`}
            </h2>
            <div className="flex items-center gap-3">
              <label htmlFor="sort" className="text-sm font-bold">
                Sort by
              </label>
              <div className="w-56">
                <Select id="sort" name="sort" form="d-filters" defaultValue={filters.sort}>
                  {Object.entries(sortOptions).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
          </div>

          {result.total === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-concrete-line p-10 text-center">
              <p className="text-lg font-bold">No car has all of these.</p>
              <p className="mt-2 text-asphalt-muted">
                Remove a filter or two, or call us on {siteConfig.contact.phone} and we&apos;ll find
                something close.
              </p>
              <Link
                href={clearHref}
                className="mt-5 inline-block rounded-sm font-bold text-highway underline underline-offset-4"
              >
                Clear filters
              </Link>
            </div>
          ) : (
            <ul className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {result.items.map((vehicle) => (
                <li key={vehicle.slug} className="flex">
                  <VehicleCard vehicle={vehicle} trip={trip} />
                </li>
              ))}
            </ul>
          )}

          <Pagination
            page={result.page}
            pageCount={result.pageCount}
            hrefForPage={(page) =>
              withQuery("/cars", catalogSearchParams({ ...filters, page }), tripParams)
            }
          />
        </section>
      </div>
    </div>
  );
}
