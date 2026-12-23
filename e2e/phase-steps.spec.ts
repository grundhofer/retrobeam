// SPDX-FileCopyrightText: 2026 Sebastian Grundhöfer
// SPDX-License-Identifier: AGPL-3.0-or-later

import { expect, test } from "@playwright/test";
import { moveOn, newContext } from "./helpers";

// Eight phases start as numbers with „Phase 2 von 7 · Schreiben“ under them;
// sebaro's sb-fit.js shows the words once each stands whole on one line, and
// looks again on every resize and theme change.
test("the step names hold through a resize and a theme change", async ({
  browser,
}) => {
  const context = await newContext(browser, {
    viewport: { width: 390, height: 900 },
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await page.goto("/new");
  await page.getByRole("textbox").fill("Sprint 57 retro");
  await page
    .getByRole("button", { name: /create board|board erstellen/i })
    .click();
  await expect(page).toHaveURL(/\/board\/[0-9a-f]{32}$/);
  await page.getByRole("textbox").fill("Anna");
  await page.getByRole("button", { name: /^(join|beitreten)$/i }).click();
  await moveOn(page);

  const steps = page.locator(".sb-progress__steps");
  const line = page.getByTestId("phase-steps").locator(".sb-progress__now");
  const word = steps.locator(".sb-progress__word").nth(1);
  // An ancestor's clip hides the word from people, not from toBeVisible.
  const shown = async () => (await word.boundingBox())!.width > 8;
  await expect(line).toBeVisible();
  await expect(line).toContainText(/Phase 2 (of|von) \d/);
  await expect.poll(shown).toBe(false);

  await page.setViewportSize({ width: 1440, height: 900 });
  await expect.poll(shown).toBe(true);
  await expect(line).toBeHidden();

  // a resize at the same side and a theme change run sb-fit.js again
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.getByTestId("board-menu").click();
  await page.getByTestId("menu-theme").click();
  await page.getByTestId("menu-theme-dark").click();
  await page.waitForTimeout(300);
  await expect.poll(shown).toBe(true);
  await expect(line).toBeHidden();

  await page.setViewportSize({ width: 390, height: 900 });
  await expect(line).toBeVisible();
  await context.close();
});
