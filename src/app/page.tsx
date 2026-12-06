import Link from "next/link";
import { CarIllustration } from "@/components/car-illustration";
import { TripSearchForm } from "@/components/trip-search-form";
import { ButtonLink } from "@/components/ui/button";
import { VehicleCard } from "@/components/vehicle-card";
import { siteConfig } from "@/config/site";
import { todayIn } from "@/lib/dates";
import { formatMoney, pluralize } from "@/lib/format";
import { getAllVehicles, getFeaturedVehicles, getLowestDailyRate } from "@/lib/fleet/repository";
import { categories, categoryLabels, type BodyType } from "@/lib/fleet/types";

// Rebuilt hourly so the date picker's "today" stays current.
export const revalidate = 3600;

const categoryArt: Record<(typeof categories)[number], { body: BodyType; color: string }> = {
  economy: { body: "hatchback", color: "#B3262E" },
  compact: { body: "sedan", color: "#B9BEC2" },
  midsize: { body: "wagon", color: "#1F4E79" },
  suv: { body: "suv", color: "#3D5A47" },
  premium: { body: "sedan", color: "#1C2430" },
  van: { body: "van", color: "#D9792B" },
};

export default function HomePage() {
  const today = todayIn(siteConfig.timeZone);
  const fleet = getAllVehicles();
  const featured = getFeaturedVehicles().slice(0, 3);
  const { minDriverAge, securityDeposit, weeklyDiscountMinDays, weeklyDiscountRate } =
    siteConfig.rental;

  const categorySummaries = categories.map((category) => {
    const cars = fleet.filter((v) => v.category === category);
    return {
      category,
      count: cars.length,
      from: Math.min(...cars.map((v) => v.dailyRate)),
    };
  });

  return (
    <>
      <section className="bg-concrete">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-[1fr_29rem] lg:gap-16">
          <div>
            <h1 className="text-[2.6rem] leading-[1.05] font-black tracking-tight text-balance sm:text-6xl">
              Hire a car for the day, the week or the month.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-asphalt-muted sm:text-xl">
              {pluralize(fleet.length, "car")} from {formatMoney(getLowestDailyRate() * 100)} a day,
              ready at the airport, in the city centre and at central station. Send a request and we
              confirm it by email.
            </p>
          </div>

          <div className="road-sign p-7 sm:p-9" data-surface="dark">
            <h2 className="mb-6 text-2xl font-extrabold">Where and when?</h2>
            <TripSearchForm variant="sign" trip={{}} today={today} />
          </div>
        </div>
      </section>

      <section aria-labelledby="categories" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="categories" className="text-3xl font-extrabold tracking-tight">
            Choose a type of car
          </h2>
          <ButtonLink href="/cars" variant="secondary">
            See all {fleet.length} cars
          </ButtonLink>
        </div>
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {categorySummaries.map(({ category, count, from }) => (
            <li key={category}>
              <Link
                href={`/cars?category=${category}`}
                className="flex h-full flex-col rounded-xl border border-concrete-line p-4 hover:border-asphalt-muted sm:p-5"
              >
                <CarIllustration
                  bodyType={categoryArt[category].body}
                  color={categoryArt[category].color}
                  className="max-w-48"
                />
                <span className="mt-3 text-lg font-extrabold">{categoryLabels[category]}</span>
                <span className="text-sm text-asphalt-muted">
                  {pluralize(count, "car")}, from {formatMoney(from * 100)} a day
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="popular" className="border-t border-concrete-line">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 id="popular" className="text-3xl font-extrabold tracking-tight">
            Most requested
          </h2>
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((vehicle) => (
              <li key={vehicle.slug} className="flex">
                <VehicleCard vehicle={vehicle} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        id="how-it-works"
        aria-labelledby="how-heading"
        className="bg-highway text-white"
        data-surface="dark"
      >
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 id="how-heading" className="text-3xl font-extrabold tracking-tight">
            How renting works
          </h2>
          <ol className="mt-10 grid gap-10 md:grid-cols-3">
            {[
              {
                title: "Send a request",
                body: "Choose a car, your dates and any extras. You see the full price before you send it.",
              },
              {
                title: "We confirm by email",
                body: "The rental desk checks the car is free and replies with your confirmation. You don't pay anything online.",
              },
              {
                title: "Pick up the keys",
                body: "Bring your driving licence and a credit card in the main driver's name. Pay at the desk.",
              },
            ].map((step, i) => (
              <li key={step.title} className="border-t-4 border-lane pt-5">
                <span className="text-5xl font-black text-lane" aria-hidden>
                  {i + 1}
                </span>
                <h3 className="mt-3 text-xl font-extrabold">{step.title}</h3>
                <p className="mt-2 max-w-sm text-white/85">{step.body}</p>
              </li>
            ))}
          </ol>

          <div className="mt-14 rounded-xl bg-highway-dark p-6 sm:p-8">
            <h3 className="text-xl font-extrabold">Good to know</h3>
            <ul className="mt-4 grid gap-3 text-white/90 sm:grid-cols-2">
              <li>The main driver must be at least {minDriverAge}.</li>
              <li>
                We hold a {formatMoney(securityDeposit * 100)} deposit on your card and release it
                when the car comes back.
              </li>
              <li>
                Rentals of {weeklyDiscountMinDays} days or more are{" "}
                {Math.round(weeklyDiscountRate * 100)}% cheaper.
              </li>
              <li>You can return the car to a different pickup point.</li>
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
