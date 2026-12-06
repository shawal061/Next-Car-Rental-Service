import { z } from "zod";
import { getLocationName } from "@/config/site";
import { getVehicleBySlug } from "@/lib/fleet/repository";
import { vehicleName } from "@/lib/fleet/types";
import { calculateQuote, type Quote } from "@/lib/pricing";
import { createBookingSchema, type BookingField } from "./schema";

/** What the business receives for each booking request. */
export interface BookingPayload {
  reference: string;
  submittedAt: string;
  vehicle: { slug: string; name: string; year: number; dailyRate: number };
  rental: {
    pickupLocation: string;
    returnLocation: string;
    pickupDate: string;
    returnDate: string;
    days: number;
  };
  extras: string[];
  quote: Quote;
  customer: { name: string; email: string; phone: string };
  notes: string;
}

export type BookingResult =
  | { ok: true; reference: string; email: string; totalCents: number }
  | { ok: false; kind: "invalid"; fieldErrors: Partial<Record<BookingField, string[]>> }
  | { ok: false; kind: "failed" };

export interface BookingDeps {
  /** Today's date at the rental desk, YYYY-MM-DD. */
  today: string;
  deliver: (payload: BookingPayload) => Promise<void>;
  makeReference?: () => string;
  now?: () => Date;
}

// No 0/O, 1/I: references are read out over the phone.
const REFERENCE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

export function generateReference(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  const code = Array.from(bytes, (b) => REFERENCE_ALPHABET[b % REFERENCE_ALPHABET.length]).join("");
  return `NCR-${code}`;
}

export async function submitBooking(input: unknown, deps: BookingDeps): Promise<BookingResult> {
  const makeReference = deps.makeReference ?? generateReference;
  const now = deps.now ?? (() => new Date());

  // Bots fill in the hidden field. Look successful so they don't adapt.
  const honeypot = (input as { website?: unknown } | null)?.website;
  if (typeof honeypot === "string" && honeypot.length > 0) {
    return { ok: true, reference: makeReference(), email: "", totalCents: 0 };
  }

  const parsed = createBookingSchema(deps.today).safeParse(input);
  if (!parsed.success) {
    return { ok: false, kind: "invalid", fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }
  const request = parsed.data;

  const vehicle = getVehicleBySlug(request.vehicleSlug);
  if (!vehicle) {
    return {
      ok: false,
      kind: "invalid",
      fieldErrors: { vehicleSlug: ["This car is no longer available. Choose another car."] },
    };
  }

  const quote = calculateQuote({
    dailyRate: vehicle.dailyRate,
    days: request.days,
    extras: request.extras,
  });
  const reference = makeReference();

  const payload: BookingPayload = {
    reference,
    submittedAt: now().toISOString(),
    vehicle: {
      slug: vehicle.slug,
      name: vehicleName(vehicle),
      year: vehicle.year,
      dailyRate: vehicle.dailyRate,
    },
    rental: {
      pickupLocation: getLocationName(request.pickupLocation) ?? request.pickupLocation,
      returnLocation: getLocationName(request.returnLocation) ?? request.returnLocation,
      pickupDate: request.pickupDate,
      returnDate: request.returnDate,
      days: request.days,
    },
    extras: quote.extras.map((e) => e.label),
    quote,
    customer: { name: request.name, email: request.email, phone: request.phone },
    notes: request.notes,
  };

  try {
    await deps.deliver(payload);
  } catch (error) {
    console.error(`Booking request ${reference} could not be delivered`, error);
    return { ok: false, kind: "failed" };
  }

  return { ok: true, reference, email: request.email, totalCents: quote.totalCents };
}
