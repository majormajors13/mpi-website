import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const viewports = [
  { name: "320px phone", width: 320, height: 720 },
  { name: "360px phone", width: 360, height: 800 },
  { name: "390px phone", width: 390, height: 844 },
  { name: "430px phone", width: 430, height: 932 },
  { name: "500px phone", width: 500, height: 900 },
  { name: "landscape phone", width: 844, height: 390 },
  { name: "768px tablet", width: 768, height: 1024 },
  { name: "1024px laptop", width: 1024, height: 768 },
  { name: "1280px desktop", width: 1280, height: 900 },
  { name: "1440px desktop", width: 1440, height: 1000 },
  { name: "1920px desktop", width: 1920, height: 1080 },
];

for (const viewport of viewports) {
  test(`has no horizontal overflow at ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    const dimensions = await page.evaluate(() => ({
      bodyClientWidth: document.body.clientWidth,
      bodyScrollWidth: document.body.scrollWidth,
      rootClientWidth: document.documentElement.clientWidth,
      rootScrollWidth: document.documentElement.scrollWidth,
    }));

    expect(dimensions.bodyScrollWidth).toBeLessThanOrEqual(
      dimensions.bodyClientWidth,
    );
    expect(dimensions.rootScrollWidth).toBeLessThanOrEqual(
      dimensions.rootClientWidth,
    );
  });
}

for (const percentage of [125, 150, 200]) {
  test(`reflows without overflow at ${percentage}% text size`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    await page.addStyleTag({
      content: `html { font-size: ${percentage}% !important; }`,
    });

    const dimensions = await page.evaluate(() => ({
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
    }));

    expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth);
  });
}

test("uses a logical landmark and heading structure", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator(".site-header")).toHaveCount(1);
  await expect(page.locator(".site-header nav")).toHaveCount(1);
  await expect(page.locator("main")).toHaveCount(1);
  await expect(page.locator("footer")).toHaveCount(1);
  await expect(page.locator("h1")).toHaveCount(1);

  const headings = await page
    .locator("main :is(h1, h2, h3, h4, h5, h6)")
    .evaluateAll((elements) =>
      elements.map((element) => ({
        level: Number(element.tagName.slice(1)),
        text: element.textContent?.trim() ?? "",
      })),
    );

  expect(headings[0]?.level).toBe(1);
  expect(headings.every(({ text }) => text.length > 0)).toBe(true);
  for (let index = 1; index < headings.length; index += 1) {
    expect(headings[index].level).toBeLessThanOrEqual(
      headings[index - 1].level + 1,
    );
  }

  const labelledSections = page.locator("main section[aria-labelledby]");
  for (let index = 0; index < (await labelledSections.count()); index += 1) {
    const labelId = await labelledSections
      .nth(index)
      .getAttribute("aria-labelledby");
    expect(labelId).not.toBeNull();
    await expect(page.locator(`#${labelId}`)).toHaveCount(1);
  }
});

test("homepage hero introduces the site without duplicate branding or CTAs", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator(".site-header")).toContainText(
    "Major Problem Industries",
  );
  await expect(page.locator("#hero-title")).toHaveText(
    "Websites and tools for small businesses.",
  );
  await expect(page.locator(".hero__eyebrow")).toHaveCount(1);
  await expect(page.locator(".hero__eyebrow")).toContainText("North Texas");
  await expect(
    page.getByRole("link", { name: "See client work" }),
  ).toHaveAttribute("href", "#client-portfolio");
  await expect(page.locator(".hero__content")).not.toContainText("pricing");
});

test("workshop board exposes real projects without dead bench states", async ({
  page,
}) => {
  await page.goto("/");
  const board = page.locator("#workshop");
  await expect(board.getByRole("link")).toHaveCount(5);
  await expect(
    board.getByRole("link", { name: /Luna Lead Desk/ }),
  ).toHaveAttribute("href", "/lead-desk/");
  await expect(board.getByText("Bench available")).toHaveCount(0);
  const luna = board.getByRole("link", { name: /^LUNA Persistent/ });
  await luna.focus();
  await expect(luna).toBeFocused();
  await expect(luna).toHaveAttribute("href", "/luna/");
});

test("homepage introduces LUNA positively and keeps its project framing", async ({
  page,
}) => {
  await page.goto("/");

  await expect(page.locator("#luna")).toContainText("built around continuity");
  await expect(page.locator("#luna")).toContainText("ongoing projects");
  await expect(page.locator("#luna .luna__cta")).toHaveText("Meet LUNA");
  await expect(page.locator("#luna")).not.toContainText("Buy");
  await expect(page.locator("#luna")).not.toContainText("Get started");
});

test("footer diagnostic reveals one accessible easter egg", async ({
  page,
}) => {
  await page.goto("/");
  const control = page.locator("[data-workshop-control]");
  await control.click({ clickCount: 4 });
  await expect(page.locator("[data-workshop-message]")).toHaveText(
    "Diagnostic complete. Problem remains interesting.",
  );
  await expect(control).toBeDisabled();
});

test("top navigation opens dedicated pages and stays on one row on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Primary navigation" });
  const links = nav.getByRole("link");
  await expect(links).toHaveText(["Home", "Work", "LUNA"]);
  expect(
    await links.evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute("href")),
    ),
  ).toEqual(["/", "/work-with-mpi/", "/luna/"]);
  expect(
    new Set(
      await links.evaluateAll((nodes) =>
        nodes.map((node) => node.getBoundingClientRect().top),
      ),
    ).size,
  ).toBe(1);
  await nav.getByRole("link", { name: "Work", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Work with MPI", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Work", exact: true }),
  ).toHaveAttribute("aria-current", "page");
  await page
    .getByRole("navigation")
    .getByRole("link", { name: "LUNA", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "LUNA", exact: true, level: 1 }),
  ).toBeVisible();
});

test("sticky header leaves the inquiry target visible", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/work-with-mpi/");
  await page.getByRole("link", { name: "Tell me what you need" }).click();
  const header = await page.locator(".site-header").boundingBox();
  const target = await page.locator("#inquire").boundingBox();
  expect(header).not.toBeNull();
  expect(target).not.toBeNull();
  expect(target!.y).toBeGreaterThanOrEqual(header!.height);
});

test("skip link moves focus to the main landmark", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.locator(".skip-link")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
});

test("keyboard focus follows the visual navigation order", async ({ page }) => {
  await page.goto("/");
  const expectedFocusOrder = [
    ".skip-link",
    ".site-brand",
    'nav a[href="/"]',
    'nav a[href="/work-with-mpi/"]',
    'nav a[href="/luna/"]',
  ];

  for (const selector of expectedFocusOrder) {
    await page.keyboard.press("Tab");
    await expect(page.locator(selector)).toBeFocused();
  }
});

test("logos reserve dimensions and use intentional accessible names", async ({
  page,
}) => {
  await page.goto("/");
  const logoSelectors = [".site-brand__logo", ".hero__logo", ".luna__logo"];
  const images = await Promise.all(
    logoSelectors.map((selector) =>
      page.locator(selector).evaluate((element) => {
        const image = element as HTMLImageElement;
        return {
          alt: image.alt,
          height: image.height,
          srcset: image.srcset,
          width: image.width,
        };
      }),
    ),
  );

  for (const image of images) {
    expect(image.width).toBeGreaterThan(0);
    expect(image.height).toBeGreaterThan(0);
  }
  expect(images[0].alt).toBe("");
  expect(images[1].alt.length).toBeGreaterThan(0);
  expect(images[2].alt).toBe("");
  expect(images[1].srcset.length).toBeGreaterThan(0);
  expect(images[2].srcset.length).toBeGreaterThan(0);
});

test("phone links provide practical touch targets", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/");

  const targets = page.locator("header a");
  for (let index = 0; index < (await targets.count()); index += 1) {
    const box = await targets.nth(index).boundingBox();
    expect(box).not.toBeNull();
    expect(box!.height).toBeGreaterThanOrEqual(44);
  }
});

test("reduced motion removes animation and smooth scrolling", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  const motion = await page.evaluate(() => ({
    animation: getComputedStyle(
      document.querySelector<HTMLElement>(".status-label__indicator")!,
    ).animationName,
    scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
  }));

  expect(motion.animation).toBe("none");
  expect(motion.scrollBehavior).toBe("auto");
  await expect(page.locator(".hero")).toHaveCSS("overflow", "clip");
});

test("workshop board becomes a single column on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const columns = await page
    .locator(".workshop-board__areas")
    .evaluate((element) => getComputedStyle(element).gridTemplateColumns);
  expect(columns.trim().split(/\s+/)).toHaveLength(1);
});

test("focus remains visible in forced-colors mode", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  await page.goto("/");
  await page.keyboard.press("Tab");

  const outline = await page.locator(".skip-link").evaluate((element) => {
    const styles = getComputedStyle(element);
    return { style: styles.outlineStyle, width: styles.outlineWidth };
  });

  expect(outline.style).not.toBe("none");
  expect(Number.parseFloat(outline.width)).toBeGreaterThan(0);
});

test("has no serious or critical axe violations", async ({ page }) => {
  await page.goto("/");
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  const highImpactViolations = results.violations.filter(
    ({ impact }) => impact === "serious" || impact === "critical",
  );

  expect(highImpactViolations).toEqual([]);
});

test("publishes production metadata and crawler assets", async ({
  page,
  request,
}) => {
  await page.goto("/");

  await expect(page).toHaveTitle(
    "Small Business Websites & Automation | Major Problem Industries",
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://majorproblemindustries.com/",
  );
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    "content",
    "Small Business Websites & Automation | Major Problem Industries",
  );
  await expect(page.locator('meta[property="og:description"]')).toHaveAttribute(
    "content",
    /independent software studio/,
  );
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    "content",
    "https://majorproblemindustries.com/social-preview.png",
  );
  const faviconHref = await page
    .locator('link[rel="icon"]')
    .getAttribute("href");
  expect(faviconHref).toMatch(/\/_astro\/favicon\.[\w-]+\.png$/);

  expect((await request.get("/social-preview.png")).ok()).toBe(true);
  expect((await request.get(faviconHref!)).ok()).toBe(true);
  const robots = await request.get("/robots.txt");
  expect(robots.ok()).toBe(true);
  expect(await robots.text()).toContain("Allow: /");
  expect(
    await page.locator("html").evaluate((element) => element.outerHTML),
  ).not.toContain("localhost");
});

test("builds an accessible 404 page with a working home link", async ({
  page,
}) => {
  await page.goto("/404.html");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Major problem detected.",
  );
  const homeLink = page.getByRole("link", {
    name: "Return to Major Problem Industries",
  });
  await expect(homeLink).toHaveAttribute("href", "/");
  await homeLink.click();
  await expect(page).toHaveURL("/");
});

test("website and software work has a direct entry without replacing project sections", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator(".hero__summary")).toContainText(
    "small business web design",
  );
  const work = page.locator("#client-work");
  await expect(
    work.getByRole("heading", { name: "For service businesses" }),
  ).toBeVisible();
  await expect(
    work.getByRole("link", { name: "Explore services" }),
  ).toHaveAttribute("href", "/work-with-mpi/");
  await expect(
    work.getByRole("link", { name: "Start an inquiry" }),
  ).toHaveAttribute("href", "/work-with-mpi/#inquire");
  const sectionIds = await page
    .locator("main section[id]")
    .evaluateAll((sections) => sections.map((section) => section.id));
  // Owner requested client evidence early in the quality revision.
  expect(sectionIds).toEqual([
    "client-work",
    "luna",
    "lead-desk",
    "workshop",
    "about",
  ]);
  for (const selector of ["#luna", "#lead-desk", "#workshop", "#about"]) {
    await expect(page.locator(selector)).toHaveCount(1);
  }
});

for (const width of [390, 1440]) {
  test(`Featured client is easy to reach at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.getByRole("link", { name: "See client work" }).click();
    await expect(page).toHaveURL(/#client-portfolio$/);
    const portfolio = page.locator("#client-portfolio");
    await expect(portfolio).toContainText("Completed client project");
    await expect(portfolio).toContainText(
      "online booking and payments are not live yet",
    );
    await expect(
      portfolio.getByRole("link", { name: "Visit NoSquillCuts" }),
    ).toHaveAttribute("href", "https://nosquillcuts.com/");
    await portfolio.screenshot({
      path: `private-previews/Approved client portfolio - ${width}.png`,
    });
    await page.goto("/work-with-mpi/");
    const featured = page.locator(".featured-client");
    await expect(featured).toContainText("NoSquillCuts");
    await expect(featured).toContainText(
      "booking and payments are not live yet",
    );
    await expect(
      featured.getByRole("link", { name: "Visit NoSquillCuts" }),
    ).toHaveAttribute("href", "https://nosquillcuts.com/");
    await featured.screenshot({
      path: `private-previews/Approved work portfolio - ${width}.png`,
    });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  });
}

for (const width of [390, 1440]) {
  test(`proof-first layout has a primary action in its first screen at ${width}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.goto("/");
    const action = page.getByRole("link", {
      name: "Work with MPI",
      exact: true,
    });
    await expect(action).toBeVisible();
    const rect = await action.boundingBox();
    expect(rect!.y + rect!.height).toBeLessThan(width === 390 ? 844 : 900);
    await page.screenshot({
      path: `private-previews/Quality-home-${width}.png`,
    });
    await page.goto("/projects/nosquillcuts/");
    const capture = page.locator(".client-capture img");
    await expect(capture).toBeVisible();
    expect(
      await capture.evaluate((img) => (img as HTMLImageElement).naturalWidth),
    ).toBe(1200);
  });
}
