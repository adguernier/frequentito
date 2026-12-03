import { test, expect, type Page } from "@playwright/test";

import { login } from "./helpers/login";

const FORMAT: Intl.DateTimeFormatOptions = {
  weekday: "long",
  year: "numeric",
  month: "long",
  day: "numeric",
};

// The component falls back to navigator.language, so pin it to keep the expected
// string independent of the machine running the tests.
const pinLocale = (page: Page, locale: string) =>
  page.addInitScript((value) => {
    Object.defineProperty(navigator, "language", {
      get: () => value,
      configurable: true,
    });
  }, locale);

test.describe("Current date", () => {
  test("is displayed on the homepage", async ({ page }) => {
    await login(page);

    await expect(page.locator("time")).toBeVisible();
  });

  test("exposes an ISO 8601 datetime attribute", async ({ page }) => {
    await login(page);

    const datetime = await page.locator("time").getAttribute("datetime");

    expect(datetime).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
  });

  test("is formatted with the browser locale", async ({ page }) => {
    await pinLocale(page, "fr-FR");
    await login(page);

    await expect(page.locator("time")).toHaveText(
      new Intl.DateTimeFormat("fr-FR", FORMAT).format(new Date())
    );
  });

  test("moves to the next day at midnight", async ({ page }) => {
    const almostMidnight = new Date();
    almostMidnight.setHours(23, 59, 0, 0);
    const nextDay = new Date(almostMidnight);
    nextDay.setHours(24, 0, 0, 0);

    await pinLocale(page, "en-US");
    await login(page);

    // Installed after login so the session is established against the real clock.
    await page.clock.install({ time: almostMidnight });
    await page.reload();
    await page.clock.fastForward(70_000);

    await expect(page.locator("time")).toHaveText(
      new Intl.DateTimeFormat("en-US", FORMAT).format(nextDay)
    );
  });
});
