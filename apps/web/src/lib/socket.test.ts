// SPDX-FileCopyrightText: 2026 Sebastian Grundhöfer
// SPDX-License-Identifier: AGPL-3.0-or-later

import { afterEach, describe, expect, it, vi } from "vitest";

const { FakeSocket, fakeSockets } = vi.hoisted(() => {
  const sockets: InstanceType<typeof Socket>[] = [];

  class Socket extends EventTarget {
    readonly CONNECTING = 0;
    readonly OPEN = 1;
    readonly CLOSING = 2;
    readonly CLOSED = 3;
    readyState = 0;
    sent: string[] = [];

    constructor() {
      super();
      sockets.push(this);
    }

    send(data: string): void {
      this.sent.push(data);
    }

    close(): void {
      this.readyState = this.CLOSED;
    }

    reconnect(): void {
      this.readyState = this.CONNECTING;
    }

    emitOpen(): void {
      this.readyState = this.OPEN;
      this.dispatchEvent(new Event("open"));
    }

    emitClose(): void {
      this.readyState = this.CLOSED;
      this.dispatchEvent(new Event("close"));
    }

    emitMessage(data: string): void {
      this.dispatchEvent(new MessageEvent("message", { data }));
    }
  }

  return { FakeSocket: Socket, fakeSockets: sockets };
});

vi.mock("partysocket", () => ({
  WebSocket: FakeSocket,
}));

import { BoardSocket } from "./socket.js";

afterEach(() => {
  fakeSockets.length = 0;
});

describe("BoardSocket", () => {
  it("tracks offline-queued resendable commands in flight across a second drop", () => {
    const socket = new BoardSocket({
      boardId: "a".repeat(32),
      join: () => ({ type: "join", name: "Anna" }),
      onEvent: () => undefined,
      onStatus: () => undefined,
    });
    const ws = fakeSockets[0];
    if (!ws) throw new Error("expected fake socket");

    const opId = "b".repeat(32);
    const noteId = "c".repeat(32);
    const columnId = "d".repeat(32);
    // Queued while offline (before first open).
    socket.send({
      type: "note.create",
      opId,
      noteId,
      columnId,
      text: "written offline",
    });

    // First open flushes join + queued mutation.
    ws.emitOpen();
    expect(ws.sent.map((frame) => JSON.parse(frame).type)).toEqual([
      "join",
      "note.create",
    ]);

    // Socket drops before server acks the flushed mutation.
    ws.sent.length = 0;
    ws.emitClose();
    ws.emitOpen();

    // Must be replayed on reconnect because it was tracked in inFlight.
    expect(ws.sent.map((frame) => JSON.parse(frame).type)).toEqual([
      "join",
      "note.create",
    ]);

    // Once acked, a subsequent reconnect does not replay it again.
    ws.emitMessage(JSON.stringify({ type: "ack", opId, seq: 1 }));
    ws.sent.length = 0;
    ws.emitClose();
    ws.emitOpen();
    expect(ws.sent.map((frame) => JSON.parse(frame).type)).toEqual(["join"]);

    socket.close();
  });
});
