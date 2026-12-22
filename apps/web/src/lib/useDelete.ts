// SPDX-FileCopyrightText: 2026 Sebastian Grundhöfer
// SPDX-License-Identifier: AGPL-3.0-or-later

import { useTranslation } from "react-i18next";
import {
  generateHexId,
  type ClientCommand,
  type ServerEvent,
} from "@retrobeam/shared";
import { useBoardStore } from "../store/boardStore.js";
import { useConnection } from "./connection.js";

/** On the element of an entry that can be deleted at once: its id. */
export const ENTRY = "data-entry-id";

const entryOf = (id: string) =>
  document.querySelector<HTMLElement>(`[${ENTRY}="${id}"]`);

/** The last key of an entry is its menu or its trash. */
export function focusEntry(id: string): boolean {
  const key = [
    ...(entryOf(id)?.querySelectorAll<HTMLElement>("button") ?? []),
  ].at(-1);
  key?.focus();
  return key !== undefined;
}

// The entry goes, and the focus with it: to the next entry of its section,
// else the one before, else the section's heading.
function moveFocusOn(id: string): void {
  const entry = entryOf(id);
  if (!entry?.contains(document.activeElement)) return;
  const section = entry.closest<HTMLElement>("section, aside, main");
  const entries = [
    ...(section?.querySelectorAll<HTMLElement>(`[${ENTRY}]`) ?? []),
  ];
  const at = entries.indexOf(entry);
  const next = entries[at + 1] ?? entries[at - 1];
  if (next && focusEntry(next.getAttribute(ENTRY) as string)) return;
  const heading = section?.querySelector<HTMLElement>("h2, h3");
  heading?.setAttribute("tabindex", "-1");
  heading?.focus();
}

type Entry = "note" | "action" | "kudo";
const COMMANDS: Record<
  Entry,
  (id: string) => { command: ClientCommand; echo: ServerEvent }
> = {
  note: (noteId) => ({
    command: { type: "note.delete", opId: generateHexId(), noteId },
    echo: { type: "note.deleted", seq: 0, noteId },
  }),
  action: (actionId) => ({
    command: { type: "action.delete", opId: generateHexId(), actionId },
    echo: { type: "action.deleted", seq: 0, actionId },
  }),
  kudo: (kudoId) => ({
    command: { type: "kudo.delete", opId: generateHexId(), kudoId },
    echo: { type: "kudo.deleted", seq: 0, kudoId },
  }),
};

/** Deletes one entry at once and offers „Rückgängig“: the server brings it
 *  back whole, with votes, reactions and its stack. A second deletion while
 *  the message stands joins it. */
export function useDelete(): (entry: Entry, id: string) => void {
  const { t } = useTranslation();
  const { mutate } = useConnection();
  return (entry, id) => {
    const store = useBoardStore.getState();
    const ids = [...(store.deleted?.ids ?? []), id];
    moveFocusOn(id);
    const { command, echo } = COMMANDS[entry](id);
    mutate(command, echo);
    store.showDeleted({
      text:
        ids.length === 1
          ? t(`undo.${entry}`)
          : t("undo.many", { count: ids.length }),
      ids,
      undo: () => {
        for (const last of ids.toReversed())
          mutate(
            { type: "delete.undo", opId: generateHexId(), id: last },
            [],
            () => useBoardStore.getState().notify("undo.failed"),
          );
      },
    });
  };
}
