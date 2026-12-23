// SPDX-FileCopyrightText: 2026 Sebastian Grundhöfer
// SPDX-License-Identifier: AGPL-3.0-or-later

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router";
import "./index.css";
import sprite from "./sebaro/icons/sprite.svg?raw";
import "./i18n.js";
import { AppFeedback } from "./components/AppFeedback.js";
import { ErrorBoundary } from "./components/ErrorBoundary.js";
import { NoIndex } from "./components/NoIndex.js";
import { SkipLink } from "./components/SkipLink.js";
import { LEGAL_PATHS } from "./lib/legalPaths.js";
import { AccessibilityPage } from "./pages/AccessibilityPage.js";
import { BoardPage } from "./pages/BoardPage.js";
import { HomePage } from "./pages/HomePage.js";
import { ImprintPage } from "./pages/ImprintPage.js";
import { LandingPage } from "./pages/LandingPage.js";
import { NotFoundPage } from "./pages/NotFoundPage.js";
import { PrivacyPage } from "./pages/PrivacyPage.js";

// Keys of settings that are gone: the mute of the old timer chime (removed
// 2026-11-05; the sound of 2026-11-20 is opt-in under its own key,
// lib/timerSound.ts) and the tone „Warm“ (sebaro v5). A browser that still
// holds one has it removed once, so the privacy notice, which no longer lists
// it, stays true.
try {
  localStorage.removeItem("retrobeam.sound");
  localStorage.removeItem("sb-tone");
} catch {
  // storage unavailable: nothing was stored either
}

// errorElement on every route: a render exception during a live retro must
// offer a way back (the board itself is safe on the server), not a blank page.
//
// The legal pages answer to a German and an English path each, and the path
// decides the language (F18): /datenschutz, /impressum and /barrierefreiheit
// are German, /privacy, /imprint and /accessibility English, whatever the UI
// language — which a legal page neither changes nor stores (see
// LegalPage.tsx). The paths come from lib/legalPaths.ts, which the links
// between the versions read too.
//
// The board route carries <NoIndex /> beside the page (a board URL is a
// capability — see NoIndex.tsx), and "*" catches every other path, so a
// mistyped link gets a not-found page rather than the error boundary.
//
// The skip link sits above the router rather than in a page: it has to be the
// first tab stop of every screen, error pages and every board state included,
// and each of them gives its <main> the id it jumps to (SkipLink.tsx).
const router = createBrowserRouter([
  { path: "/", element: <LandingPage />, errorElement: <ErrorBoundary /> },
  { path: "/new", element: <HomePage />, errorElement: <ErrorBoundary /> },
  {
    path: LEGAL_PATHS.privacy.de,
    element: <PrivacyPage lang="de" />,
    errorElement: <ErrorBoundary />,
  },
  {
    path: LEGAL_PATHS.privacy.en,
    element: <PrivacyPage lang="en" />,
    errorElement: <ErrorBoundary />,
  },
  {
    path: LEGAL_PATHS.imprint.de,
    element: <ImprintPage lang="de" />,
    errorElement: <ErrorBoundary />,
  },
  {
    path: LEGAL_PATHS.imprint.en,
    element: <ImprintPage lang="en" />,
    errorElement: <ErrorBoundary />,
  },
  {
    path: LEGAL_PATHS.accessibility.de,
    element: <AccessibilityPage lang="de" />,
    errorElement: <ErrorBoundary />,
  },
  {
    path: LEGAL_PATHS.accessibility.en,
    element: <AccessibilityPage lang="en" />,
    errorElement: <ErrorBoundary />,
  },
  {
    path: "/board/:boardId",
    element: (
      <>
        <NoIndex />
        <BoardPage />
      </>
    ),
    errorElement: <ErrorBoundary />,
    // The settings view is a child of the board, so BoardPage — and with it
    // the board's socket — stays mounted while it is shown (BoardPage reads
    // the match itself; the children render nothing).
    children: [{ index: true }, { path: "settings" }],
  },
  { path: "*", element: <NotFoundPage />, errorElement: <ErrorBoundary /> },
]);

// The icon symbols, once and as exported, ahead of #root and after the start
// tile, which has to stay the first child of <body> (sebaro spec/09 §1,
// spec/03 §14): every <Icon> is a <use> of one of them, and the sprite hides
// itself.
const root = document.getElementById("root") as HTMLElement;
root.insertAdjacentHTML("beforebegin", sprite);

createRoot(root).render(
  <StrictMode>
    <SkipLink />
    <RouterProvider router={router} />
    <AppFeedback />
  </StrictMode>,
);
