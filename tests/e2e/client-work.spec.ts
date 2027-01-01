import { expect, test } from "@playwright/test";

test("homepage inquiry opens the dedicated project page and validates required fields", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Start an inquiry" }).click();
  await expect(page).toHaveURL(/\/work-with-mpi\/?#inquire$/);
  await expect(
    page.getByRole("heading", { name: "Work with MPI" }),
  ).toBeVisible();
  await expect(
    page.getByText("Custom software", { exact: true }).first(),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Open email draft" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Open email draft" }).click();
  await expect(page.getByLabel("Your name")).toBeFocused();
  await expect(
    page.getByText("Nothing is saved or sent by this site.", { exact: false }),
  ).toBeVisible();
  await expect(
    page.locator(
      'a[href="mailto:nathanyel.majors@majorproblemindustries.com"]',
    ),
  ).toBeVisible();
});

test("direct inquiry confirms only an accepted send and keeps a failed draft on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const sent: Record<string, string>[] = [];
  await page.route("**/api/project-inquiry", async (route) => {
    const request = route.request();
    if (request.method() === "GET") {
      await route.fulfill({ json: { available: true } });
      return;
    }
    sent.push(request.postDataJSON());
    if (sent.length === 1) {
      await route.fulfill({ status: 502, json: { error: "delivery" } });
    } else {
      await route.fulfill({ json: { accepted: true } });
    }
  });

  await page.goto("/work-with-mpi/#inquire");
  const submit = page.getByRole("button", { name: "Send inquiry" });
  await expect(submit).toBeVisible();
  await page.getByLabel("Your name").fill("Fixture Owner");
  await page.getByLabel("Your email").fill("owner@example.com");
  await page
    .getByLabel("What would you like to change?")
    .fill("Make booking easier.");
  await submit.click();
  await expect(page.getByRole("status")).toContainText("couldn’t confirm");
  await expect(page.getByLabel("What would you like to change?")).toHaveValue(
    "Make booking easier.",
  );
  await expect(
    page.getByRole("button", { name: "Open email draft instead" }),
  ).toBeVisible();

  await submit.click();
  await expect(page.getByRole("status")).toContainText("Inquiry sent.");
  await expect(page.getByLabel("What would you like to change?")).toHaveValue(
    "",
  );
  await expect(
    page.getByRole("button", { name: "Open email draft instead" }),
  ).toBeHidden();
  expect(sent).toHaveLength(2);
  expect(sent[0]).toMatchObject({
    email: "owner@example.com",
    details: "Make booking easier.",
  });
  expect(
    await page.locator("html").evaluate((html) => html.scrollWidth),
  ).toBeLessThanOrEqual(375);
});

test("business automation is discoverable and routes to the matching inquiry topic", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("link", { name: "Explore business automation" }).click();
  await expect(page).toHaveURL(/\/work-with-mpi\/?#business-automation$/);
  await expect(
    page.getByRole("heading", {
      name: "Automate the work you repeat every day.",
    }),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "Discuss a business automation" })
    .click();
  await expect(page.getByLabel("What kind of project?")).toHaveValue(
    "Business automation",
  );
  await expect(page.getByLabel("What would you like to change?")).toBeVisible();
  expect(
    await page.locator("html").evaluate((html) => html.scrollWidth),
  ).toBeLessThanOrEqual(390);
});

test("buyer service pages route to the correct nonbinding inquiry", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [route, action, topic] of [
    [
      "/services/small-business-web-design/",
      "Request a free private mockup",
      "Starter website",
    ],
    [
      "/services/website-form-repair/",
      "Ask about the $250 website fix",
      "Website form repair",
    ],
  ]) {
    await page.goto(route);
    await expect(page.locator("h1")).toBeVisible();
    expect(
      await page.locator("html").evaluate((html) => html.scrollWidth),
    ).toBeLessThanOrEqual(390);
    await page.getByRole("link", { name: action, exact: true }).first().click();
    await expect(page.getByLabel("What kind of project?")).toHaveValue(topic);
    await expect(
      page.getByLabel("What would you like to change?"),
    ).toBeVisible();
  }
});

test("new service and client-case pages pass mobile axe checks", async ({
  page,
}) => {
  const { default: AxeBuilder } = await import("@axe-core/playwright");
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of [
    "/services/small-business-web-design/",
    "/services/website-form-repair/",
    "/projects/nosquillcuts/",
  ]) {
    await page.goto(route);
    expect(
      await page.locator("html").evaluate((html) => html.scrollWidth),
    ).toBeLessThanOrEqual(390);
    const results = await new AxeBuilder({ page }).analyze();
    expect(
      results.violations.filter(
        ({ impact }) => impact === "serious" || impact === "critical",
      ),
    ).toEqual([]);
  }
});

test("founding-client launch offer stays consistent across desktop and mobile", async ({
  page,
}) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(page.locator(".hero__launch")).toContainText(
      "First 10 founding clients",
    );
    await page.getByRole("link", { name: "See the launch offer" }).click();
    await expect(
      page.getByRole("heading", { name: /First 10 founding clients/ }),
    ).toBeVisible();
    await expect(
      page.getByText(
        "Basic SEO: page title, description, and clear page structure",
        { exact: true },
      ),
    ).toBeVisible();
    await expect(
      page.getByText("Included in your $250 build", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText("Not included in the $250", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText("One revision after you review the design", {
        exact: true,
      }),
    ).toBeVisible();
    await expect(
      page.getByText(
        "Domain registration, hosting, or third-party service fees",
        { exact: true },
      ),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Is the $250 a monthly charge?" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /Custom one-page website/ }),
    ).toBeVisible();
    expect(
      await page.locator("html").evaluate((html) => html.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await page
      .getByRole("link", { name: "Ask about the $250 starter" })
      .click();
    await expect(page.getByLabel("What kind of project?")).toHaveValue(
      "Starter website",
    );
    await expect(
      page.getByRole("heading", { name: /First 10 founding clients/ }),
    ).toBeVisible();
    await expect(
      page.getByText("Included in your $250 build", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText("Not included in the $250", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "The $250 Website Fix" }),
    ).toBeVisible();
    expect(
      await page.locator("html").evaluate((html) => html.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
});
