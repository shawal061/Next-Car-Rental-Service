import { z } from "zod";

export const categories = ["economy", "compact", "midsize", "suv", "premium", "van"] as const;
export const fuelTypes = ["petrol", "diesel", "hybrid", "electric"] as const;
export const transmissions = ["automatic", "manual"] as const;
export const bodyTypes = ["hatchback", "sedan", "wagon", "suv", "van"] as const;

export type Category = (typeof categories)[number];
export type FuelType = (typeof fuelTypes)[number];
export type Transmission = (typeof transmissions)[number];
export type BodyType = (typeof bodyTypes)[number];

export const categoryLabels: Record<Category, string> = {
  economy: "Economy",
  compact: "Compact",
  midsize: "Midsize",
  suv: "SUV",
  premium: "Premium",
  van: "Van and people carrier",
};

export const fuelLabels: Record<FuelType, string> = {
  petrol: "Petrol",
  diesel: "Diesel",
  hybrid: "Hybrid",
  electric: "Electric",
};

export const transmissionLabels: Record<Transmission, string> = {
  automatic: "Automatic",
  manual: "Manual",
};

export const vehicleSchema = z
  .object({
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase words joined by hyphens"),
    make: z.string().min(1),
    model: z.string().min(1),
    year: z.number().int().min(2000).max(2100),
    category: z.enum(categories),
    bodyType: z.enum(bodyTypes),
    fuel: z.enum(fuelTypes),
    transmission: z.enum(transmissions),
    seats: z.number().int().min(2).max(9),
    doors: z.number().int().min(2).max(5),
    /** Large suitcases that fit in the boot. */
    bags: z.number().int().min(0).max(10),
    /** Price per day in whole currency units. */
    dailyRate: z.number().int().positive(),
    /** Electric range in km; electric cars only. */
    rangeKm: z.number().int().positive().optional(),
    color: z.object({
      name: z.string().min(1),
      hex: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    }),
    features: z.array(z.string().min(1)).min(1),
    description: z.string().min(1),
    featured: z.boolean().default(false),
  })
  .refine((v) => (v.fuel === "electric") === (v.rangeKm !== undefined), {
    error: "rangeKm is required for electric cars and only for them",
    path: ["rangeKm"],
  });

export type Vehicle = z.output<typeof vehicleSchema>;
export type VehicleInput = z.input<typeof vehicleSchema>;

export function vehicleName(vehicle: Pick<Vehicle, "make" | "model">): string {
  return `${vehicle.make} ${vehicle.model}`;
}
