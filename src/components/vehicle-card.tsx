import Link from "next/link";
import { categoryLabels, vehicleName, type Vehicle } from "@/lib/fleet/types";
import { formatMoney, pluralize } from "@/lib/format";
import { calculateQuote } from "@/lib/pricing";
import { tripSearchParams, type Trip } from "@/lib/trip";
import { CarIllustration } from "./car-illustration";
import { VehicleSpecs } from "./vehicle-specs";

export function VehicleCard({
  vehicle,
  trip = {},
  headingLevel = "h3",
}: {
  vehicle: Vehicle;
  trip?: Trip;
  headingLevel?: "h2" | "h3";
}) {
  const Heading = headingLevel;
  const query = tripSearchParams(trip).toString();
  const href = `/cars/${vehicle.slug}${query ? `?${query}` : ""}`;
  const tripTotal = trip.days
    ? calculateQuote({ dailyRate: vehicle.dailyRate, days: trip.days, extras: [] }).totalCents
    : undefined;

  return (
    <article className="group relative flex flex-col rounded-xl border border-concrete-line bg-white p-4 hover:border-asphalt-muted">
      <div className="rounded-lg bg-concrete px-4 pt-6 pb-3">
        <CarIllustration bodyType={vehicle.bodyType} color={vehicle.color.hex} />
      </div>

      <div className="mt-4 flex flex-1 flex-col px-1">
        <p className="text-sm text-asphalt-muted">{categoryLabels[vehicle.category]}</p>
        <Heading className="text-xl leading-tight font-extrabold">
          <Link
            href={href}
            className="rounded-sm group-hover:text-highway after:absolute after:inset-0 after:rounded-xl"
          >
            {vehicleName(vehicle)}
          </Link>
        </Heading>

        <VehicleSpecs vehicle={vehicle} className="mt-4" />

        <div className="mt-5 flex items-end justify-between gap-3 border-t border-concrete-line pt-4">
          {tripTotal !== undefined && trip.days ? (
            <p>
              <span className="text-2xl font-extrabold">{formatMoney(tripTotal)}</span>
              <span className="block text-sm text-asphalt-muted">
                for {pluralize(trip.days, "day")}
              </span>
            </p>
          ) : (
            <p>
              <span className="text-2xl font-extrabold">
                {formatMoney(vehicle.dailyRate * 100)}
              </span>
              <span className="text-asphalt-muted"> a day</span>
            </p>
          )}
          <span className="pb-1 text-sm font-bold text-highway">View and book</span>
        </div>
      </div>
    </article>
  );
}
