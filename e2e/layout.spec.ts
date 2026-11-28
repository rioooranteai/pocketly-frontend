import { expect, test } from "@playwright/test";

import { logIn } from "./helpers";

// Only <main> scrolls. If anything hangs out of it (an absolutely placed
// element whose box is the page, not main), the page itself grows and a
// hard scroll past the end of main drags the whole app up.
for (const viewport of [
  { name: "desktop", width: 1280, height: 720 },
  { name: "phone", width: 390, height: 844 },
]) {
  test(`the page never scrolls past main (${viewport.name})`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await logIn(page);
    for (const path of ["/dashboard", "/plan", "/transactions", "/chatbot"]) {
      await page.goto(path);
      await page.locator("main h1, main h2").first().waitFor();
      await page.mouse.move(viewport.width / 2, viewport.height / 2);
      for (let i = 0; i < 10; i++) await page.mouse.wheel(0, 2000);
      const doc = await page.evaluate(() => ({
        height: document.scrollingElement!.scrollHeight,
        top: document.scrollingElement!.scrollTop,
      }));
      expect(doc, path).toEqual({ height: viewport.height, top: 0 });
    }
  });
}
