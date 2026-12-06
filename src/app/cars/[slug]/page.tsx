import { Check } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookingForm } from "@/components/booking/booking-form";
import { CarIllustration } from "@/components/car-illustration";
import { VehicleCard } from "@/components/vehicle-card";
import { siteConfig } from "@/config/site";
import { todayIn } from "@/lib/dates";
import type { RawSearchParams } from "@/lib/fleet/catalog-params";
import { getAllVehicles, getVehicleBySlug } from "@/lib/fleet/repository";
import { categoryLabels, fuelLabels, transmissionLabels, vehicleName } from "@/lib/fleet/types";
import { formatMoney } from "@/lib/format";
import { parseTrip } from "@/lib/trip";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<RawSearchParams>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const vehicle = getVehicleBySlug((await params).slug);
  if (!vehicle) return { title: "Car not found" };
  const name = vehicleName(vehicle);
  return {
    title: `${name} hire from ${formatMoney(vehicle.dailyRate * 100)} a day`,
    description: `${vehicle.description} ${vehicle.seats} seats, ${transmissionLabels[vehicle.transmission].toLowerCase()}, ${fuelLabels[vehicle.fuel].toLowerCase()}.`,
    alternates: { canonical: `/cars/${vehicle.slug}` },
  };
}

export default async function VehiclePage({ params, searchParams }: Props) {
  const vehicle = getVehicleBySlug((await params).slug);
  if (!vehicle) notFound();

  const today = todayIn(siteConfig.timeZone);
  const trip = parseTrip(await searchParams, today);
  const name = vehicleName(vehicle);
  const similar = getAllVehicles()
    .filter((v) => v.category === vehicle.category && v.slug !== vehicle.slug)
    .slice(0, 3);

  const specs: [string, string][] = [
    ["Type", categoryLabels[vehicle.category]],
    ["Seats", String(vehicle.seats)],
    ["Doors", String(vehicle.doors)],
    ["Large bags", String(vehicle.bags)],
    ["Gearbox", transmissionLabels[vehicle.transmission]],
    ["Fuel", fuelLabels[vehicle.fuel]],
    ...(vehicle.rangeKm ? [["Range", `About ${vehicle.rangeKm} km`] as [string, string]] : []),
    ["Model year", String(vehicle.year)],
    ["Colour", vehicle.color.name],
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 md:py-12">
      <nav aria-label="Breadcrumb" className="text-sm">
        <ol className="flex flex-wrap items-center gap-2 text-asphalt-muted">
          <li>
            <Link href="/cars" className="rounded-sm font-semibold text-highway hover:underline">
              Our cars
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li aria-current="page">{name}</li>
        </ol>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_26rem] lg:gap-14">
        <div>
          <p className="text-asphalt-muted">{categoryLabels[vehicle.category]}</p>
          <h1 className="text-4xl font-black tracking-tight sm:text-5xl">{name}</h1>
          <p className="mt-3 text-xl">
            <span className="font-extrabold">{formatMoney(vehicle.dailyRate * 100)}</span>
            <span className="text-asphalt-muted"> a day</span>
          </p>

          <div className="mt-8 rounded-xl bg-concrete px-6 pt-10 pb-6 sm:px-12">
            <CarIllustration
              bodyType={vehicle.bodyType}
              color={vehicle.color.hex}
              title={`Drawing of the ${name} in ${vehicle.color.name.toLowerCase()}`}
            />
          </div>
          <p className="mt-2 text-sm text-asphalt-muted">
            Drawing for illustration. The car you get may differ in colour.
          </p>

          <p className="mt-8 max-w-prose text-lg">{vehicle.description}</p>

          <h2 className="mt-10 text-xl font-extrabold">Specifications</h2>
          <dl className="mt-4 grid grid-cols-2 border-t border-concrete-line sm:grid-cols-3">
            {specs.map(([label, value]) => (
              <div key={label} className="border-b border-concrete-line py-3 pr-4">
                <dt className="text-sm text-asphalt-muted">{label}</dt>
                <dd className="font-bold">{value}</dd>
              </div>
            ))}
          </dl>

          <h2 className="mt-10 text-xl font-extrabold">Included</h2>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {vehicle.features.map((feature) => (
              <li key={feature} className="flex gap-2">
                <Check aria-hidden className="mt-0.5 size-5 shrink-0 text-highway" />
                {feature}
              </li>
            ))}
          </ul>
        </div>

        <section
          aria-labelledby="book-heading"
          className="h-fit rounded-xl border border-concrete-line p-5 sm:p-6 lg:sticky lg:top-24"
        >
          <h2 id="book-heading" className="mb-5 text-2xl font-extrabold">
            Request this car
          </h2>
          <BookingForm
            vehicle={{ slug: vehicle.slug, name, dailyRate: vehicle.dailyRate }}
            trip={trip}
            today={today}
          />
        </section>
      </div>

      {similar.length > 0 && (
        <section
          aria-labelledby="similar-heading"
          className="mt-20 border-t border-concrete-line pt-12"
        >
          <h2 id="similar-heading" className="text-2xl font-extrabold">
            More cars like this
          </h2>
          <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((v) => (
              <li key={v.slug} className="flex">
                <VehicleCard vehicle={v} trip={trip} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
