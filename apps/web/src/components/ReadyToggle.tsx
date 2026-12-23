// SPDX-FileCopyrightText: 2026 Sebastian Grundhöfer
// SPDX-License-Identifier: AGPL-3.0-or-later

import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import { useConnection } from "../lib/connection.js";
import { useDoneLight } from "../lib/useDoneLight.js";
import { Icon } from "./Icon.js";

export interface ReadyToggleProps {
  youReady: boolean;
  /** The action zone's slot, where „Ich bin fertig“ is the view's one main
   *  action (a member's, wide). null keeps it a secondary key in place: the
   *  facilitator has „Weiter: …“ at the bottom, a member's phone „Notiz
   *  schreiben“ while writing. */
  primarySlot?: HTMLElement | null;
  /** the secondary key's classes where it stands in place */
  className?: string;
}

// One key with a fixed label, its state in aria-pressed and the check (a label
// that swapped while pressed would be read as the opposite).
export function ReadyToggle({
  youReady,
  primarySlot = null,
  className = "sb-secondary-action",
}: ReadyToggleProps) {
  const { t } = useTranslation();
  const { send } = useConnection();
  const primary = primarySlot !== null;
  const justDone = useDoneLight(youReady, youReady);
  const key = (
    <button
      type="button"
      data-testid="ready-toggle"
      aria-pressed={youReady}
      onClick={() => send({ type: "ready.set", ready: !youReady })}
      // Said once, nothing presses any more: the light goes calm.
      data-sb-light={
        !primary || !youReady ? undefined : justDone ? "done" : "calm"
      }
      className={primary ? "sb-primary-action" : className}
    >
      {youReady ? <Icon name="check" size={20} /> : null}
      {t("ready.imDone")}
    </button>
  );
  return primary ? createPortal(key, primarySlot) : key;
}
