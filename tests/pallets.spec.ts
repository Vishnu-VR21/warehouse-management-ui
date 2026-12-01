
import { test, expect } from "@playwright/test";

const adminUsername = process.env.EVAL_ADMIN_USERNAME;
const adminPassword = process.env.EVAL_ADMIN_PASSWORD;

const technicianUsername = process.env.EVAL_TECHNICIAN_USERNAME;
const technicianPassword = process.env.EVAL_TECHNICIAN_PASSWORD;

const auditorUsername = process.env.EVAL_AUDITOR_USERNAME;
const auditorPassword = process.env.EVAL_AUDITOR_PASSWORD;

test("admin can load and unload a pallet", async ({ page }) => {
  test.skip(
    !adminUsername || !adminPassword,
    "Set admin credentials before running this test."
  );

  // Log in as Admin
  await page.goto("/");

  await page.getByLabel("Username").fill(adminUsername!);
  await page.getByLabel("Password").fill(adminPassword!);

  await page.getByRole("button", { name: "Sign In" }).click();

  await expect(page).toHaveURL(/\/dashboard$/);

  // Open Pallet Management
  await page.goto("/pallets");

  await expect(
    page.getByRole("heading", { name: "Pallet Management" })
  ).toBeVisible();

  // Open the Load Pallet form
  await page.getByRole("button", { name: "Load Pallet" }).first().click();

  // Generate unique test data
  const uniqueId = Date.now();
  const palletNumber = `PW-${uniqueId}`;

  await page.getByLabel("Pallet Number").fill(palletNumber);
  await page.getByLabel("Barcode").fill(`BAR-${uniqueId}`);
  await page.getByLabel("Product Name").fill("Playwright Test Product");
  await page.getByLabel("Quantity").fill("10");

  // Select the first available storage location
  const locationSelect = page.getByLabel("Destination Storage Location");

  await expect(locationSelect).toBeEnabled();

  const locationOptions = await locationSelect.locator("option").count();

  expect(locationOptions).toBeGreaterThan(1);

  await locationSelect.selectOption({ index: 1 });

  // Submit the load form
  await page
    .locator("form")
    .getByRole("button", { name: "Load Pallet" })
    .click();

  // Verify that the pallet was loaded
  await expect(
    page.getByText(palletNumber, { exact: true }).first()
    ).toBeVisible({
    timeout: 15000,
    });

  // Accept the unload confirmation dialog
  page.once("dialog", async (dialog) => {
    await dialog.accept();
  });

  // Unload the newly created pallet
  const palletRow = page
    .getByRole("row")
    .filter({ hasText: palletNumber });

  await palletRow.getByRole("button", { name: "Unload" }).click();

  // Verify that the pallet was removed
  await expect(
    page.getByText(palletNumber, { exact: true })
    ).toHaveCount(0, { timeout: 15000 });
});

test("technician can load and unload a pallet", async ({ page }) => {
  test.skip(
    !technicianUsername || !technicianPassword,
    "Set technician credentials before running this test."
  );

  await page.goto("/");

  await page.getByLabel("Username").fill(technicianUsername!);
  await page.getByLabel("Password").fill(technicianPassword!);
  await page.getByRole("button", { name: "Sign In" }).click();

  await expect(page).toHaveURL(/\/dashboard$/);

  await page.goto("/pallets");

  await expect(
    page.getByRole("heading", { name: "Pallet Management" })
  ).toBeVisible();

  await page.getByRole("button", { name: "Load Pallet" }).first().click();

  const uniqueId = Date.now();
  const palletNumber = `TECH-PW-${uniqueId}`;

  await page.getByLabel("Pallet Number").fill(palletNumber);
  await page.getByLabel("Barcode").fill(`TECH-BAR-${uniqueId}`);
  await page.getByLabel("Product Name").fill("Technician Test Product");
  await page.getByLabel("Quantity").fill("5");

  const locationSelect = page.getByLabel("Destination Storage Location");

  await expect(locationSelect).toBeEnabled();
  await locationSelect.selectOption({ index: 1 });

  await page
    .locator("form")
    .getByRole("button", { name: "Load Pallet" })
    .click();

  await expect(
    page.getByText(palletNumber, { exact: true }).first()
  ).toBeVisible({ timeout: 15000 });

  page.once("dialog", async (dialog) => {
    await dialog.accept();
  });

  const palletRow = page
    .getByRole("row")
    .filter({ hasText: palletNumber });

  await palletRow.getByRole("button", { name: "Unload" }).click();

  await expect(
    page.getByText(palletNumber, { exact: true })
  ).toHaveCount(0, { timeout: 15000 });
});

test("auditor can view pallets but cannot manage them", async ({ page }) => {
  test.skip(
    !auditorUsername || !auditorPassword,
    "Set auditor credentials before running this test."
  );

  await page.goto("/");

  await page.getByLabel("Username").fill(auditorUsername!);
  await page.getByLabel("Password").fill(auditorPassword!);
  await page.getByRole("button", { name: "Sign In" }).click();

  await expect(page).toHaveURL(/\/dashboard$/);

  await page.goto("/pallets");

  await expect(
    page.getByRole("heading", { name: "Pallet Management" })
  ).toBeVisible();

  await expect(
    page.getByRole("button", { name: "Load Pallet" })
  ).toHaveCount(0);

  await expect(
    page.getByRole("columnheader", { name: "Action" })
  ).toHaveCount(0);

  await expect(
    page.getByRole("button", { name: "Unload" })
  ).toHaveCount(0);

  await expect(
    page.getByRole("button", { name: "Unload Pallet" })
  ).toHaveCount(0);
});

