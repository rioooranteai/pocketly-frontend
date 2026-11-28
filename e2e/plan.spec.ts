import { expect, test } from "@playwright/test";

import { logIn } from "./helpers";

// In dummy-data mode `?status=` opens Rencana in any of its three states.
test("a plan in Stop shows how Pocketly balanced it", async ({ page }) => {
  await logIn(page);
  await page.goto("/plan?status=stop");
  await expect(page).toHaveTitle(/Rencana/);

  const card = page.locator("section", {
    has: page.getByRole("heading", {
      name: "Pocketly sudah menyeimbangkan rencanamu",
    }),
  });
  await expect(card).toBeVisible();
  await expect(card.getByText(/dana darurat tidak kusentuh/)).toBeVisible();
  await expect(card.getByRole("link", { name: "Diskusikan" })).toHaveAttribute(
    "href",
    "/chatbot?intent=report"
  );
});

test("a safe plan has nothing to balance", async ({ page }) => {
  await logIn(page);
  await page.goto("/plan?status=safe");
  await expect(
    page.getByRole("heading", { name: "Tagihan & utang" })
  ).toBeVisible();
  await expect(
    page.getByRole("heading", {
      name: "Pocketly sudah menyeimbangkan rencanamu",
    })
  ).toHaveCount(0);
});
