// SPDX-FileCopyrightText: 2026 Sebastian Grundhöfer
// SPDX-License-Identifier: AGPL-3.0-or-later

import type {
  Browser,
  BrowserContext,
  BrowserContextOptions,
  Locator,
  Page,
} from "@playwright/test";

// Board creation is rate limited per client IP — ten a minute, burst ten — and
// the key falls back to a single constant when `cf-connecting-ip` is absent,
// which it always is outside Cloudflare. Every browser context in the suite
// therefore drew from ONE bucket, while a full run needs about seventeen
// creates: it passed when they spread out and failed around m4-appreciation
// when they bunched up ("Creating the board failed. Please try again."), with
// CI surviving only because it is slower than a laptop.
//
// So each context gets its own address, exactly as the worker tests do with
// freshIp(). TEST-NET-3 (RFC 5737), which exists for this.
let contexts = 0;
// A per-process offset as well: files share this module under `workers: 1`, but
// nothing in Playwright promises that, and two files both starting at zero
// would quietly share a bucket again.
const runOffset = Math.floor(Math.random() * 200);

export async function newContext(
  browser: Browser,
  options: BrowserContextOptions = {},
): Promise<BrowserContext> {
  contexts += 1;
  const host = ((runOffset + contexts) % 254) + 1;
  return browser.newContext({
    ...options,
    extraHTTPHeaders: {
      "cf-connecting-ip": `203.0.113.${host}`,
      ...(options.extraHTTPHeaders ?? {}),
    },
  });
}

/** The facilitator's „Weiter: …“. While others are still at it the board asks
 *  first; the rooms in these tests move on all the same. */
export async function moveOn(page: Page): Promise<void> {
  await page.getByTestId("phase-next").click();
  const anyway = page.getByTestId("continue-anyway");
  if (await anyway.isVisible()) await anyway.click();
}

/** The current phase among the board's steps; its word is in the page at every
 *  width, shown or for screen readers. */
export function currentPhase(page: Page): Locator {
  return page.getByTestId("phase-steps").locator('[aria-current="step"]');
}

/** Opens a column's field with its „Notiz schreiben“ key. */
export async function openComposer(page: Page, column = 0): Promise<Locator> {
  const key = page.locator("[data-compose]").nth(column);
  const id = (await key.getAttribute("data-testid"))!.replace("compose-", "");
  await key.click();
  return page.getByTestId(`composer-${id}`);
}
