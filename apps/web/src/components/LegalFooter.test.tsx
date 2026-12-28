// SPDX-FileCopyrightText: 2026 Sebastian Grundhöfer
// SPDX-License-Identifier: AGPL-3.0-or-later

import { I18nextProvider } from "react-i18next";
import { MemoryRouter } from "react-router";
import { expect, test } from "vitest";
import { render } from "vitest-browser-react";
import i18n from "../i18n.js";
import { LEGAL_PATHS } from "../lib/legalPaths.js";
import { LegalFooter } from "./LegalFooter.js";

// The footer links into the app's own routes, so it needs a router around it.
const footer = (openLegalLinksInNewTab = false) => (
  <MemoryRouter>
    <LegalFooter openLegalLinksInNewTab={openLegalLinksInNewTab} />
  </MemoryRouter>
);

// AGPL §0 defines the Appropriate Legal Notices that §5(d) makes mandatory for
// an interactive UI: a copyright notice, the fact that recipients may convey
// the work under this licence, the absence of warranty, and how to view the
// licence. §13 adds the source offer. All of them are asserted here — this
// footer is the only place the deployed app discharges them.
test("carries the copyright, licence, warranty and source notices", async () => {
  const screen = await render(footer());
  const line = screen.getByText(/© 2026 Sebastian Grundhöfer/);
  await expect.element(line).toHaveTextContent(/AGPL-3\.0-or-later/);
  await expect.element(line).toHaveTextContent(/redistribution|Weitergabe/);
  await expect
    .element(line)
    .toHaveTextContent(/no warranty|ohne Gewährleistung/);
  const github = screen.getByRole("link", { name: "GitHub" });
  expect(github.element().getAttribute("href")).toContain(
    "github.com/grundhofer/retrobeam",
  );
  expect(github.element().getAttribute("title")).toMatch(
    /Source code|Quelltext/,
  );
});

// sebaro's order (spec/02 §5): the three pages of our own, GitHub, then the
// fonts' licence texts, which the build serves next to the fonts. Last the
// two sibling products.
test("links in sebaro's order, the sibling products last", async () => {
  const screen = await render(footer());
  const links = [
    ...screen.getByTestId("legal-footer").element().querySelectorAll("a"),
  ];
  const lang = i18n.language.startsWith("de") ? "de" : "en";
  expect(links.map((link) => link.getAttribute("href"))).toEqual([
    LEGAL_PATHS.imprint[lang],
    LEGAL_PATHS.privacy[lang],
    LEGAL_PATHS.accessibility[lang],
    `https://rueckmeldung.sebaro-ventures.de/f/retrobeam?platform=web&locale=${lang}`,
    "https://github.com/grundhofer/retrobeam",
    "/fonts/sebaro-sans-OFL.txt",
    "/fonts/sebaro-mono-OFL.txt",
    "https://ideabeam.de/",
    "https://pulsebeam.de/",
  ]);
});

// Art. 13 GDPR and § 18 Abs. 1 MStV both require their page to be reachable
// from every screen, and sebaro WEB-03 adds the accessibility statement; the
// footer is on every screen, so the links live here.
test("links the privacy notice, the imprint and the accessibility statement", async () => {
  const screen = await render(footer());
  await expect
    .element(screen.getByRole("link", { name: /Datenschutz|Privacy/ }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("link", { name: /Impressum|Imprint/ }))
    .toBeInTheDocument();
  await expect
    .element(
      screen.getByRole("link", { name: /^(Barrierefreiheit|Accessibility)$/ }),
    )
    .toBeInTheDocument();
});

// Each legal page has a path per language; the footer links the version in
// the language it is rendered in.
test("links the legal pages in the reader's language", async () => {
  for (const [lng, privacy, imprint, accessibility] of [
    ["de", "/datenschutz", "/impressum", "/barrierefreiheit"],
    ["en", "/privacy", "/imprint", "/accessibility"],
  ] as const) {
    const screen = await render(
      <I18nextProvider i18n={i18n.cloneInstance({ lng })}>
        {footer()}
      </I18nextProvider>,
    );
    const links = screen.getByTestId("legal-footer").element();
    expect(links.querySelector(`a[href="${privacy}"]`)).not.toBeNull();
    expect(links.querySelector(`a[href="${imprint}"]`)).not.toBeNull();
    expect(links.querySelector(`a[href="${accessibility}"]`)).not.toBeNull();
    await screen.unmount();
  }
});

test("can preserve a live board when opening the legal pages", async () => {
  const screen = await render(footer(true));
  const privacy = screen.getByRole("link", { name: /Datenschutz|Privacy/ });
  const imprint = screen.getByRole("link", { name: /Impressum|Imprint/ });
  const accessibility = screen.getByRole("link", {
    name: /^(Barrierefreiheit|Accessibility)$/,
  });
  expect(privacy.element().getAttribute("target")).toBe("_blank");
  expect(imprint.element().getAttribute("target")).toBe("_blank");
  expect(accessibility.element().getAttribute("target")).toBe("_blank");
});
