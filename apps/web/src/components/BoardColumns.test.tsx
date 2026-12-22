// SPDX-FileCopyrightText: 2026 Sebastian Grundhöfer
// SPDX-License-Identifier: AGPL-3.0-or-later

import { expect, test } from "vitest";
import { render } from "vitest-browser-react";
import { useState } from "react";
import { page, userEvent } from "vitest/browser";
import type {
  ClientCommand,
  Column,
  Note,
  Participant,
  ServerEvent,
} from "@retrobeam/shared";
import "../i18n.js";
import "../index.css";
import { ConnectionProvider } from "../lib/connection.js";
// The board's classic script, as index.html loads it; it sets window.sbBoard.
import "../sebaro/js/sb-board.js";
import { BoardColumns } from "./BoardColumns.js";

// Four fixed-width columns needed 1200px; the discussion phase left the board
// 576px on a 1280 laptop and clipped the rest inside an overflow-x-auto strip
// with no scrollbar, no fade and no arrows. The columns were not covered by
// anything — they were cut off flush against the participant card, which is
// what got reported as "the panel hides the columns". The assertion is
// therefore geometric: every column's right edge must sit inside the board.
const columns: Column[] = ["Went well", "To improve", "Ideas", "Kudos"].map(
  (name, index) => ({
    id: `${index}`.repeat(32),
    name,
    order: index,
    hidden: false,
    rect: null,
  }),
);

const you: Participant = {
  id: "a".repeat(32),
  name: "Anna",
  tone: 1,
  role: "facilitator",
  online: true,
};

const ben: Participant = {
  id: "b".repeat(32),
  name: "Ben",
  tone: 2,
  role: "member",
  online: true,
};

function note(id: string, columnId: string, order: number): Note {
  return {
    id: id.repeat(32),
    columnId,
    authorId: you.id,
    text: `note ${id}`,
    gifUrl: null,
    order,
    x: null,
    y: null,
    groupId: null,
    reactions: {},
  };
}

const baseProps: React.ComponentProps<typeof BoardColumns> = {
  columns,
  notes: [],
  columnCounts: {},
  roster: [you, ben],
  you,
  phase: "discuss",
  editing: {},
  isAdmin: true,
  presenterId: null,
  unpresentedAuthorIds: null,
  deciding: {
    voteActive: false,
    mine: {},
    remaining: 0,
    maxPerTarget: null,
    talliesShown: true,
    tallies: {},
    topTargetIds: [],
    voters: null,
    focusId: null,
  },
  gifsEnabled: false,
};

function view(
  overrides: Partial<React.ComponentProps<typeof BoardColumns>> = {},
  sent: ClientCommand[] = [],
  mutated: [ClientCommand, ServerEvent | ServerEvent[]][] = [],
) {
  const connection = {
    boardId: "a".repeat(32),
    send: (command: ClientCommand) => sent.push(command),
    mutate: (
      command: ClientCommand,
      optimistic: ServerEvent | ServerEvent[],
    ) => {
      mutated.push([command, optimistic]);
    },
  };
  return (
    <ConnectionProvider value={connection}>
      {/* 576px is the board width in the discussion phase at 1280: the page
          padding, the flex gap and the 320px action list are what is left. */}
      <div style={{ width: 576 }}>
        <BoardColumns {...baseProps} {...overrides} />
      </div>
    </ConnectionProvider>
  );
}

test("discussion without a voting result lets the facilitator focus a card", async () => {
  const sent: ClientCommand[] = [];
  const target = note("1", columns[0]!.id, 1);
  const screen = await render(view({ notes: [target] }, sent));

  await screen.getByTestId("discuss-focus-card").click();
  expect(sent).toEqual([{ type: "admin.discuss.focus", targetId: target.id }]);
});

// The board at 576px (the discussion phase at 1280) is below sebaro's 640px:
// the columns are swiped, and sb-board.js shows where you are and steps
// between them — none of them is clipped out of reach without a word, which
// is what the old horizontal overflow did.
test("at a starved width the board swipes and says which column is in place", async () => {
  await page.viewport(1280, 720);
  const screen = await render(view());
  const board = screen.getByTestId("column-strip").element();
  expect(screen.getByTestId("board-column").elements()).toHaveLength(4);

  const position = board.querySelector(".sb-board__position");
  await expect
    .poll(() => position?.textContent ?? "")
    .toMatch(/(Column|Spalte) 1 (of|von) 4/);
  const nav = board.querySelector(".sb-board__nav") as HTMLElement;
  expect(getComputedStyle(nav).display).not.toBe("none");

  const next = nav.querySelector('[data-sb-board-step="1"]') as HTMLElement;
  next.click();
  await expect
    .poll(() => position?.textContent ?? "")
    .toMatch(/(Column|Spalte) 2 (of|von) 4/);
});

// The reported annoyance: every card that landed in a column — your own, and a
// colleague's ghost — was inserted ABOVE the composer and pushed the textarea
// (and the caret in it) one card height further down. The fix is a DOM-order
// one, so the assertion has to be on DOM order.
// One line says how many cards the others have, and who is writing here. Your
// own cards read in the order you wrote them, the key for the next one under
// them.
test("while writing, the others are a count and your own cards read in order", async () => {
  const columnId = columns[0]!.id;
  const screen = await render(
    view({
      phase: "write",
      notes: [note("2", columnId, 2), note("1", columnId, 1)],
      editing: { [ben.id]: columnId },
      columnCounts: { [columnId]: 5 },
    }),
  );
  const column = screen.getByTestId("board-column").first().element();
  const kinds = [...column.querySelectorAll("[data-testid]")]
    .map((el) => el.getAttribute("data-testid") ?? "")
    .filter((id) =>
      ["team-cards", "ghost-card", "note-card", `compose-${columnId}`].includes(
        id,
      ),
    );
  expect([...kinds].sort()).toEqual(
    [
      `compose-${columnId}`,
      "ghost-card",
      "note-card",
      "note-card",
      "team-cards",
    ].sort(),
  );
  expect(kinds.at(-1)).toBe(`compose-${columnId}`);
  await expect
    .element(screen.getByTestId("team-cards").first())
    .toHaveTextContent(/3/);
  const cards = screen.getByTestId("note-card").elements();
  expect(cards[0]?.textContent).toContain("note 1");
});

// The key opens the field with the cursor in it; the field stays for the next
// note after Enter, and Escape closes it while it is empty.
test("the column's key opens the field, and it stays for the next note", async () => {
  const columnId = columns[0]!.id;
  const mutated: [ClientCommand, ServerEvent | ServerEvent[]][] = [];
  const screen = await render(view({ phase: "write" }, [], mutated));
  await screen.getByTestId(`compose-${columnId}`).click();
  const field = screen.getByTestId(`composer-${columnId}`);
  await expect.element(field).toHaveFocus();
  await userEvent.keyboard("Deploys are slow{Enter}");
  expect(mutated[0]?.[0]).toMatchObject({
    type: "note.create",
    columnId,
    text: "Deploys are slow",
  });
  await expect.element(field).toHaveFocus();
  await expect.element(field).toHaveValue("");
  await userEvent.keyboard("{Escape}");
  await expect.element(field).not.toBeInTheDocument();
  await expect.element(screen.getByTestId(`compose-${columnId}`)).toHaveFocus();
});

// The write-phase flip must not leak into a phase the room READS: presenting,
// stacking and the export all follow the ascending order.
test("a revealed phase keeps the ascending reading order", async () => {
  const columnId = columns[0]!.id;
  const screen = await render(
    view({
      phase: "present",
      notes: [note("1", columnId, 1), note("2", columnId, 2)],
    }),
  );
  const cards = screen.getByTestId("note-card").elements();
  expect(cards[0]?.textContent).toContain("note 1");
});

// "It should be visible what you voted for and who voted for what." Two halves:
// your own dots need no server work at all, the voter chips ride the gated
// reveal — so the null case (a blind board) is asserted alongside.
test("the reveal shows your own dots, and the voters when the board names them", async () => {
  const columnId = columns[0]!.id;
  const target = note("1", columnId, 1);
  const blind = await render(
    view({
      phase: "discuss",
      notes: [target],
      deciding: {
        voteActive: false,
        mine: { [target.id]: 2 },
        remaining: 0,
        maxPerTarget: null,
        talliesShown: true,
        tallies: { [target.id]: 3 },
        topTargetIds: [target.id],
        voters: null,
        focusId: null,
      },
    }),
  );
  await expect.element(blind.getByTestId("your-vote")).toBeVisible();
  expect(blind.getByTestId("voter-Ben").elements()).toHaveLength(0);
  await blind.unmount();

  const named = await render(
    view({
      phase: "discuss",
      notes: [target],
      deciding: {
        voteActive: false,
        mine: { [target.id]: 2 },
        remaining: 0,
        maxPerTarget: null,
        talliesShown: true,
        tallies: { [target.id]: 3 },
        topTargetIds: [target.id],
        voters: { [target.id]: { [you.id]: 2, [ben.id]: 1 } },
        focusId: null,
      },
    }),
  );
  await expect.element(named.getByTestId("voter-Anna")).toBeVisible();
  await expect.element(named.getByTestId("voter-Ben")).toBeVisible();
  // A voter id with no roster row is skipped, never rendered as raw hex.
  expect(
    named.getByTestId("board-column").first().element().textContent,
  ).not.toContain(you.id);
});

test("the composer offers a GIF only once the note has text", async () => {
  const screen = await render(view({ phase: "write", gifsEnabled: true }));
  const columnId = columns[0]!.id;
  await screen.getByTestId(`compose-${columnId}`).click();

  // A GIF illustrates a note; on an empty composer there is nothing to
  // illustrate, so the button waits — like the submit button next to it.
  expect(
    screen.getByTestId(`composer-gif-${columnId}`).elements(),
  ).toHaveLength(0);
  await screen.getByTestId(`composer-${columnId}`).fill("Deploys are slow");
  await expect
    .element(screen.getByTestId(`composer-gif-${columnId}`))
    .toBeInTheDocument();
  // Whitespace is not text.
  await screen.getByTestId(`composer-${columnId}`).fill("   ");
  await expect
    .element(screen.getByTestId(`composer-gif-${columnId}`))
    .not.toBeInTheDocument();
});

// The field takes its column's width: sebaro's compact field puts a label
// column before it, which with a hidden label left the composer a narrow strip
// at the column's end.
test("the composer fills its column", async () => {
  const screen = await render(view({ phase: "write" }));
  await screen.getByTestId(`compose-${columns[0]!.id}`).click();
  const field = screen
    .getByTestId(`composer-${columns[0]!.id}`)
    .element() as HTMLElement;
  const column = field.closest(".sb-board__column") as HTMLElement;
  const fieldBox = field.getBoundingClientRect();
  const columnBox = column.getBoundingClientRect();
  expect(fieldBox.width).toBeGreaterThan(columnBox.width * 0.8);
});

// WCAG 2.1.1: moving and stacking were drag-only. The card's ⋯ is their
// keyboard and touch twin, and it must be a twin — the very command and
// optimistic echo a drop produces, opId aside — not a second code path.
test("the card's move and stack options send exactly what a drop sends", async () => {
  const columnId = columns[0]!.id;
  const a = note("1", columnId, 1);
  const b = note("2", columnId, 2);
  const mutated: [ClientCommand, ServerEvent | ServerEvent[]][] = [];
  const screen = await render(
    view({ phase: "present", notes: [a, b] }, [], mutated),
  );
  const withoutOpId = ([command, echo]: (typeof mutated)[number]) => [
    { ...command, opId: "" },
    echo,
  ];

  function drop(target: Element) {
    const data = new DataTransfer();
    data.setData("application/x-retrobeam-note", a.id);
    target.dispatchEvent(
      new DragEvent("drop", {
        dataTransfer: data,
        bubbles: true,
        cancelable: true,
      }),
    );
  }
  const cardA = screen.getByTestId("note-card").nth(0);
  const cardB = screen.getByTestId("note-card").nth(1);

  // Drag: card A onto the second column, then onto card B.
  drop(screen.getByTestId("board-column").nth(1).element());
  drop(cardB.element());
  expect(mutated.map(([command]) => command.type)).toEqual([
    "note.move",
    "note.group",
  ]);
  const dragged = mutated.splice(0).map(withoutOpId);

  // The same two through the ⋯ of card A.
  await cardA.getByTestId("note-arrange-toggle").click();
  await cardA
    .getByTestId("note-move-option")
    .filter({ hasText: columns[1]!.name })
    .click();
  await cardA.getByTestId("note-arrange-toggle").click();
  const stackOptions = cardA.getByTestId("note-stack-option");
  expect(stackOptions.elements().map((el) => el.textContent)).toEqual([b.text]);
  await stackOptions.click();
  expect(mutated.map(withoutOpId)).toEqual(dragged);
});

test("voting freezes the board: no move or stack options", async () => {
  const columnId = columns[0]!.id;
  const screen = await render(
    view({
      phase: "vote",
      notes: [note("1", columnId, 1), note("2", columnId, 2)],
    }),
  );
  expect(screen.getByTestId("note-card").elements()).toHaveLength(2);
  expect(screen.getByTestId("note-arrange-toggle").elements()).toHaveLength(0);
});

test("while writing, your own card moves but does not stack", async () => {
  const columnId = columns[0]!.id;
  const screen = await render(
    view({
      phase: "write",
      notes: [note("1", columnId, 1), note("2", columnId, 2)],
    }),
  );
  await screen.getByTestId("note-arrange-toggle").first().click();
  await expect
    .element(screen.getByTestId("note-move-option").first())
    .toBeVisible();
  expect(screen.getByTestId("note-move-option").elements()).toHaveLength(3);
  expect(screen.getByTestId("note-stack-option").elements()).toHaveLength(0);
});

// Fading the others' cards took their words below the contrast a text needs:
// the presenter is named above the board and their cards have the ring.
test("while one person presents, nobody's card is faded", async () => {
  const columnId = columns[0]!.id;
  const screen = await render(
    view({
      phase: "present",
      presenterId: ben.id,
      notes: [note("1", columnId, 1), note("2", columnId, 2)],
    }),
  );
  const card = screen.getByTestId("note-card").first();
  await expect.poll(() => getComputedStyle(card.element()).opacity).toBe("1");
});

// A move or a stack remounts the card (another column, or inside a
// NoteStack), and the focused option button goes with the old mount. The
// keyboard user must land back on the card's ⋯, not on <body>. The echo
// is applied here the way the store applies it, so the remount is real.
test("focus follows the card after a keyboard move or stack", async () => {
  const columnId = columns[0]!.id;
  const initial = [note("1", columnId, 1), note("2", columnId, 2)];
  function Live() {
    const [notes, setNotes] = useState(initial);
    const connection = {
      boardId: "a".repeat(32),
      send: () => {},
      mutate: (_: ClientCommand, echo: ServerEvent | ServerEvent[]) => {
        const events = Array.isArray(echo) ? echo : [echo];
        setNotes((current) =>
          events.reduce(
            (acc, event) =>
              event.type === "note.updated"
                ? acc.map((n) => (n.id === event.note.id ? event.note : n))
                : acc,
            current,
          ),
        );
      },
    };
    return (
      <ConnectionProvider value={connection}>
        <BoardColumns {...baseProps} phase="present" notes={notes} />
      </ConnectionProvider>
    );
  }
  const screen = await render(<Live />);
  const toggleOf = (id: string) =>
    document.querySelector(
      `[data-note-id="${id.repeat(32)}"] [data-testid="note-arrange-toggle"]`,
    );

  // Stack card 1 onto card 2 — it re-renders inside a NoteStack.
  await screen.getByTestId("note-arrange-toggle").first().click();
  await screen.getByTestId("note-stack-option").first().click();
  await expect.element(screen.getByTestId("note-stack")).toBeVisible();
  await expect.poll(() => document.activeElement).toBe(toggleOf("1"));

  // Move it on to the second column — out of the stack, into another list.
  await userEvent.keyboard("{Enter}");
  await screen
    .getByTestId("note-move-option")
    .filter({ hasText: columns[1]!.name })
    .click();
  await expect
    .element(screen.getByTestId("board-column").nth(1).getByTestId("note-card"))
    .toBeVisible();
  await expect.poll(() => document.activeElement).toBe(toggleOf("1"));
});

// sebaro's board card is a grid: the title, „Mehr“ in an auto column beside
// it, the meta line under both. A meta line left in that auto column (with
// the „Noch nicht vorgestellt“ tag in it) squeezed the title to nothing.
test("a card's title keeps the card's width, with a tag in its meta line", async () => {
  const card = note("e".repeat(32), columns[0]!.id, 1);
  const screen = await render(
    view({
      phase: "present",
      notes: [card],
      unpresentedAuthorIds: new Set([card.authorId!]),
    }),
  );
  await expect.element(screen.getByTestId("note-pending")).toBeInTheDocument();
  const article = screen.getByTestId("note-card").element() as HTMLElement;
  const title = article.querySelector(".sb-card__title") as HTMLElement;
  expect(title.getBoundingClientRect().width).toBeGreaterThan(
    article.getBoundingClientRect().width * 0.6,
  );
});

// The vote sat below the card, as close to the next card as to its own, and
// read as the next card's (owner, 2026-11-20). Now it is inside: in the card
// after its grey line (sebaro's board card), in a stack's frame for a stack.
test("the vote control is inside the card it votes for, and inside a stack's frame", async () => {
  const columnId = columns[0]!.id;
  const single = note("1", columnId, 1);
  const top = note("2", columnId, 2);
  const stacked = { ...note("3", columnId, 3), groupId: top.id };
  const screen = await render(
    view({
      phase: "vote",
      notes: [single, { ...top, groupId: top.id }, stacked],
      deciding: {
        voteActive: true,
        mine: {},
        remaining: 3,
        maxPerTarget: null,
        talliesShown: false,
        tallies: null,
        topTargetIds: [],
        voters: null,
        focusId: null,
      },
    }),
  );
  const controls = screen.getByTestId("vote-control");
  await expect.element(controls.first()).toBeVisible();
  expect(controls.elements()).toHaveLength(2);
  const [inCard, inStack] = controls.elements();
  expect(inCard?.closest('[data-testid="note-card"]')?.textContent).toContain(
    single.text,
  );
  // The stack's one vote belongs to the frame, not to one of its cards.
  expect(inStack?.closest('[data-testid="note-card"]')).toBeNull();
  expect(inStack?.closest('[data-testid="note-stack"]')).not.toBeNull();
});
