// SPDX-FileCopyrightText: 2026 Sebastian Grundhöfer
// SPDX-License-Identifier: AGPL-3.0-or-later

import { expect, test, type Page } from "@playwright/test";
import { currentPhase, moveOn, newContext, openComposer } from "./helpers";

async function join(page: Page, name: string) {
  await page.getByRole("textbox").fill(name);
  await page.getByRole("button", { name: /^(join|beitreten)$/i }).click();
}

// One note goes at once, without a question, and „Rückgängig“ brings it back
// for everyone with what hung on it (owner, 2026-12): here another person's
// reaction and the note's place in its stack.
test("a deleted note comes back with its reaction and its stack", async ({
  browser,
}) => {
  const annaContext = await newContext(browser, { reducedMotion: "reduce" });
  const anna = await annaContext.newPage();
  await anna.goto("/new");
  await anna.getByRole("textbox").fill("Undo retro");
  await anna
    .getByRole("button", { name: /create board|board erstellen/i })
    .click();
  await expect(anna).toHaveURL(/\/board\/[0-9a-f]{32}$/);
  await join(anna, "Anna");
  const benContext = await newContext(browser, { reducedMotion: "reduce" });
  const ben = await benContext.newPage();
  await ben.goto(anna.url());
  await join(ben, "Ben");

  await moveOn(anna); // write
  const composer = await openComposer(anna);
  for (const text of ["Flaky CI", "Slow deploys"]) {
    await composer.fill(text);
    await composer.press("Enter");
  }
  await expect(anna.getByTestId("note-card")).toHaveCount(2);
  await moveOn(anna); // present
  await moveOn(anna); // group
  await expect(currentPhase(ben)).toContainText(/group|gruppieren/i);

  const card = (page: Page) =>
    page.getByTestId("note-card").filter({ hasText: "Flaky CI" });
  await card(anna).getByTestId("note-arrange-toggle").click();
  await anna.getByTestId("note-stack-option").first().click();
  await expect(ben.getByTestId("note-stack")).toHaveCount(1);
  const reaction = card(ben)
    .getByTestId(/^react-/)
    .first();
  await reaction.click();
  await expect(reaction).toHaveAttribute("aria-pressed", "true");

  await card(anna)
    .getByRole("button", { name: /^(more|mehr)/i })
    .click();
  await card(anna).getByTestId("note-delete").click();
  await expect(card(anna)).toHaveCount(0);
  await expect(card(ben)).toHaveCount(0);
  const undo = anna.getByRole("button", { name: /^(undo|rückgängig)$/i });
  await expect(undo).toBeVisible();
  // Only the person who deleted it is offered the way back.
  await expect(
    ben.getByRole("button", { name: /^(undo|rückgängig)$/i }),
  ).toBeHidden();

  await undo.click();
  await expect(card(anna)).toHaveCount(1);
  await expect(card(ben)).toHaveCount(1);
  await expect(ben.getByTestId("note-stack")).toHaveCount(1);
  await expect(reaction).toHaveAttribute("aria-pressed", "true");
  await expect(undo).toBeHidden();

  await annaContext.close();
  await benContext.close();
});
