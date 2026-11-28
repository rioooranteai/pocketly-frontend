import { expect, test } from "@playwright/test";

import { acknowledgeReport, logIn } from "./helpers";

// The agent's loop: it changes the plan and reports; the user can't undo
// it, only talk it through, and the agent re-plans and reports again.
test("discussing a report leads to a new one", async ({ page }) => {
  await logIn(page, { keepReport: true });

  const report = page.getByRole("dialog");
  await expect(
    report.getByRole("heading", { name: "Rencanamu sudah kusesuaikan" })
  ).toBeVisible();
  await report
    .getByRole("button", { name: "Diskusikan dengan Pocketly" })
    .click();

  // Asisten opens with the question already started.
  await expect(page).toHaveURL(/\/chatbot\?intent=report$/, {
    timeout: 20_000,
  });
  await expect(report).toBeHidden();
  const composer = page.getByPlaceholder("Tanya apa saja soal uangmu…");
  await expect(composer).toHaveValue("Soal perubahan rencana tadi, ");
  await composer.fill("Soal perubahan rencana tadi, kenapa begitu?");
  await page.getByRole("button", { name: "Kirim" }).click();

  // It explains, then asks about the user's reality; telling it re-plans.
  await page
    .getByRole("button", { name: "Sepatunya untuk turnamen minggu depan" })
    .click();
  await expect(page.getByText(/Rencananya sudah kususun ulang/)).toBeVisible();

  const next = page.getByRole("dialog");
  await expect(
    next.getByText(/Setelah kamu bercerita di Asisten/)
  ).toBeVisible();
  await acknowledgeReport(page);
});
