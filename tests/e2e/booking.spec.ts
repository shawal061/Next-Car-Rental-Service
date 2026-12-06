import { expect, test } from "@playwright/test";
import { daysFromToday, expectNoAccessibilityViolations, webhookUrl } from "./helpers";

test.describe("booking request", () => {
  test("shows what to fix, then sends the request to the business", async ({ page, request }) => {
    const from = daysFromToday(20);
    const to = daysFromToday(27);
    await page.goto(`/cars/toyota-corolla?location=airport&from=${from}&to=${to}`);
    const form = page.locator("form", {
      has: page.getByRole("button", { name: "Send booking request" }),
    });

    // Trip carried over from the catalogue; 7 days of $49 with the weekly discount.
    await expect(form.getByLabel("Pickup date")).toHaveValue(from);
    await expect(form.getByText("Weekly discount (10%)")).toBeVisible();
    await expect(form.getByText("$308.70")).toBeVisible();

    await form.getByRole("button", { name: "Send booking request" }).click();
    await expect(form.getByText("Enter your full name")).toBeVisible();
    await expect(form.getByLabel("Full name")).toBeFocused();
    await expectNoAccessibilityViolations(page);

    await form.getByLabel(/Child seat/).check();
    await expect(form.getByText("$350.70")).toBeVisible();
    await form.getByLabel("Full name").fill("Ada Lovelace");
    const email = `ada+${test.info().project.name}-${Date.now()}@example.com`;
    await form.getByLabel("Email").fill(email);
    await form.getByLabel("Phone").fill("+1 555 0123");
    await form.getByLabel(/at least 21/).check();
    await form.getByRole("button", { name: "Send booking request" }).click();

    await expect(page.getByRole("heading", { name: "Request sent" })).toBeFocused();
    const reference = await page.locator("strong", { hasText: /^NCR-/ }).textContent();
    expect(reference).toMatch(/^NCR-[A-Z0-9]{6}$/);

    // The business received the request with a price the server worked out itself.
    const received = await (await request.get(`${webhookUrl}/requests`)).json();
    const sent = received.find((r: { customer: { email: string } }) => r.customer.email === email);
    expect(sent).toMatchObject({
      reference,
      vehicle: { slug: "toyota-corolla" },
      rental: { pickupDate: from, returnDate: to, days: 7 },
      extras: ["Child seat"],
      quote: { totalCents: 35_070 },
    });
  });

  test("keeps the return date after the pickup date", async ({ page }) => {
    await page.goto("/cars/kia-picanto");
    const form = page.locator("form", {
      has: page.getByRole("button", { name: "Send booking request" }),
    });
    const later = daysFromToday(40);
    await form.getByLabel("Pickup date").fill(later);
    await expect(form.getByLabel("Return date")).toHaveValue(
      new Date(Date.parse(later) + 3 * 86_400_000).toISOString().slice(0, 10),
    );
  });
});
