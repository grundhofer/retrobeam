// SPDX-FileCopyrightText: 2026 Sebastian Grundhöfer
// SPDX-License-Identifier: AGPL-3.0-or-later

import { create } from "zustand";
import {
  applyServerEvent,
  initialBoardState,
  type ClientBoardState,
  type ServerEvent,
} from "@retrobeam/shared";
import type { ConnectionStatus } from "../lib/socket.js";

/** A message shown once and then forgotten — a refused command, a degraded
 *  service. Not board state: it never survives a resync and never syncs to
 *  anyone else. */
export interface Notice {
  id: number;
  /** i18n key, already namespaced (e.g. "reject.PHASE_LOCKED"). */
  key: string;
  tone: "error" | "warning";
}

/** The message „… gelöscht“ with „Rückgängig“ (UndoToast), or none. Like a
 *  notice it belongs to this screen alone. */
export interface Deleted {
  text: string;
  undo: () => void;
  /** what „Rückgängig“ brings back, the newest deletion last */
  ids: readonly string[];
}

interface BoardStore {
  state: ClientBoardState;
  status: ConnectionStatus;
  notices: Notice[];
  deleted: Deleted | null;
  /** serverNow - clientNow, captured when sync/timer events arrive; the timer
   *  renders off the server clock. */
  clockOffsetMs: number;
  dispatch: (event: ServerEvent) => void;
  setStatus: (status: ConnectionStatus) => void;
  setClockOffset: (offsetMs: number) => void;
  notify: (key: string, tone?: Notice["tone"]) => void;
  dismiss: (id: number) => void;
  /** The room moved on (an ack, a phase change): what went wrong is past. */
  clearNotices: () => void;
  showDeleted: (deleted: Deleted) => void;
  hideDeleted: () => void;
  reset: () => void;
}

let noticeId = 0;

// Server events flow through the shared reducer — the store itself holds no
// board logic (architecture doc §3: the React app is a thin renderer).
export const useBoardStore = create<BoardStore>()((set) => ({
  state: initialBoardState,
  status: "connecting",
  notices: [],
  deleted: null,
  clockOffsetMs: 0,
  dispatch: (event) =>
    set((store) => ({ state: applyServerEvent(store.state, event) })),
  setStatus: (status) => set({ status }),
  setClockOffset: (clockOffsetMs) => set({ clockOffsetMs }),
  notify: (key, tone = "error") =>
    set((store) =>
      // One notice per kind at a time: a refused burst (a vote budget hit three
      // times in a row) should read as one explanation, not a stack.
      store.notices.some((n) => n.key === key)
        ? store
        : { notices: [...store.notices, { id: ++noticeId, key, tone }] },
    ),
  dismiss: (id) =>
    set((store) => ({ notices: store.notices.filter((n) => n.id !== id) })),
  clearNotices: () =>
    set((store) => (store.notices.length === 0 ? store : { notices: [] })),
  showDeleted: (deleted) => set({ deleted }),
  hideDeleted: () => set({ deleted: null }),
  reset: () =>
    set({
      state: initialBoardState,
      status: "connecting",
      notices: [],
      deleted: null,
      clockOffsetMs: 0,
    }),
}));
