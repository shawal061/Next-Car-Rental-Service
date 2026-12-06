import { siteConfig } from "@/config/site";

const options = { style: "currency", currency: siteConfig.currency } as const;
const wholeFormatter = new Intl.NumberFormat(siteConfig.locale, {
  ...options,
  maximumFractionDigits: 0,
});
const centsFormatter = new Intl.NumberFormat(siteConfig.locale, {
  ...options,
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Formats an amount in minor units (cents): whole amounts without decimals
 * ("$45"), anything else with exactly two ("$45.50", never "$45.5").
 */
export function formatMoney(cents: number): string {
  return (cents % 100 === 0 ? wholeFormatter : centsFormatter).format(cents / 100);
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}
