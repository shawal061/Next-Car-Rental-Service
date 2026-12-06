import { siteConfig } from "@/config/site";

/**
 * Pricing rules. Everything is computed in minor units (cents) so totals
 * never pick up floating-point rounding errors. The server recomputes every
 * quote; the price shown in the browser is only a preview.
 */

export const extraOptions = [
  {
    id: "full-protection",
    label: "Full protection",
    description: "Lowers your excess for damage and theft to zero.",
    perDay: 18,
  },
  {
    id: "additional-driver",
    label: "Additional driver",
    description: "A second person may drive. They must meet the same age rule.",
    perDay: 8,
  },
  {
    id: "child-seat",
    label: "Child seat",
    description: "Fitted before pickup. Tell us the child's age in the notes.",
    perDay: 6,
  },
] as const;

export type ExtraId = (typeof extraOptions)[number]["id"];
export const extraIds = extraOptions.map((e) => e.id) as [ExtraId, ...ExtraId[]];

export interface QuoteLine {
  id: ExtraId;
  label: string;
  perDayCents: number;
  totalCents: number;
}

export interface Quote {
  days: number;
  dailyRateCents: number;
  baseCents: number;
  discountCents: number;
  extras: QuoteLine[];
  extrasCents: number;
  totalCents: number;
}

export function calculateQuote(input: {
  dailyRate: number;
  days: number;
  extras: readonly string[];
}): Quote {
  const { dailyRate, days } = input;
  if (!Number.isInteger(days) || days < 1) {
    throw new RangeError(`A rental lasts at least one day, got ${days}`);
  }

  const dailyRateCents = dailyRate * 100;
  const baseCents = dailyRateCents * days;
  const { weeklyDiscountMinDays, weeklyDiscountRate } = siteConfig.rental;
  const discountCents =
    days >= weeklyDiscountMinDays ? Math.round(baseCents * weeklyDiscountRate) : 0;

  const chosen = new Set(input.extras);
  const extras: QuoteLine[] = extraOptions
    .filter((option) => chosen.has(option.id))
    .map((option) => ({
      id: option.id,
      label: option.label,
      perDayCents: option.perDay * 100,
      totalCents: option.perDay * 100 * days,
    }));
  const extrasCents = extras.reduce((sum, line) => sum + line.totalCents, 0);

  return {
    days,
    dailyRateCents,
    baseCents,
    discountCents,
    extras,
    extrasCents,
    totalCents: baseCents - discountCents + extrasCents,
  };
}
