// SPDX-FileCopyrightText: 2026 Sebastian Grundhöfer
// SPDX-License-Identifier: AGPL-3.0-or-later

import {
  env,
  runDurableObjectAlarm,
  runInDurableObject,
} from "cloudflare:test";
import { describe, expect, it } from "vitest";
import type { ServerEvent } from "@retrobeam/shared";
import { boardStub } from "../src/board-stub.js";
import { connect, createBoard, type TestSocket } from "./helpers.js";

// „Rückgängig“ after deleting one note, action item or kudo: everything that
// hung on it comes back, for the person who deleted it and for nobody else.

let opCounter = 1;
function opId(): string {
  return (0xdd0000 + opCounter++).toString(16).padStart(32, "0");
}
function newId(): string {
  return crypto.randomUUID().replaceAll("-", "");
}

type SyncEvent = Extract<ServerEvent, { type: "sync" }>;
type Person = { socket: TestSocket; you: SyncEvent["you"]; sync: SyncEvent };

async function joined(
  boardId: string,
  name: string,
  adminToken?: string,
): Promise<Person> {
  const socket = await connect(boardId);
  socket.send({ type: "join", name, ...(adminToken ? { adminToken } : {}) });
  const sync = (await socket.waitFor((e) => e.type === "sync")) as SyncEvent;
  return { socket, you: sync.you, sync };
}

// Sends a command and waits for its own ack or reject.
async function op(
  socket: TestSocket,
  command: Record<string, unknown>,
): Promise<ServerEvent> {
  const id = opId();
  socket.send({ ...command, opId: id });
  return socket.waitFor(
    (e) => (e.type === "ack" || e.type === "reject") && e.opId === id,
  );
}

async function toPhase(socket: TestSocket, phase: string) {
  const change = socket.waitForNext(
    (e) => e.type === "phase.changed" && e.phase === phase,
  );
  socket.send({ type: "admin.phase.set", phase });
  await change;
}

async function snapshot(person: Person): Promise<SyncEvent> {
  const next = person.socket.waitForNext((e) => e.type === "sync");
  person.socket.send({ type: "resync" });
  return (await next) as SyncEvent;
}

// What the board holds, without the numbers that move with every snapshot.
function content(sync: SyncEvent) {
  const { notes, votes, actions, kudos, discussFocusId } = sync;
  return {
    notes: notes.toSorted((a, b) => a.id.localeCompare(b.id)),
    votes,
    actions,
    kudos,
    discussFocusId,
  };
}

async function room() {
  const { boardId, adminToken } = await createBoard("Sprint 42");
  const anna = await joined(boardId, "Anna", adminToken);
  const ben = await joined(boardId, "Ben");
  const columnId = anna.sync.columns[0]!.id;
  const note = async (person: Person, text: string) => {
    const noteId = newId();
    expect(
      (await op(person.socket, { type: "note.create", noteId, columnId, text }))
        .type,
    ).toBe("ack");
    return noteId;
  };
  return { boardId, anna, ben, columnId, note };
}

async function undo(person: Person, id: string): Promise<ServerEvent> {
  return op(person.socket, { type: "delete.undo", id });
}

describe("delete.undo", () => {
  it("brings a note back with its reactions, votes and focus", async () => {
    const { anna, ben, note } = await room();
    await toPhase(anna.socket, "write");
    const id = await note(ben, "Deploys sind schnell");
    await toPhase(anna.socket, "present");
    // Revealed to the room, so both may react.
    anna.socket.send({ type: "admin.picker.pick", participantId: ben.you.id });
    await anna.socket.waitForNext((e) => e.type === "picker.changed");
    await op(anna.socket, {
      type: "note.react",
      noteId: id,
      emoji: "👍",
      on: true,
    });
    await toPhase(anna.socket, "vote");
    await op(anna.socket, { type: "vote.cast", targetId: id, count: 2 });
    await op(ben.socket, { type: "vote.cast", targetId: id, count: 1 });
    await toPhase(anna.socket, "discuss");
    anna.socket.send({ type: "admin.discuss.focus", targetId: id });
    await anna.socket.waitForNext((e) => e.type === "discuss.focus");

    const before = content(await snapshot(ben));
    expect(before.notes[0]?.reactions).not.toEqual({});
    expect(before.votes.tallies).toEqual({ [id]: 3 });
    expect(before.discussFocusId).toBe(id);

    await op(anna.socket, { type: "note.delete", noteId: id });
    expect(content(await snapshot(ben)).notes).toEqual([]);

    // Every viewer gets the fresh snapshot without asking.
    const pushed = ben.socket.waitForNext((e) => e.type === "sync");
    expect((await undo(anna, id)).type).toBe("ack");
    expect(content((await pushed) as SyncEvent)).toEqual(before);
    // A resent „Rückgängig“ is only acknowledged.
    expect((await undo(anna, id)).type).toBe("ack");
    expect(content(await snapshot(ben))).toEqual(before);
  });

  it("puts a card back into its stack, with the stack's votes", async () => {
    const { anna, ben, note } = await room();
    await toPhase(anna.socket, "write");
    const first = await note(anna, "Reviews dauern");
    const second = await note(anna, "Reviews bleiben liegen");
    await toPhase(anna.socket, "present");
    await op(anna.socket, {
      type: "note.group",
      noteId: second,
      targetNoteId: first,
    });
    await toPhase(anna.socket, "vote");
    await op(ben.socket, { type: "vote.cast", targetId: first, count: 2 });
    await toPhase(anna.socket, "discuss");

    // The anchor: its id is the stack's, so the stack is re-keyed meanwhile.
    await op(anna.socket, { type: "note.delete", noteId: first });
    const alone = await snapshot(anna);
    expect(alone.notes).toHaveLength(1);
    expect(alone.notes[0]?.groupId).toBeNull();

    expect((await undo(anna, first)).type).toBe("ack");
    const back = await snapshot(anna);
    const groups = new Set(back.notes.map((n) => n.groupId));
    expect(back.notes).toHaveLength(2);
    expect(groups.size).toBe(1);
    const group = [...groups][0]!;
    expect([first, second]).toContain(group);
    expect(back.votes.tallies).toEqual({ [group]: 2 });

    // Both cards gone, then both back, the last one first.
    await op(anna.socket, { type: "note.delete", noteId: first });
    await op(anna.socket, { type: "note.delete", noteId: second });
    await undo(anna, second);
    await undo(anna, first);
    const again = await snapshot(anna);
    const stack = again.notes[0]?.groupId;
    expect(again.notes.map((n) => n.groupId)).toEqual([stack, stack]);
    expect(again.votes.tallies).toEqual({ [stack!]: 2 });
  });

  it("never gives a voter more dots than the budget", async () => {
    const { anna, ben, note } = await room();
    await toPhase(anna.socket, "write");
    const gone = await note(anna, "Eins");
    const other = await note(anna, "Zwei");
    await toPhase(anna.socket, "present");
    await toPhase(anna.socket, "vote");
    const budget = anna.sync.config.votesPerPerson;
    anna.socket.send({
      type: "admin.vote.config",
      votesPerPerson: budget,
      maxPerTarget: null,
      topN: 3,
    });
    await op(ben.socket, { type: "vote.cast", targetId: gone, count: budget });
    await op(anna.socket, { type: "note.delete", noteId: gone });
    await op(ben.socket, { type: "vote.cast", targetId: other, count: 1 });
    expect((await undo(anna, gone)).type).toBe("ack");
    expect((await snapshot(ben)).votes.mine).toEqual({
      [gone]: budget - 1,
      [other]: 1,
    });
  });

  it("brings an action item and a kudo back in their place", async () => {
    const { anna, ben } = await room();
    await toPhase(anna.socket, "write");
    await toPhase(anna.socket, "present");
    await toPhase(anna.socket, "vote");
    await toPhase(anna.socket, "discuss");
    const actions = [newId(), newId()];
    for (const actionId of actions)
      await op(ben.socket, {
        type: "action.create",
        actionId,
        text: `Maßnahme ${actionId.slice(0, 4)}`,
        ownerId: anna.you.id,
      });
    await op(ben.socket, {
      type: "action.update",
      actionId: actions[0]!,
      status: "done",
    });
    const before = content(await snapshot(anna));
    await op(ben.socket, { type: "action.delete", actionId: actions[0]! });
    expect((await undo(ben, actions[0]!)).type).toBe("ack");
    expect(content(await snapshot(anna))).toEqual(before);

    await toPhase(anna.socket, "close");
    const kudoId = newId();
    await op(ben.socket, {
      type: "kudo.create",
      kudoId,
      cardType: "thank-you",
      toId: anna.you.id,
      text: "Danke für den Hotfix",
      anonymous: false,
    });
    const withKudo = content(await snapshot(anna));
    expect(withKudo.kudos).toHaveLength(1);
    await op(ben.socket, { type: "kudo.delete", kudoId });
    expect((await undo(ben, kudoId)).type).toBe("ack");
    expect(content(await snapshot(anna))).toEqual(withKudo);
  });

  it("is only for the person who deleted, for each of their deletions", async () => {
    const { anna, ben, note } = await room();
    await toPhase(anna.socket, "write");
    const first = await note(ben, "Eins");
    const second = await note(ben, "Zwei");
    await op(ben.socket, { type: "note.delete", noteId: first });
    await op(ben.socket, { type: "note.delete", noteId: second });
    expect(await undo(anna, second)).toMatchObject({ code: "NOT_FOUND" });
    expect((await undo(ben, second)).type).toBe("ack");
    expect((await undo(ben, first)).type).toBe("ack");
    // Still hidden from everyone else while writing.
    expect((await snapshot(anna)).notes).toEqual([]);
    expect((await snapshot(ben)).notes.map((n) => n.id)).toEqual([
      first,
      second,
    ]);
  });

  it("erases the kept copy when its time is over", async () => {
    const { boardId, anna, note } = await room();
    await toPhase(anna.socket, "write");
    const id = await note(anna, "Kurz da");
    await op(anna.socket, { type: "note.delete", noteId: id });
    const stub = boardStub(env, boardId);
    const kept = () =>
      runInDurableObject(stub, (_instance, state) =>
        state.storage.sql
          .exec("SELECT key, value FROM board_meta WHERE key LIKE 'undo:%'")
          .toArray(),
      );
    const [row] = await kept();
    expect(String(row?.value)).toContain("Kurz da");
    await runInDurableObject(stub, async (_instance, state) => {
      const entry = JSON.parse(String(row!.value)) as { until: number };
      state.storage.sql.exec(
        "UPDATE board_meta SET value = ? WHERE key = ?",
        JSON.stringify({ ...entry, until: Date.now() - 1 }),
        String(row!.key),
      );
      await state.storage.setAlarm(Date.now() + 1000);
    });
    expect(await undo(anna, id)).toMatchObject({ code: "NOT_FOUND" });
    await runDurableObjectAlarm(stub);
    expect(await kept()).toEqual([]);
  });
});
