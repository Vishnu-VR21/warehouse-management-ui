
import { test, expect, type Page } from "@playwright/test";

const adminUsername = process.env.EVAL_ADMIN_USERNAME;
const adminPassword = process.env.EVAL_ADMIN_PASSWORD;

const auditorUsername = process.env.EVAL_AUDITOR_USERNAME;
const auditorPassword = process.env.EVAL_AUDITOR_PASSWORD;

const technicianUsername = process.env.EVAL_TECHNICIAN_USERNAME;
const technicianPassword = process.env.EVAL_TECHNICIAN_PASSWORD;

async function login(
  page: Page,
  username: string | undefined,
  password: string | undefined
) {
  test.skip(
    !username || !password,
    "Required demo credentials are not configured."
  );

  await page.goto("/");

  await page.getByLabel("Username").fill(username!);
  await page.getByLabel("Password").fill(password!);

  await page.getByRole("button", { name: "Sign In" }).click();

  await expect(page).toHaveURL(/\/dashboard$/, {
    timeout: 15000,
  });
}

test("admin can log in and access the dashboard", async ({ page }) => {
  await login(page, adminUsername, adminPassword);

  await expect(
    page.getByRole("link", { name: /user management/i })
  ).toBeVisible();
});

test("auditor can log in but cannot access user management", async ({
  page,
}) => {
  await login(page, auditorUsername, auditorPassword);

  await expect(
    page.getByRole("link", { name: /user management/i })
  ).toHaveCount(0);
});

test("technician can log in but cannot access user management", async ({
  page,
}) => {
  await login(page, technicianUsername, technicianPassword);

  await expect(
    page.getByRole("link", { name: /user management/i })
  ).toHaveCount(0);
});

test("invalid credentials display an error message", async ({ page }) => {
  await page.goto("/");

  await page.getByLabel("Username").fill("invalid_playwright_user");
  await page.getByLabel("Password").fill("IncorrectPassword123!");

  await page.getByRole("button", { name: "Sign In" }).click();

  await expect(page.getByRole("alert")).toBeVisible();
  await expect(page).toHaveURL("/");
});
