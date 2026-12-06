/**
 * Business details shown across the site. Change these for the client;
 * nothing else in the code hardcodes them.
 */
export const siteConfig = {
  name: "Next Car Rental",
  description:
    "Rent a car by the day from our own fleet. Pick it up at the airport, city centre or central station.",
  currency: "USD",
  locale: "en-US",
  /** The rental desk's time zone; decides what "today" means for bookings. */
  timeZone: "America/New_York",
  contact: {
    phone: "+1 555 0100",
    email: "bookings@example.com",
    hours: "Every day, 7:00 to 22:00",
  },
  /** Where customers can pick up and return cars. */
  locations: [
    { id: "airport", name: "Airport terminal" },
    { id: "city-centre", name: "City centre" },
    { id: "central-station", name: "Central station" },
  ],
  rental: {
    /** Shortest and longest rental accepted online, in days. */
    minDays: 1,
    maxDays: 30,
    /** Rentals of at least this many days get the weekly discount. */
    weeklyDiscountMinDays: 7,
    weeklyDiscountRate: 0.1,
    minDriverAge: 21,
    securityDeposit: 300,
  },
} as const;

export type LocationId = (typeof siteConfig.locations)[number]["id"];

export const locationIds = siteConfig.locations.map((l) => l.id) as [LocationId, ...LocationId[]];

export function getLocationName(id: string): string | undefined {
  return siteConfig.locations.find((l) => l.id === id)?.name;
}
