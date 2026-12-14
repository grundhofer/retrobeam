// SPDX-FileCopyrightText: 2026 Sebastian Grundhöfer
// SPDX-License-Identifier: AGPL-3.0-or-later

import { env, runInDurableObject, SELF } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import type { ServerEvent } from "@retrobeam/shared";
import { boardStub } from "../src/board-stub.js";
import { connect, createBoard, ipHeaders, type TestSocket } from "./helpers.js";

let opCounter = 30000;
function opId(): string {
  return (opCounter++).toString(16).padStart(32, "0");
}
function newId(): string {
  return crypto.randomUUID().replaceAll("-", "");
}

type SyncEvent = Extract<ServerEvent, { type: "sync" }>;

async function joined(
  boardId: string,
  name: string,
  adminToken?: string,
): Promise<{ socket: TestSocket; you: SyncEvent["you"]; sync: SyncEvent }> {
  const socket = await connect(boardId);
  socket.send({
    type: "join",
    name,
    ...(adminToken === undefined ? {} : { adminToken }),
  });
  const sync = await socket.waitFor((e) => e.type === "sync");
  if (sync.type !== "sync") throw new Error("unreachable");
  return { socket, you: sync.you, sync };
}

async function toPhase(socket: TestSocket, phase: string) {
  socket.send({ type: "admin.phase.set", phase });
  await socket.waitForNext(
    (e) => e.type === "phase.changed" && e.phase === phase,
  );
}

const DUP_URL = (id: string) =>
  `https://example.com/api/boards/${id}/duplicate`;
// A function, not a constant: each duplicate POST gets its own client IP so
// the per-IP create limiter never throttles the suite itself.
const jsonHeaders = () => ({
  "content-type": "application/json",
  ...ipHeaders(),
});

describe("board duplication", () => {
  it("copies structure (columns, config, agreements) but never content", async () => {
    const { boardId, adminToken } = await createBoard("Team Sprint");
    const admin = await joined(boardId, "Anna", adminToken);
    const ben = await joined(boardId, "Ben");
    const col0 = admin.sync.columns[0]?.id ?? "";

    // Reshape the source: rename a column, change vote config + picker skin,
    // set working agreements.
    admin.socket.send({
      type: "admin.column.rename",
      opId: opId(),
      columnId: col0,
      name: "Renamed Col",
    });
    await admin.socket.waitFor((e) => e.type === "column.renamed");
    admin.socket.send({
      type: "admin.vote.config",
      votesPerPerson: 7,
      maxPerTarget: 2,
      topN: 4,
    });
    await admin.socket.waitFor(
      (e) => e.type === "config.changed" && e.config.votesPerPerson === 7,
    );
    admin.socket.send({ type: "admin.picker.style", style: "slots" });
    await admin.socket.waitFor(
      (e) => e.type === "config.changed" && e.config.pickerStyle === "slots",
    );
    admin.socket.send({ type: "admin.agreements.set", text: "Vegas rule." });
    await admin.socket.waitFor((e) => e.type === "agreements.changed");

    // Add a note — content that must NOT cross into the copy.
    await toPhase(admin.socket, "write");
    ben.socket.send({
      type: "note.create",
      opId: opId(),
      noteId: newId(),
      columnId: col0,
      text: "secret note",
    });
    await ben.socket.waitFor((e) => e.type === "note.created");

    // Duplicate over HTTP with the source admin token.
    const res = await SELF.fetch(DUP_URL(boardId), {
      method: "POST",
      headers: jsonHeaders(),
      body: JSON.stringify({ name: "Copy of Team Sprint", adminToken }),
    });
    expect(res.status).toBe(200);
    const created = (await res.json()) as {
      boardId: string;
      adminToken: string;
    };
    expect(created.boardId).toMatch(/^[0-9a-f]{32}$/);
    expect(created.boardId).not.toBe(boardId);
    expect(created.adminToken).not.toBe(adminToken);

    // The copy: structure carried over, identity + lifecycle fresh.
    const dup = await joined(created.boardId, "Cara", created.adminToken);
    expect(dup.sync.board.name).toBe("Copy of Team Sprint");
    expect(dup.sync.columns[0]?.name).toBe("Renamed Col");
    expect(dup.sync.columns.map((c) => c.id)).not.toContain(col0); // fresh ids
    expect(dup.sync.config.votesPerPerson).toBe(7);
    expect(dup.sync.config.maxPerTarget).toBe(2);
    expect(dup.sync.config.topN).toBe(4);
    expect(dup.sync.config.pickerStyle).toBe("slots");
    expect(dup.sync.workingAgreements).toBe("Vegas rule.");
    expect(dup.sync.phase).toBe("lobby"); // never a source phase
    expect(dup.sync.retentionAt).not.toBeNull();

    // Content did NOT cross: no notes, and the roster is only the new joiner.
    expect(dup.sync.notes).toEqual([]);
    expect(dup.sync.roster).toHaveLength(1);

    // Inspect the copy's SQLite directly: content tables are empty.
    const rowCounts = await runInDurableObject(
      boardStub(env, created.boardId),
      (_instance, state) => {
        const count = (table: string) =>
          Number(
            state.storage.sql
              .exec(`SELECT COUNT(*) AS n FROM ${table}`)
              .toArray()[0]?.n ?? -1,
          );
        return {
          notes: count("notes"),
          votes: count("votes"),
          kudos: count("kudos"),
          roti: count("roti"),
          actions: count("actions"),
        };
      },
    );
    expect(rowCounts).toEqual({
      notes: 0,
      votes: 0,
      kudos: 0,
      roti: 0,
      actions: 0,
    });
  });

  it("requires the source admin token", async () => {
    const { boardId } = await createBoard("Secret");
    const res = await SELF.fetch(DUP_URL(boardId), {
      method: "POST",
      headers: jsonHeaders(),
      body: JSON.stringify({ name: "Copy", adminToken: "0".repeat(32) }),
    });
    // Wrong token is indistinguishable from a missing board — 404, no oracle.
    expect(res.status).toBe(404);
  });

  it("404s for a malformed or never-created source board", async () => {
    const malformed = await SELF.fetch(DUP_URL("not-a-board"), {
      method: "POST",
      headers: jsonHeaders(),
      body: JSON.stringify({ name: "Copy", adminToken: "0".repeat(32) }),
    });
    expect(malformed.status).toBe(404);

    const ghost = await SELF.fetch(DUP_URL("0".repeat(32)), {
      method: "POST",
      headers: jsonHeaders(),
      body: JSON.stringify({ name: "Copy", adminToken: "0".repeat(32) }),
    });
    expect(ghost.status).toBe(404);
  });

  it("falls back to the source name when the request omits one", async () => {
    const { boardId, adminToken } = await createBoard("Original");
    const res = await SELF.fetch(DUP_URL(boardId), {
      method: "POST",
      headers: jsonHeaders(),
      body: JSON.stringify({ adminToken }),
    });
    expect(res.status).toBe(200);
    const created = (await res.json()) as { boardId: string };
    const info = await boardStub(env, created.boardId).info();
    expect(info?.name).toBe("Original");
  });

  it("preserves staged (hidden) columns as hidden in the copy", async () => {
    const { boardId, adminToken } = await createBoard();
    const admin = await joined(boardId, "Anna", adminToken);
    const colId = newId();
    admin.socket.send({
      type: "admin.column.create",
      opId: opId(),
      columnId: colId,
      name: "Staged",
    });
    await admin.socket.waitFor((e) => e.type === "column.created");
    admin.socket.send({
      type: "admin.column.setHidden",
      opId: opId(),
      columnId: colId,
      hidden: true,
    });
    await admin.socket.waitFor((e) => e.type === "column.updated");

    const res = await SELF.fetch(DUP_URL(boardId), {
      method: "POST",
      headers: jsonHeaders(),
      body: JSON.stringify({ name: "Copy", adminToken }),
    });
    const copy = (await res.json()) as { boardId: string; adminToken: string };

    // A member of the copy never sees the staged column…
    const member = await joined(copy.boardId, "Ben");
    expect(member.sync.columns.some((c) => c.name === "Staged")).toBe(false);
    // …but the facilitator does, still flagged hidden (not silently revealed).
    const facilitator = await joined(copy.boardId, "Cara", copy.adminToken);
    const staged = facilitator.sync.columns.find((c) => c.name === "Staged");
    expect(staged?.hidden).toBe(true);
  });
});

async function toWrite(socket: TestSocket) {
  await toPhase(socket, "write");
}

describe("staged / hidden columns", () => {
  it("withholds a hidden column AND its notes from members — live wire and snapshot — while the facilitator keeps both", async () => {
    const { boardId, adminToken } = await createBoard();
    const admin = await joined(boardId, "Anna", adminToken);
    const ben = await joined(boardId, "Ben");
    const col0 = admin.sync.columns[0]?.id ?? "";

    await toWrite(admin.socket);
    const noteId = newId();
    ben.socket.send({
      type: "note.create",
      opId: opId(),
      noteId,
      columnId: col0,
      text: "ben's note",
    });
    await ben.socket.waitFor((e) => e.type === "note.created");
    await toPhase(admin.socket, "present"); // revealed: notes visible to all

    // Hide the column: members get column.deleted (drop column + notes),
    // facilitators get column.updated carrying hidden=true.
    admin.socket.send({
      type: "admin.column.setHidden",
      opId: opId(),
      columnId: col0,
      hidden: true,
    });
    const dropped = await ben.socket.waitFor(
      (e) => e.type === "column.deleted" && e.columnId === col0,
    );
    expect(dropped.type).toBe("column.deleted");
    const updated = await admin.socket.waitFor(
      (e) => e.type === "column.updated" && e.column.id === col0,
    );
    if (updated.type !== "column.updated") throw new Error("unreachable");
    expect(updated.column.hidden).toBe(true);
    // Members never receive column.updated (it would leak the hidden flag).
    expect(ben.socket.events.some((e) => e.type === "column.updated")).toBe(
      false,
    );

    // A fresh member's SNAPSHOT excludes the hidden column and every note in it.
    const cara = await joined(boardId, "Cara");
    expect(cara.sync.columns.map((c) => c.id)).not.toContain(col0);
    expect(cara.sync.notes.some((n) => n.columnId === col0)).toBe(false);

    // The facilitator still sees the hidden column (flagged) and its notes.
    admin.socket.send({ type: "resync" });
    const adminSync = await admin.socket.waitFor(
      (e) =>
        e.type === "sync" && e.columns.some((c) => c.id === col0 && c.hidden),
    );
    if (adminSync.type !== "sync") throw new Error("unreachable");
    expect(adminSync.notes.some((n) => n.columnId === col0)).toBe(true);
  });

  it("a stacked note in a staged column is not an oracle for members", async () => {
    // The "vote the stack, not a stacked note" reject used to run before the
    // hidden-column check, so a member probing ids could tell a note inside a
    // staged column from an unknown id — and which member of a stack was the
    // anchor. Every invisible target must answer identically.
    const { boardId, adminToken } = await createBoard();
    const admin = await joined(boardId, "Anna", adminToken);
    const ben = await joined(boardId, "Ben");
    const col0 = admin.sync.columns[0]?.id ?? "";

    await toWrite(admin.socket);
    const anchor = newId();
    const stacked = newId();
    for (const [id, text] of [
      [anchor, "anchor"],
      [stacked, "stacked"],
    ] as const) {
      admin.socket.send({
        type: "note.create",
        opId: opId(),
        noteId: id,
        columnId: col0,
        text,
      });
      await admin.socket.waitFor(
        (e) => e.type === "note.created" && e.note.id === id,
      );
    }
    await toPhase(admin.socket, "present");
    admin.socket.send({
      type: "note.group",
      opId: opId(),
      noteId: stacked,
      targetNoteId: anchor,
    });
    await admin.socket.waitFor(
      (e) =>
        e.type === "note.updated" &&
        e.note.id === stacked &&
        e.note.groupId === anchor,
    );
    admin.socket.send({
      type: "admin.column.setHidden",
      opId: opId(),
      columnId: col0,
      hidden: true,
    });
    await ben.socket.waitFor(
      (e) => e.type === "column.deleted" && e.columnId === col0,
    );
    await toPhase(admin.socket, "vote");

    // Ben probes the stacked member, the anchor, and an id that never existed.
    const codes: string[] = [];
    for (const target of [stacked, anchor, newId()]) {
      const op = opId();
      ben.socket.send({
        type: "vote.cast",
        opId: op,
        targetId: target,
        delta: 1,
      });
      const rejected = await ben.socket.waitFor(
        (e) => e.type === "reject" && e.opId === op,
      );
      if (rejected.type !== "reject") throw new Error("unreachable");
      codes.push(rejected.code);
    }
    expect(codes).toEqual(["NOT_FOUND", "NOT_FOUND", "NOT_FOUND"]);
  });

  it("staged column ids and note counts never reach a member", async () => {
    // board.columnCounts feeds the write-phase "N cards from the team"
    // placeholder. It went out through broadcastAll, so it named every staged
    // column's id and how many notes were inside — the one note-bearing signal
    // that bypassed the per-recipient filter.
    const { boardId, adminToken } = await createBoard();
    const admin = await joined(boardId, "Anna", adminToken);
    const ben = await joined(boardId, "Ben");
    const [col0, col1] = admin.sync.columns.map((c) => c.id);
    if (!col0 || !col1) throw new Error("setup");

    admin.socket.send({
      type: "admin.column.setHidden",
      opId: opId(),
      columnId: col0,
      hidden: true,
    });
    await admin.socket.waitFor((e) => e.type === "column.updated");
    await toWrite(admin.socket);

    const noteId = newId();
    admin.socket.send({
      type: "note.create",
      opId: opId(),
      noteId,
      columnId: col0,
      text: "staged secret",
    });
    await admin.socket.waitFor(
      (e) => e.type === "note.created" && e.note.id === noteId,
    );
    // A visible-column note gives Ben a counts frame he is meant to receive.
    ben.socket.send({
      type: "note.create",
      opId: opId(),
      noteId: newId(),
      columnId: col1,
      text: "ben's",
    });
    const counts = await ben.socket.waitFor(
      (e) => e.type === "board.columnCounts" && col1 in e.counts,
    );
    if (counts.type !== "board.columnCounts") throw new Error("unreachable");
    expect(counts.counts[col0]).toBeUndefined();
    expect(counts.counts[col1]).toBe(1);
    expect(counts.canvasOccupancy.some((slot) => slot.columnId === col0)).toBe(
      false,
    );

    // …and no counts frame he ever received mentions the staged column.
    for (const event of ben.socket.events) {
      if (event.type !== "board.columnCounts") continue;
      expect(Object.keys(event.counts)).not.toContain(col0);
      expect(event.canvasOccupancy.map((slot) => slot.columnId)).not.toContain(
        col0,
      );
    }
    // The snapshot agrees; the facilitator still sees both.
    ben.socket.send({ type: "resync" });
    const benSync = await ben.socket.waitFor(
      (e) => e.type === "sync" && e.phase === "write",
    );
    if (benSync.type !== "sync") throw new Error("unreachable");
    expect(Object.keys(benSync.columnCounts)).not.toContain(col0);
    expect(benSync.canvasOccupancy.map((slot) => slot.columnId)).not.toContain(
      col0,
    );
    admin.socket.send({ type: "resync" });
    const adminSync = await admin.socket.waitFor(
      (e) =>
        e.type === "sync" && e.phase === "write" && e.columnCounts[col0] === 1,
    );
    expect(adminSync.type).toBe("sync");
  });

  it("moving a note between two staged columns tells members nothing", async () => {
    // The reorg fan-out emitted note.deleted whenever a note LANDED somewhere
    // hidden — including for members who had never been shown it, announcing
    // the existence of a note inside an invisible column.
    const { boardId, adminToken } = await createBoard();
    const admin = await joined(boardId, "Anna", adminToken);
    const ben = await joined(boardId, "Ben");
    const [col0, col1] = admin.sync.columns.map((c) => c.id);
    if (!col0 || !col1) throw new Error("setup");

    await toWrite(admin.socket);
    const noteId = newId();
    admin.socket.send({
      type: "note.create",
      opId: opId(),
      noteId,
      columnId: col0,
      text: "secret",
    });
    await admin.socket.waitFor(
      (e) => e.type === "note.created" && e.note.id === noteId,
    );
    for (const columnId of [col0, col1]) {
      admin.socket.send({
        type: "admin.column.setHidden",
        opId: opId(),
        columnId,
        hidden: true,
      });
      await ben.socket.waitFor(
        (e) => e.type === "column.deleted" && e.columnId === columnId,
      );
    }
    await toPhase(admin.socket, "present");

    const moveOp = opId();
    admin.socket.send({
      type: "note.move",
      opId: moveOp,
      noteId,
      columnId: col1,
    });
    await admin.socket.waitFor((e) => e.type === "ack" && e.opId === moveOp);

    // A frame Ben is guaranteed to receive, broadcast after the move.
    admin.socket.send({ type: "admin.gifs.set", enabled: false });
    await ben.socket.waitFor(
      (e) => e.type === "config.changed" && !e.config.gifsEnabled,
    );
    expect(JSON.stringify(ben.socket.events)).not.toContain(noteId);
  });

  it("an anonymous board strips note authorship from the export too", async () => {
    // Seed the flag directly and assert the export honours it. Every WS path
    // already does (redactNoteForViewer); the export was the one surface keyed
    // on ?authors=true alone. anonymous.test.ts covers a board CREATED
    // anonymous, across every export format.
    const { boardId, adminToken } = await createBoard();
    await runInDurableObject(boardStub(env, boardId), (_i, state) => {
      state.storage.sql.exec(
        "INSERT INTO board_meta (key, value) VALUES ('anonymous', '1') ON CONFLICT(key) DO UPDATE SET value = '1'",
      );
    });
    const admin = await joined(boardId, "Anna", adminToken);
    const col0 = admin.sync.columns[0]?.id ?? "";
    await toWrite(admin.socket);
    const noteId = newId();
    admin.socket.send({
      type: "note.create",
      opId: opId(),
      noteId,
      columnId: col0,
      text: "authored point",
    });
    await admin.socket.waitFor(
      (e) => e.type === "note.created" && e.note.id === noteId,
    );
    await toPhase(admin.socket, "present");

    const res = await SELF.fetch(
      `https://example.com/api/boards/${boardId}/export?format=json&authors=true`,
    );
    expect(res.status).toBe(200);
    const body = await res.text();
    expect(body).toContain("authored point");
    expect(body).not.toContain("Anna");
  });

  it("an archived board refuses column edits even from the facilitator", async () => {
    const { boardId, adminToken } = await createBoard();
    const admin = await joined(boardId, "Anna", adminToken);
    const col0 = admin.sync.columns[0]?.id ?? "";
    for (const phase of [
      "write",
      "present",
      "vote",
      "discuss",
      "close",
      "done",
    ]) {
      await toPhase(admin.socket, phase);
    }

    const renameOp = opId();
    admin.socket.send({
      type: "admin.column.rename",
      opId: renameOp,
      columnId: col0,
      name: "too late",
    });
    const rename = await admin.socket.waitFor(
      (e) => e.type === "reject" && e.opId === renameOp,
    );
    if (rename.type !== "reject") throw new Error("unreachable");
    expect(rename.code).toBe("PHASE_LOCKED");

    const rectOp = opId();
    admin.socket.send({
      type: "admin.column.setRect",
      opId: rectOp,
      columnId: col0,
      rect: { x: 0, y: 0, w: 0.5, h: 0.5 },
    });
    const rect = await admin.socket.waitFor(
      (e) => e.type === "reject" && e.opId === rectOp,
    );
    if (rect.type !== "reject") throw new Error("unreachable");
    expect(rect.code).toBe("PHASE_LOCKED");
  });

  it("reveals a hidden column with its now-visible notes to members", async () => {
    const { boardId, adminToken } = await createBoard();
    const admin = await joined(boardId, "Anna", adminToken);
    const ben = await joined(boardId, "Ben");

    // Facilitator stages a column and writes a note in it while hidden.
    const colId = newId();
    admin.socket.send({
      type: "admin.column.create",
      opId: opId(),
      columnId: colId,
      name: "Secret",
    });
    await admin.socket.waitFor((e) => e.type === "column.created");
    admin.socket.send({
      type: "admin.column.setHidden",
      opId: opId(),
      columnId: colId,
      hidden: true,
    });
    await admin.socket.waitFor((e) => e.type === "column.updated");
    await toWrite(admin.socket);
    admin.socket.send({
      type: "note.create",
      opId: opId(),
      noteId: newId(),
      columnId: colId,
      text: "staged idea",
    });
    await admin.socket.waitFor((e) => e.type === "note.created");
    // Anna has to be on stage before the column is revealed: the two privacy
    // dimensions compose by AND, so un-hiding a column hands a member only the
    // cards of authors the rotation has already reached. (The negative half —
    // an author it has NOT reached — is the test below.)
    admin.socket.send({ type: "admin.phase.set", phase: "present" });
    await ben.socket.waitForNext(
      (e) => e.type === "phase.changed" && e.phase === "present",
    );
    admin.socket.send({
      type: "admin.picker.pick",
      participantId: admin.you.id,
    });
    await admin.socket.waitForNext((e) => e.type === "picker.changed");

    // Reveal: Ben gets the column, then its now-visible notes.
    admin.socket.send({
      type: "admin.column.setHidden",
      opId: opId(),
      columnId: colId,
      hidden: false,
    });
    const created = await ben.socket.waitFor(
      (e) => e.type === "column.created" && e.column.id === colId,
    );
    if (created.type !== "column.created") throw new Error("unreachable");
    expect(created.column.hidden).toBe(false);
    const revealed = await ben.socket.waitFor(
      (e) =>
        e.type === "notes.revealed" &&
        e.notes.some((n) => n.columnId === colId),
    );
    if (revealed.type !== "notes.revealed") throw new Error("unreachable");
    expect(revealed.notes.map((n) => n.text)).toContain("staged idea");
  });

  it("a staged column revealed mid-round still withholds unpresented cards", async () => {
    const { boardId, adminToken } = await createBoard();
    const admin = await joined(boardId, "Anna", adminToken);
    const ben = await joined(boardId, "Ben");
    const cara = await joined(boardId, "Cara");
    const colId = newId();
    admin.socket.send({
      type: "admin.column.create",
      opId: opId(),
      columnId: colId,
      name: "Secret",
    });
    await admin.socket.waitFor((e) => e.type === "column.created");
    await toWrite(admin.socket);
    // Both write into the column BEFORE it is staged away.
    for (const [who, text] of [
      [admin, "anna in the column"],
      [cara, "cara in the column"],
    ] as const) {
      who.socket.send({
        type: "note.create",
        opId: opId(),
        noteId: newId(),
        columnId: colId,
        text,
      });
      await who.socket.waitFor(
        (e) => e.type === "note.created" && e.note.text === text,
      );
    }
    admin.socket.send({
      type: "admin.column.setHidden",
      opId: opId(),
      columnId: colId,
      hidden: true,
    });
    await ben.socket.waitFor(
      (e) => e.type === "column.deleted" && e.columnId === colId,
    );
    admin.socket.send({ type: "admin.phase.set", phase: "present" });
    await ben.socket.waitForNext(
      (e) => e.type === "phase.changed" && e.phase === "present",
    );
    admin.socket.send({
      type: "admin.picker.pick",
      participantId: admin.you.id,
    });
    await admin.socket.waitForNext((e) => e.type === "picker.changed");

    admin.socket.send({
      type: "admin.column.setHidden",
      opId: opId(),
      columnId: colId,
      hidden: false,
    });
    const revealed = await ben.socket.waitFor(
      (e) =>
        e.type === "notes.revealed" &&
        e.notes.some((n) => n.columnId === colId),
    );
    if (revealed.type !== "notes.revealed") throw new Error("unreachable");
    // Anna is on stage, Cara is not — the two privacy dimensions compose by
    // AND, so un-hiding a column is not a way around the rotation.
    expect(revealed.notes.map((n) => n.text)).toEqual(["anna in the column"]);
    expect(JSON.stringify(ben.socket.events)).not.toContain(
      "cara in the column",
    );
  });

  it("treats a hidden column like a missing one for members (no existence oracle)", async () => {
    const { boardId, adminToken } = await createBoard();
    const admin = await joined(boardId, "Anna", adminToken);
    const ben = await joined(boardId, "Ben");
    const colId = newId();
    admin.socket.send({
      type: "admin.column.create",
      opId: opId(),
      columnId: colId,
      name: "Secret",
    });
    await admin.socket.waitFor((e) => e.type === "column.created");
    admin.socket.send({
      type: "admin.column.setHidden",
      opId: opId(),
      columnId: colId,
      hidden: true,
    });
    await admin.socket.waitFor((e) => e.type === "column.updated");
    await toWrite(admin.socket);

    // Ben tries to write into the column he cannot see → NOT_FOUND (same answer
    // as a column that never existed).
    ben.socket.send({
      type: "note.create",
      opId: opId(),
      noteId: newId(),
      columnId: colId,
      text: "sneaky",
    });
    const rejected = await ben.socket.waitForNext((e) => e.type === "reject");
    if (rejected.type !== "reject") throw new Error("unreachable");
    expect(rejected.code).toBe("NOT_FOUND");
  });

  it("only the facilitator hides or reveals a column", async () => {
    const { boardId, adminToken } = await createBoard();
    const admin = await joined(boardId, "Anna", adminToken);
    const ben = await joined(boardId, "Ben");
    const col0 = admin.sync.columns[0]?.id ?? "";

    ben.socket.send({
      type: "admin.column.setHidden",
      opId: opId(),
      columnId: col0,
      hidden: true,
    });
    const rejected = await ben.socket.waitForNext((e) => e.type === "reject");
    if (rejected.type !== "reject") throw new Error("unreachable");
    expect(rejected.code).toBe("NOT_ADMIN");
  });

  it("a hidden column's rename reaches facilitators only, never members", async () => {
    const { boardId, adminToken } = await createBoard();
    const admin = await joined(boardId, "Anna", adminToken);
    const ben = await joined(boardId, "Ben");
    const colId = newId();
    admin.socket.send({
      type: "admin.column.create",
      opId: opId(),
      columnId: colId,
      name: "Secret",
    });
    await admin.socket.waitFor((e) => e.type === "column.created");
    admin.socket.send({
      type: "admin.column.setHidden",
      opId: opId(),
      columnId: colId,
      hidden: true,
    });
    await admin.socket.waitFor((e) => e.type === "column.updated");
    // Ben has already dropped the hidden column (column.deleted).
    await ben.socket.waitFor((e) => e.type === "column.deleted");

    admin.socket.send({
      type: "admin.column.rename",
      opId: opId(),
      columnId: colId,
      name: "New Secret",
    });
    const renamed = await admin.socket.waitFor(
      (e) => e.type === "column.renamed" && e.column.id === colId,
    );
    if (renamed.type !== "column.renamed") throw new Error("unreachable");
    expect(renamed.column.name).toBe("New Secret");

    // Synchronize on a broadcast Ben WILL receive, then assert the hidden
    // column's NEW NAME never reached him in any column-bearing event. (Ben did
    // see the initial "Secret" column.created before it was hidden — that's the
    // visible-then-hidden lifecycle, not a leak of the hidden rename.)
    admin.socket.send({ type: "admin.gifs.set", enabled: false });
    await ben.socket.waitFor((e) => e.type === "config.changed");
    expect(
      ben.socket.events.some(
        (e) =>
          (e.type === "column.renamed" ||
            e.type === "column.created" ||
            e.type === "column.updated") &&
          e.column.name === "New Secret",
      ),
    ).toBe(false);
  });

  it("keeps hidden-column notes out of the revealed tallies broadcast to everyone", async () => {
    const { boardId, adminToken } = await createBoard();
    const admin = await joined(boardId, "Anna", adminToken);
    const ben = await joined(boardId, "Ben");
    const col0 = admin.sync.columns[0]?.id ?? "";

    await toWrite(admin.socket);
    const secretNote = newId();
    admin.socket.send({
      type: "note.create",
      opId: opId(),
      noteId: secretNote,
      columnId: col0,
      text: "to hide",
    });
    await admin.socket.waitFor((e) => e.type === "note.created");
    const openNote = newId();
    admin.socket.send({
      type: "note.create",
      opId: opId(),
      noteId: openNote,
      columnId: admin.sync.columns[1]?.id ?? "",
      text: "stays",
    });
    await admin.socket.waitFor(
      (e) => e.type === "note.created" && e.note.id === openNote,
    );

    // Vote on both notes, then hide the first note's column and open voting.
    await toPhase(admin.socket, "present");
    await toPhase(admin.socket, "vote");
    admin.socket.send({
      type: "vote.cast",
      opId: opId(),
      targetId: secretNote,
      delta: 1,
    });
    await admin.socket.waitFor((e) => e.type === "vote.progress");
    admin.socket.send({
      type: "vote.cast",
      opId: opId(),
      targetId: openNote,
      delta: 1,
    });
    await admin.socket.waitFor(
      (e) => e.type === "vote.progress" && e.yourVotes[openNote] === 1,
    );
    admin.socket.send({
      type: "admin.column.setHidden",
      opId: opId(),
      columnId: col0,
      hidden: true,
    });
    await admin.socket.waitFor((e) => e.type === "column.updated");

    // Reveal tallies (discuss): the broadcast must not carry the hidden note.
    admin.socket.send({ type: "admin.phase.set", phase: "discuss" });
    const tallies = await ben.socket.waitFor(
      (e) => e.type === "votes.revealed",
    );
    if (tallies.type !== "votes.revealed") throw new Error("unreachable");
    expect(tallies.tallies[secretNote]).toBeUndefined();
    expect(tallies.tallies[openNote]).toBe(1);
    expect(tallies.topTargetIds).not.toContain(secretNote);
  });

  // --- review-fleet regressions (M6) ---

  async function stagedColumnWithNote(admin: { socket: TestSocket }) {
    const colId = newId();
    admin.socket.send({
      type: "admin.column.create",
      opId: opId(),
      columnId: colId,
      name: "Secret",
    });
    await admin.socket.waitFor((e) => e.type === "column.created");
    admin.socket.send({
      type: "admin.column.setHidden",
      opId: opId(),
      columnId: colId,
      hidden: true,
    });
    await admin.socket.waitFor((e) => e.type === "column.updated");
    await toWrite(admin.socket);
    const noteId = newId();
    admin.socket.send({
      type: "note.create",
      opId: opId(),
      noteId,
      columnId: colId,
      text: "secret",
    });
    await admin.socket.waitFor((e) => e.type === "note.created");
    return { colId, noteId };
  }

  it("note.react on a hidden-column note answers NOT_FOUND for members", async () => {
    const { boardId, adminToken } = await createBoard();
    const admin = await joined(boardId, "Anna", adminToken);
    const ben = await joined(boardId, "Ben");
    const { noteId } = await stagedColumnWithNote(admin);
    await toPhase(admin.socket, "present"); // reactions need a revealed phase

    ben.socket.send({
      type: "note.react",
      opId: opId(),
      noteId,
      emoji: "👍",
      on: true,
    });
    const rejected = await ben.socket.waitForNext((e) => e.type === "reject");
    if (rejected.type !== "reject") throw new Error("unreachable");
    expect(rejected.code).toBe("NOT_FOUND"); // identical to a nonexistent note
  });

  it("note.ungroup on a hidden-column note answers NOT_FOUND for members", async () => {
    const { boardId, adminToken } = await createBoard();
    const admin = await joined(boardId, "Anna", adminToken);
    const ben = await joined(boardId, "Ben");
    const col0 = admin.sync.columns[0]?.id ?? "";
    await toWrite(admin.socket);
    const n1 = newId();
    const n2 = newId();
    for (const id of [n1, n2]) {
      admin.socket.send({
        type: "note.create",
        opId: opId(),
        noteId: id,
        columnId: col0,
        text: id,
      });
      await admin.socket.waitFor(
        (e) => e.type === "note.created" && e.note.id === id,
      );
    }
    await toPhase(admin.socket, "present");
    admin.socket.send({
      type: "note.group",
      opId: opId(),
      noteId: n1,
      targetNoteId: n2,
    });
    await admin.socket.waitFor((e) => e.type === "note.updated");
    admin.socket.send({
      type: "admin.column.setHidden",
      opId: opId(),
      columnId: col0,
      hidden: true,
    });
    await ben.socket.waitFor((e) => e.type === "column.deleted");

    // Ben still holds n1's id but cannot see the staged column → NOT_FOUND, and
    // the facilitator's stack is not corrupted.
    ben.socket.send({ type: "note.ungroup", opId: opId(), noteId: n1 });
    const rejected = await ben.socket.waitForNext((e) => e.type === "reject");
    if (rejected.type !== "reject") throw new Error("unreachable");
    expect(rejected.code).toBe("NOT_FOUND");
  });

  it("deleting a hidden-column note does not fan its id out to members", async () => {
    const { boardId, adminToken } = await createBoard();
    const admin = await joined(boardId, "Anna", adminToken);
    const ben = await joined(boardId, "Ben");
    const { noteId } = await stagedColumnWithNote(admin);
    await toPhase(admin.socket, "present");

    admin.socket.send({ type: "note.delete", opId: opId(), noteId });
    await admin.socket.waitForNext((e) => e.type === "ack");
    // Synchronize on a broadcast Ben WILL receive, then assert no leak.
    admin.socket.send({ type: "admin.gifs.set", enabled: false });
    await ben.socket.waitFor((e) => e.type === "config.changed");
    expect(
      ben.socket.events.some(
        (e) => e.type === "note.deleted" && e.noteId === noteId,
      ),
    ).toBe(false);
  });

  it("moving a note into a staged column drops it from members' live view", async () => {
    const { boardId, adminToken } = await createBoard();
    const admin = await joined(boardId, "Anna", adminToken);
    const ben = await joined(boardId, "Ben");
    const col0 = admin.sync.columns[0]?.id ?? "";
    await toWrite(admin.socket);
    const noteId = newId();
    ben.socket.send({
      type: "note.create",
      opId: opId(),
      noteId,
      columnId: col0,
      text: "ben's note",
    });
    await ben.socket.waitFor((e) => e.type === "note.created");
    // A separate staged column to move the note into.
    const staged = newId();
    admin.socket.send({
      type: "admin.column.create",
      opId: opId(),
      columnId: staged,
      name: "Staged",
    });
    await admin.socket.waitFor((e) => e.type === "column.created");
    admin.socket.send({
      type: "admin.column.setHidden",
      opId: opId(),
      columnId: staged,
      hidden: true,
    });
    await admin.socket.waitFor((e) => e.type === "column.updated");
    await toPhase(admin.socket, "present"); // Ben can now see the note

    // Facilitator moves Ben's (visible) note into the staged column → Ben must
    // receive a note.deleted so no stale card lingers; the facilitator keeps it.
    admin.socket.send({
      type: "note.move",
      opId: opId(),
      noteId,
      columnId: staged,
    });
    const dropped = await ben.socket.waitFor(
      (e) => e.type === "note.deleted" && e.noteId === noteId,
    );
    expect(dropped.type).toBe("note.deleted");
    const kept = await admin.socket.waitFor(
      (e) => e.type === "note.updated" && e.note.id === noteId,
    );
    if (kept.type !== "note.updated") throw new Error("unreachable");
    expect(kept.note.columnId).toBe(staged);
  });

  it("a hidden-column note cannot become the discussion focus", async () => {
    const { boardId, adminToken } = await createBoard();
    const admin = await joined(boardId, "Anna", adminToken);
    const col0 = admin.sync.columns[0]?.id ?? "";
    await toWrite(admin.socket);
    const noteId = newId();
    admin.socket.send({
      type: "note.create",
      opId: opId(),
      noteId,
      columnId: col0,
      text: "focus me",
    });
    await admin.socket.waitFor((e) => e.type === "note.created");
    for (const p of ["present", "vote"]) await toPhase(admin.socket, p);
    admin.socket.send({
      type: "admin.column.setHidden",
      opId: opId(),
      columnId: col0,
      hidden: true,
    });
    await admin.socket.waitFor((e) => e.type === "column.updated");
    await toPhase(admin.socket, "discuss");

    admin.socket.send({ type: "admin.discuss.focus", targetId: noteId });
    const rejected = await admin.socket.waitForNext((e) => e.type === "reject");
    if (rejected.type !== "reject") throw new Error("unreachable");
    expect(rejected.code).toBe("NOT_FOUND");
  });

  it("hiding a column clears an active discussion focus inside it", async () => {
    const { boardId, adminToken } = await createBoard();
    const admin = await joined(boardId, "Anna", adminToken);
    const ben = await joined(boardId, "Ben");
    const col0 = admin.sync.columns[0]?.id ?? "";

    await toWrite(admin.socket);
    const noteId = newId();
    admin.socket.send({
      type: "note.create",
      opId: opId(),
      noteId,
      columnId: col0,
      text: "focused card",
    });
    await admin.socket.waitFor((e) => e.type === "note.created");
    for (const p of ["present", "vote", "discuss"]) {
      await toPhase(admin.socket, p);
    }

    admin.socket.send({ type: "admin.discuss.focus", targetId: noteId });
    await ben.socket.waitFor(
      (e) => e.type === "discuss.focus" && e.targetId === noteId,
    );

    admin.socket.send({
      type: "admin.column.setHidden",
      opId: opId(),
      columnId: col0,
      hidden: true,
    });
    const cleared = await ben.socket.waitForNext(
      (e) => e.type === "discuss.focus" && e.targetId === null,
    );
    expect(cleared.type).toBe("discuss.focus");

    // A fresh member snapshot must not carry the hidden note's id as focus.
    const cara = await joined(boardId, "Cara");
    expect(cara.sync.discussFocusId).toBeNull();
  });

  it("deleting a column during write clears its write-phase counts and occupancy", async () => {
    const { boardId, adminToken } = await createBoard();
    const admin = await joined(boardId, "Anna", adminToken);
    const ben = await joined(boardId, "Ben");
    const [col0, col1] = admin.sync.columns.map((c) => c.id);
    if (!col0 || !col1) throw new Error("setup");

    await toWrite(admin.socket);
    admin.socket.send({
      type: "note.create",
      opId: opId(),
      noteId: newId(),
      columnId: col0,
      text: "in deleted column",
      x: 0.3,
      y: 0.4,
    });
    await ben.socket.waitFor(
      (e) => e.type === "board.columnCounts" && e.counts[col0] === 1,
    );

    admin.socket.send({
      type: "admin.column.delete",
      opId: opId(),
      columnId: col0,
    });
    const updatedCounts = await ben.socket.waitForNext(
      (e) => e.type === "board.columnCounts" && !(col0 in e.counts),
    );
    if (updatedCounts.type !== "board.columnCounts") {
      throw new Error("unreachable");
    }
    expect(updatedCounts.counts[col0]).toBeUndefined();
    expect(
      updatedCounts.canvasOccupancy.some((slot) => slot.columnId === col0),
    ).toBe(false);
  });
});
