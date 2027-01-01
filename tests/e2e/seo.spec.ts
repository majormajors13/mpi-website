import { expect, test } from "@playwright/test";

const site = "https://majorproblemindustries.com";
const routes = [
  "/",
  "/work-with-mpi/",
  "/luna/",
  "/lead-desk/",
  "/projects/software/",
  "/projects/mpi-website/",
  "/projects/motionless-moments/",
  "/projects/nosquillcuts/",
  "/services/small-business-web-design/",
  "/services/website-form-repair/",
];

test("all ten public canonical pages have unique useful metadata and crawlable links", async ({
  page,
}) => {
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  for (const route of routes) {
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      site + route,
    );
    const title = await page.title();
    const description = await page
      .locator('meta[name="description"]')
      .getAttribute("content");
    expect(title.trim()).not.toBe("");
    expect(description?.trim()).toBeTruthy();
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      title,
    );
    await expect(
      page.locator('meta[property="og:description"]'),
    ).toHaveAttribute("content", description!);
    await expect(
      page.locator('meta[name="robots"][content*="noindex"]'),
    ).toHaveCount(0);
    expect(titles.has(title)).toBe(false);
    expect(descriptions.has(description!)).toBe(false);
    titles.add(title);
    descriptions.add(description!);
    const internalLinks = await page
      .locator('a[href^="/"]')
      .evaluateAll((links) =>
        links.map(
          (link) => (link as HTMLAnchorElement).getAttribute("href") ?? "",
        ),
      );
    for (const href of internalLinks) {
      const path = new URL(href, site).pathname;
      if (path !== "/404.html") expect(routes).toContain(path);
    }
  }
});

test("robots advertises a sitemap containing exactly the public canonical routes", async ({
  request,
}) => {
  const robots = await request.get("/robots.txt");
  expect(robots.ok()).toBe(true);
  expect(await robots.text()).toContain(`Sitemap: ${site}/sitemap.xml`);
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  const content = await sitemap.text();
  expect(content).toContain(
    'xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
  );
  expect(
    [...content.matchAll(/<loc>([^<]+)<\/loc>/g)]
      .map((match) => match[1])
      .sort(),
  ).toEqual(routes.map((path) => site + path).sort());
});

test("homepage structured data is factual and excludes fake/local review claims", async ({
  page,
}) => {
  await page.goto("/");
  const raw = await page
    .locator('script[type="application/ld+json"]')
    .textContent();
  expect(raw).toBeTruthy();
  const graph = JSON.parse(raw!)["@graph"];
  expect(graph.map((item: { "@type": string }) => item["@type"])).toEqual([
    "Organization",
    "WebSite",
  ]);
  expect(graph[0]).toMatchObject({
    name: "Major Problem Industries",
    url: site + "/",
    email: "nathanyel.majors@majorproblemindustries.com",
  });
  expect(graph[1]).toMatchObject({
    name: "Major Problem Industries",
    url: site + "/",
  });
  expect(raw).not.toMatch(
    /aggregateRating|LocalBusiness|PostalAddress|"review"|\bLLC\b/,
  );
  await expect(page.locator(".hero__summary")).toContainText(
    "small business web design",
  );
});

test("service page keeps actual public offers and remote-first targeting", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/work-with-mpi/?source=fictional");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    site + "/work-with-mpi/",
  );
  await expect(page).toHaveTitle(/Small Business Web Design & Fixes/);
  await expect(page.locator(".intro")).toContainText("work remotely");
  await expect(
    page.getByRole("heading", { name: "The $250 Website Fix" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "One-page websites from $850" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Tell me what you need" }),
  ).toHaveAttribute("href", "#inquire");
  expect(
    await page.locator("html").evaluate((html) => html.scrollWidth),
  ).toBeLessThanOrEqual(390);
});

test("the 404 document is not indexable and private legal paths are not included", async ({
  page,
  request,
}) => {
  await page.goto("/404.html");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    "noindex",
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    site + "/404.html",
  );
  const sitemap = await request.get("/sitemap.xml");
  expect(await sitemap.text()).not.toMatch(
    /\/privacy\/|\/terms\/|\/accessibility\/|\/reviews\/|\/404/,
  );
});
