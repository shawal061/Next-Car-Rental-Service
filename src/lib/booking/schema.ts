import { z } from "zod";
import { locationIds, siteConfig } from "@/config/site";
import { daysBetween, isIsoDate } from "@/lib/dates";
import { extraIds } from "@/lib/pricing";

const isoDate = z
  .string({ error: "Choose a date" })
  .refine(isIsoDate, { error: "Choose a valid date" });

/**
 * Validation for a booking request. `today` is passed in, not read from the
 * clock, so the rules are easy to test.
 */
export function createBookingSchema(today: string) {
  const { maxDays, minDriverAge } = siteConfig.rental;

  return z
    .object({
      vehicleSlug: z.string().min(1),
      pickupLocation: z.enum(locationIds, { error: "Choose a pickup location" }),
      returnLocation: z.enum(locationIds, { error: "Choose a return location" }),
      pickupDate: isoDate.refine((d) => d >= today, { error: "Pickup can't be in the past" }),
      returnDate: isoDate,
      extras: z.array(z.enum(extraIds, { error: "Choose from the listed extras" })).default([]),
      name: z.string().trim().min(2, { error: "Enter your full name" }).max(100),
      email: z.email({ error: "Enter an email address like name@example.com" }),
      phone: z
        .string()
        .trim()
        .regex(/^\+?[\d\s()-]{7,20}$/, { error: "Enter a phone number with at least 7 digits" }),
      driverAge: z.literal("on", { error: `Confirm the driver is at least ${minDriverAge}` }),
      notes: z.string().trim().max(1000, { error: "Keep notes under 1000 characters" }).default(""),
      /** Hidden field that people never see; bots fill it in. */
      website: z.string().max(0).optional(),
    })
    .superRefine((data, ctx) => {
      if (!isIsoDate(data.pickupDate) || !isIsoDate(data.returnDate)) return;
      const days = daysBetween(data.pickupDate, data.returnDate);
      if (days < 1) {
        ctx.addIssue({
          code: "custom",
          path: ["returnDate"],
          message: "Return must be at least one day after pickup",
        });
      } else if (days > maxDays) {
        ctx.addIssue({
          code: "custom",
          path: ["returnDate"],
          message: `Online bookings are up to ${maxDays} days. Call us for longer rentals.`,
        });
      }
    })
    .transform((data) => ({ ...data, days: daysBetween(data.pickupDate, data.returnDate) }));
}

export type BookingRequest = z.output<ReturnType<typeof createBookingSchema>>;
export type BookingField = keyof z.input<ReturnType<typeof createBookingSchema>>;

export function formDataToBookingInput(form: FormData): Record<string, unknown> {
  const input: Record<string, unknown> = {};
  for (const key of new Set(form.keys())) {
    input[key] = key === "extras" ? form.getAll(key) : form.get(key);
  }
  return input;
}
