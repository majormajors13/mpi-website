import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

for (const width of [320, 390, 1440]) {
  test(`Lead Desk launch page works at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/lead-desk/");
    await expect(
      page.getByRole("heading", {
        name: /You clock out\. Lead Desk doesn.t\./,
        exact: true,
      }),
    ).toBeVisible();
    await expect(
      page.getByText(
        "Website inquiry drafting is in local testing. Public after-hours intake and voicemail are not live.",
      ),
    ).toBeVisible();
    for (const name of [
      "A whole-home HVAC replacement.",
      "Keep the job together.",
      "One Windows PC. Your records stay with you.",
    ])
      await expect(
        page.getByRole("heading", { name, exact: true }),
      ).toBeVisible();
    await expect(page.locator("main button, main form, main nav")).toHaveCount(
      0,
    );
    await expect(
      page.locator(
        'main a[href^="#"],main a[href*="/demo/"],main a[href*="stripe.com"],main a[download]',
      ),
    ).toHaveCount(0);
    await expect(page.locator("a.skip-link")).toHaveAttribute(
      "href",
      "#main-content",
    );
    await expect(
      page.getByText(/FIELD FILE|job ticket|walkthrough|interactive demo/i),
    ).toHaveCount(0);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    {
      await expect(
        page.getByText(
          "Actual Luna Lead Desk preview. This whole-home duct and air handler replacement uses sample rates, not a customer quote.",
        ),
      ).toBeVisible();
      await expect
        .poll(async () =>
          page
            .locator(".product-image img")
            .evaluate((image: HTMLImageElement) => image.naturalWidth),
        )
        .toBeGreaterThan(0);
    }
    if (width === 1440) {
      const a11y = await new AxeBuilder({ page }).analyze();
      expect(
        a11y.violations.filter(
          (v) => v.impact === "serious" || v.impact === "critical",
        ),
      ).toEqual([]);
    }
    if (width !== 320)
      await page.screenshot({
        path: `private-previews/Lead Desk HVAC - ${width === 390 ? "phone" : "desktop"}.png`,
        fullPage: true,
      });
    await page.goto("/lead-desk/demo/");
    await expect(page).toHaveURL(/lead-desk\/$/);
    await expect(
      page.getByRole("heading", {
        name: /You clock out\. Lead Desk doesn.t\./,
        exact: true,
      }),
    ).toBeVisible();
  });
}
