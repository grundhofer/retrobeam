// SPDX-FileCopyrightText: 2026 Sebastian Grundhöfer
// SPDX-License-Identifier: AGPL-3.0-or-later

import { useTranslation } from "react-i18next";
import type { Participant } from "@retrobeam/shared";
import type { RoundProgress } from "../lib/roundProgress.js";
import { Dialog } from "./Dialog.js";

// More names than this are counted, so the question stays one sentence.
const NAMED = 3;

// „Trotzdem weiter?“, asked when the facilitator moves on while others are
// still at it. No main action in a dialog; the safe answer has the focus.
export function ContinueDialog({
  kind,
  open,
  onContinue,
  onClose,
}: {
  kind: RoundProgress["kind"];
  /** the people still open; nobody closes the question */
  open: Participant[];
  onContinue: () => void;
  onClose: () => void;
}) {
  const { t, i18n } = useTranslation();
  const rest = open.length - NAMED;
  // One name past the limit reads better as the name than as „1 weitere“.
  const named =
    rest > 1
      ? [
          ...open.slice(0, NAMED).map((p) => p.name),
          t("continue.more", { count: rest }),
        ]
      : open.map((p) => p.name);
  const names = new Intl.ListFormat(i18n.language).format(named);
  return (
    <Dialog
      open={open.length > 0}
      onClose={onClose}
      title={t("continue.title")}
      testId="continue-dialog"
      actions={
        <>
          <button
            type="button"
            autoFocus
            onClick={onClose}
            data-sb-dialog-cancel
            data-testid="continue-wait"
            className="sb-secondary-action"
          >
            {t("continue.wait")}
          </button>
          <button
            type="button"
            onClick={onContinue}
            data-testid="continue-anyway"
            className="sb-secondary-action"
          >
            {t("continue.anyway")}
          </button>
        </>
      }
    >
      <p className="sb-dialog__text" data-sb-private="">
        {t(`continue.${kind}`, { count: open.length, names })}
      </p>
    </Dialog>
  );
}
