import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

for (const width of [320, 390, 1440]) {
  test(`Lead Desk launch page works at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/lead-desk/");
    await expect(
      page.getByRole("heading", {
        name: /Review every inquiry\. Keep the next step clear\./,
        exact: true,
      }),
    ).toBeVisible();
    await expect(
      page.getByText(
        "Website inquiry drafting has been tested privately. Public after-hours intake and voicemail are not live.",
      ),
    ).toBeVisible();
    const demoLink = page.getByRole("link", {
      name: "View the private app demonstration",
    });
    await expect(demoLink).toBeVisible();
    await expect(demoLink).toHaveAttribute("href", "#demo");
    await expect(
      page.getByText(
        "Actual app screens with fictional requests, not an interactive product or live trial.",
      ),
    ).toBeVisible();
    await demoLink.click();
    await expect(page).toHaveURL(/#demo$/);
    await expect(page.locator("#demo .outcome")).toHaveCount(2);
    const setup = page.getByRole("region", {
      name: "Get your intake details ready.",
    });
    await expect(setup).toBeVisible();
    const setupDisclosure = setup.locator("details");
    await expect(setupDisclosure).not.toHaveAttribute("open", "");
    await setupDisclosure.locator("summary").click();
    await expect(setupDisclosure).toHaveAttribute("open", "");
    await expect(setup.getByText("Not now", { exact: true })).toBeVisible();
    await expect(
      setup.getByText(
        "Business settings → Website inquiries → Set up website & voicemail",
      ),
    ).toBeVisible();
    await expect(
      setup.getByRole("heading", { name: "Keep your existing inquiry form." }),
    ).toBeVisible();
    await expect(
      setup.getByRole("heading", { name: "Keep your business number." }),
    ).toBeVisible();
    await expect(
      setup.getByText(/refreshing the same tab can restore unsaved details/),
    ).toBeVisible();
    await expect(
      setup.getByText(/Saving details does not connect either channel/),
    ).toBeVisible();
    await expect(setup.locator("a, button, form")).toHaveCount(0);
    if (width !== 320)
      await setup.screenshot({
        path: `private-previews/Lead Desk Setup Guide - ${width === 390 ? "phone" : "desktop"}.png`,
      });
    const roadmap = page.getByRole("region", {
      name: "The next shift: answer the call.",
    });
    await expect(roadmap).toBeVisible();
    const roadmapDisclosure = roadmap.locator("details");
    await expect(roadmapDisclosure).not.toHaveAttribute("open", "");
    await roadmapDisclosure.locator("summary").click();
    await expect(roadmapDisclosure).toHaveAttribute("open", "");
    await expect(roadmap.getByText(/^NEXT/)).toHaveCount(2);
    await expect(roadmap.getByText(/^THEN/)).toHaveCount(3);
    await expect(roadmap.getByText(/^LATER/)).toHaveCount(2);
    for (const name of [
      "Answer the call. Handle the request.",
      "Bring in a person when it matters.",
      "Answer questions on your site.",
      "Book while the customer is still there.",
      "Pick up the same conversation by text.",
      "Catch missed and dropped calls.",
      "Follow up on quotes that go quiet.",
    ]) {
      await expect(
        roadmap.getByRole("heading", { name, exact: true }),
      ).toBeVisible();
    }
    await expect(
      roadmap.getByText(/approved answers about hours/),
    ).toBeVisible();
    await expect(roadmap.getByText(/priority callback/)).toBeVisible();
    await expect(roadmap.getByText(/Future work only/)).toBeVisible();
    await expect(roadmap.getByText(/does not answer live calls/)).toBeVisible();
    await expect(roadmap.locator("a, button, form")).toHaveCount(0);
    if (width !== 320)
      await roadmap.screenshot({
        path: `private-previews/Lead Desk Voice Roadmap - ${width === 390 ? "phone" : "desktop"}.png`,
      });
    const trial = page.getByRole("region", {
      name: "Proposed trial: 7 days, up to 100 leads.",
    });
    await expect(trial).toBeVisible();
    await expect(
      trial.getByText("PROPOSED TRIAL / Not available yet"),
    ).toBeVisible();
    await expect(
      trial.getByText(/including imported leads, count toward the 100 total/),
    ).toBeVisible();
    await expect(
      trial.getByText(
        /keep working on existing leads through the end of the trial/,
      ),
    ).toBeVisible();
    await expect(
      trial.getByText(
        /After it ends, you can still view and export your leads/,
      ),
    ).toBeVisible();
    await expect(
      trial.getByText(/Windows trial is not available to download yet/),
    ).toBeVisible();
    await expect(trial.locator("a, button, form")).toHaveCount(0);
    if (width === 390) {
      await trial.screenshot({
        path: "private-previews/Lead Desk - planned trial - phone.png",
      });
    }
    for (const name of [
      "A clear request becomes a draft.",
      "A vague request gets a callback.",
      "Keep the job together.",
      "Know what needs your attention.",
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
        'main a[href^="#"]:not([href="#demo"]),main a[href*="/demo/"],main a[href*="stripe.com"],main a[download]',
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
    const outcomes = page.locator(".outcome");
    await expect(outcomes).toHaveCount(2);
    await expect(
      outcomes.nth(0).getByText("$2,720 sample estimate", { exact: true }),
    ).toBeVisible();
    await expect(
      outcomes.nth(0).getByText(/nothing is sent automatically/),
    ).toBeVisible();
    await expect(
      outcomes.nth(1).getByText(/No estimate is generated/),
    ).toBeVisible();
    await expect(
      outcomes.nth(1).getByText(/voicemail was simulated; no call was placed/),
    ).toBeVisible();
    await expect(
      page.getByText(/Public web intake and phone integrations are not live/),
    ).toBeVisible();
    await expect(
      page.getByText(/whole-home HVAC replacement|18-line draft/),
    ).toHaveCount(0);
    for (const photo of await page.locator(".outcome img").all()) {
      await expect
        .poll(async () =>
          photo.evaluate((node: HTMLImageElement) => node.naturalWidth),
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
        path: `private-previews/Lead Desk Natural Intake and Trial - ${width === 390 ? "phone" : "desktop"}.png`,
        fullPage: true,
      });
    await page.goto("/lead-desk/demo/");
    await expect(page).toHaveURL(/lead-desk\/$/);
    await expect(
      page.getByRole("heading", {
        name: /Review every inquiry\. Keep the next step clear\./,
        exact: true,
      }),
    ).toBeVisible();
  });
}
