// SPDX-FileCopyrightText: 2026 Sebastian Grundhöfer
// SPDX-License-Identifier: AGPL-3.0-or-later

import { useTranslation } from "react-i18next";
import { templateColumnNames } from "@retrobeam/shared";

// A still of a board in the write phase, built from the board's own parts
// (the phases, the columns, a card and the line that counts the others' cards)
// rather than from a screenshot: it never goes stale against the app and costs
// no bytes. It stands in sebaro's screenshot frame (sb-shot). Static on
// purpose: no store, no socket, no interaction.
//
// The count is what makes "private means private" visible: Mira sees
// her own card and only a COUNT of everyone else's, because the server has
// not sent them yet.
const PHASES = [
  "lobby",
  "write",
  "present",
  "vote",
  "discuss",
  "close",
] as const;
const HIDDEN_COUNTS = [3, 2, 4] as const;

function HiddenNotes({ count }: { count: number }) {
  const { t } = useTranslation();
  return (
    <p className="m-0 text-caption text-text-muted">
      {t("landing.preview.hiddenNotes", { count })}
    </p>
  );
}

function Card({ text, author }: { text: string; author: string }) {
  return (
    <div className="sb-card sb-card--item">
      <p className="sb-card__title">{text}</p>
      <p className="sb-card__meta">{author}</p>
    </div>
  );
}

const LABEL =
  "[font:var(--sb-type-label)] [letter-spacing:var(--sb-type-label-tracking)]";

export function BoardPreview() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language.startsWith("de") ? "de" : "en";
  const columns = templateColumnNames("went-well", locale);
  return (
    <figure
      data-testid="board-preview"
      aria-label={t("landing.preview.label")}
      className="sb-shot"
    >
      <div
        aria-hidden="true"
        className="sb-shot__frame"
        // sebaro frames a phone screenshot (390 / 844); this still is a wide
        // board drawn as markup, as tall as its content. Inline, because
        // sebaro.css is unlayered and outranks a Tailwind utility.
        style={{ aspectRatio: "auto" }}
      >
        <div className="flex flex-col gap-3 bg-bg p-4">
          <span className={`${LABEL} font-semibold text-text`}>
            {t("landing.preview.boardName")}
          </span>
          {/* Wraps on narrow frames; the app's own steps would show numbers. */}
          <ol className="flex flex-wrap items-center gap-1 rounded-control bg-control-fill p-1">
            {PHASES.map((step) => (
              <li
                key={step}
                className={`${LABEL} flex-auto rounded-control px-2 py-1 text-center ${
                  step === "write"
                    ? "bg-place-fill text-on-place-fill"
                    : "text-text-muted"
                }`}
              >
                {t(`phase.${step}`)}
              </li>
            ))}
          </ol>
        </div>
        <div className="grid gap-3 bg-bg p-4 pt-0 sm:grid-cols-3">
          <div className="flex flex-col gap-2 rounded-container bg-surface-sunken p-3">
            <h3 className={`${LABEL} truncate font-semibold text-text`}>
              {columns[0]}
            </h3>
            <Card
              text={t("landing.preview.note1")}
              author={t("landing.preview.author1")}
            />
            <HiddenNotes count={HIDDEN_COUNTS[0]} />
          </div>
          <div className="flex flex-col gap-2 rounded-container bg-surface-sunken p-3">
            <h3 className={`${LABEL} truncate font-semibold text-text`}>
              {columns[1]}
            </h3>
            <Card
              text={t("landing.preview.note2")}
              author={t("landing.preview.author2")}
            />
            <HiddenNotes count={HIDDEN_COUNTS[1]} />
          </div>
          <div className="flex flex-col gap-2 rounded-container bg-surface-sunken p-3">
            <h3 className={`${LABEL} truncate font-semibold text-text`}>
              {columns[2]}
            </h3>
            <Card
              text={t("landing.preview.note3")}
              author={t("landing.preview.author3")}
            />
            <HiddenNotes count={HIDDEN_COUNTS[2]} />
          </div>
        </div>
      </div>
      <figcaption>{t("landing.preview.label")}</figcaption>
    </figure>
  );
}
