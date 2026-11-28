import { expect, type Page } from "@playwright/test";

/**
 * Signs in to the mock API (any credentials except the password
 * "salah") and waits for Beranda. Pocketly opens with its report on what
 * it changed in the plan; unless `keepReport`, it is acknowledged here.
 */
export async function logIn(page: Page, { keepReport = false } = {}) {
  await page.goto("/login");
  await page.getByPlaceholder("Alamat email kamu").fill("dewi@example.com");
  await page.getByPlaceholder("Kata sandi kamu").fill("rahasia123");
  await page.getByRole("button", { name: "Masuk" }).click();
  // The URL changes once Beranda is ready, and on a cold `next dev` the
  // first visit compiles the route first, which can take longer than the
  // default 5 s. The sign-in itself is done by then.
  await expect(page).toHaveURL(/\/dashboard$/, { timeout: 20_000 });
  if (keepReport) return;
  await acknowledgeReport(page);
}

/** "Oke, paham" on the open agent report; waits until the server has it. */
export async function acknowledgeReport(page: Page) {
  // Wait for the server to hear it, or the next page load shows it again.
  const markedRead = page.waitForResponse((r) =>
    r.url().endsWith("/agent/reports/read")
  );
  await page.getByRole("button", { name: "Oke, paham" }).click();
  await markedRead;
  await expect(page.getByRole("dialog")).toBeHidden();
}
