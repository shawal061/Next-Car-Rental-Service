import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

/** A date n days from today, YYYY-MM-DD, far enough out to be valid in any time zone. */
export function daysFromToday(n: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Fails the test on any WCAG 2.1 A/AA violation axe can detect. */
export async function expectNoAccessibilityViolations(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(
    results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length} element(s))`),
  ).toEqual([]);
}

export const webhookUrl = "http://localhost:4010";
