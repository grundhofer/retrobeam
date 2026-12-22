// SPDX-FileCopyrightText: 2026 Sebastian Grundhöfer
// SPDX-License-Identifier: AGPL-3.0-or-later

import {
  pickerFinished,
  type Participant,
  type Phase,
  type PickerState,
} from "@retrobeam/shared";

export interface RoundProgress {
  /** what „done“ means here: „Ich bin fertig“, or having presented */
  kind: "ready" | "presented";
  done: number;
  total: number;
  open: Participant[];
}

/** How far the room is, in the phases that wait for everyone: the view's one
 *  Spur, the light behind „Weiter: …“ and its question all read this. null
 *  where nobody is waited for. */
export function roundProgress({
  phase,
  roster,
  readyIds,
  picker,
  anonymous,
}: {
  phase: Phase;
  roster: Participant[];
  readyIds: string[];
  /** the rotation as shown: a turning draw names nobody yet */
  picker: PickerState | null;
  anonymous: boolean;
}): RoundProgress | null {
  if (phase === "checkin" || phase === "write" || phase === "vote") {
    const online = roster.filter((p) => p.online);
    const open = online.filter((p) => !readyIds.includes(p.id));
    return {
      kind: "ready",
      done: online.length - open.length,
      total: online.length,
      open,
    };
  }
  if (phase === "present" && !anonymous && picker !== null) {
    const done = picker.presented.length;
    const waiting = [
      ...(picker.current === null ? [] : [picker.current]),
      ...picker.remaining,
    ];
    return {
      kind: "presented",
      done,
      total: done + waiting.length,
      open: pickerFinished(picker)
        ? []
        : roster.filter((p) => waiting.includes(p.id)),
    };
  }
  return null;
}
