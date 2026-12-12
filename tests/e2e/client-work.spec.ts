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
