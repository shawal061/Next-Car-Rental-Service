import { expect, test } from "@playwright/test";
import { daysFromToday, expectNoAccessibilityViolations } from "./helpers";

test.describe("home page", () => {
  test("searching from the sign shows trip prices in the catalogue", async ({ page }) => {
    await page.goto("/");
    const sign = page.locator(".road-sign");

    await sign.getByLabel("Pick up at").selectOption("central-station");
    await sign.getByLabel("Pickup date").fill(daysFromToday(10));
    await sign.getByLabel("Return date").fill(daysFromToday(14));
    await sign.getByRole("button", { name: "See cars and prices" }).click();

    await expect(page).toHaveURL(/\/cars\?location=central-station&from=.+&to=.+/);
    await expect(page.getByRole("heading", { name: /Prices for 4 days/ })).toContainText(
      "Central station",
    );
    await expect(page.getByText("for 4 days").first()).toBeVisible();
  });

  test("has no detectable accessibility problems", async ({ page }) => {
    await page.goto("/");
    await expectNoAccessibilityViolations(page);
  });
});

test.describe("catalogue", () => {
  test("filters by type of car and clears the filter", async ({ page, isMobile }) => {
    await page.goto("/cars");
    if (isMobile) await page.locator("summary", { hasText: "Filters" }).click();
    const filters = page.locator(isMobile ? "#m-filters" : "#d-filters");

    await filters.getByLabel("SUV").check();
    await expect(page).toHaveURL(/category=suv/);
    await expect(page.getByRole("heading", { name: "3 cars match" })).toBeVisible();

    await page.getByRole("link", { name: "Clear filters" }).first().click();
    await expect(page).toHaveURL(/\/cars$/);
    await expect(page.getByRole("heading", { name: "18 cars" })).toBeVisible();
  });

  test("sorts by price", async ({ page }) => {
    await page.goto("/cars");
    await page.getByLabel("Sort by").selectOption("price-asc");
    await expect(page).toHaveURL(/sort=price-asc/);
    await expect(page.locator("article").first()).toContainText("Kia Picanto");
  });

  test("explains an empty result", async ({ page }) => {
    await page.goto("/cars?q=spaceship");
    await expect(page.getByRole("heading", { name: "No cars match" })).toBeVisible();
    await expect(page.getByText("No car has all of these.")).toBeVisible();
  });

  test("pages through the fleet", async ({ page }) => {
    await page.goto("/cars");
    await page.getByRole("link", { name: "Next", exact: true }).click();
    await expect(page).toHaveURL(/page=2/);
    await expect(page.getByRole("link", { name: "Page 2" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  test("has no detectable accessibility problems", async ({ page }) => {
    await page.goto(`/cars?from=${daysFromToday(10)}&to=${daysFromToday(12)}`);
    await expectNoAccessibilityViolations(page);
  });
});

test.describe("navigation", () => {
  test("mobile menu opens and closes", async ({ page, isMobile }) => {
    test.skip(!isMobile, "mobile only");
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    const menu = page.getByRole("navigation", { name: "Main" });
    await expect(menu.getByRole("link", { name: "Our cars" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(menu.getByRole("link", { name: "Our cars" })).toBeHidden();
  });

  test("unknown pages return 404 with a way back", async ({ page }) => {
    const response = await page.goto("/cars/batmobile");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "This page doesn't exist" })).toBeVisible();
    await page.getByRole("link", { name: "See all our cars" }).click();
    await expect(page).toHaveURL(/\/cars$/);
  });
});
