// SPDX-FileCopyrightText: 2026 Sebastian Grundhöfer
// SPDX-License-Identifier: AGPL-3.0-or-later

import { useEffect, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import { focusEntry } from "../lib/useDelete.js";
import { Toast } from "../sebaro/react/Toast.js";
import { useBoardStore } from "../store/boardStore.js";

// „Notiz gelöscht · Rückgängig“ above the main action (sebaro parts/toast).
export function UndoToast() {
  const { t } = useTranslation();
  const deleted = useBoardStore((store) => store.deleted);
  const hideDeleted = useBoardStore((store) => store.hideDeleted);
  // „Rückgängig“ puts the focus on what came back, once the server's snapshot
  // has drawn it again.
  const awaited = useRef<string | null>(null);
  const state = useBoardStore((store) => store.state);
  useEffect(() => {
    if (awaited.current !== null && focusEntry(awaited.current))
      awaited.current = null;
  }, [state]);
  const message = useMemo(
    () =>
      deleted === null
        ? null
        : {
            text: deleted.text,
            undo: () => {
              awaited.current = deleted.ids.at(-1) ?? null;
              deleted.undo();
            },
          },
    [deleted],
  );
  return (
    <Toast
      id="undo-toast"
      message={message}
      undoWord={t("undo.word")}
      onHide={hideDeleted}
    />
  );
}
