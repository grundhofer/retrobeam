// SPDX-FileCopyrightText: 2026 Sebastian Grundhöfer
// SPDX-License-Identifier: AGPL-3.0-or-later

import { afterEach, expect, test } from "vitest";
import { render } from "vitest-browser-react";
import {
  DEFAULT_PHASE_PLAN,
  type BoardConfig,
  type ClientCommand,
  type Note,
  type Participant,
  type ServerEvent,
} from "@retrobeam/shared";
import i18n from "../i18n.js";
import "../index.css";
import { ConnectionProvider } from "../lib/connection.js";
import { useBoardStore } from "../store/boardStore.js";
import { NoteCard } from "./NoteCard.js";
import { UndoToast } from "./UndoToast.js";

// The presenting round no longer hides other people's cards — the server sends
// a member only what the round has reached, and the speaker's cards are lifted
// out of that. So the distinction has to be visible on the card itself, and the
// e2e specs assert it by semantics rather than by a Tailwind class.
const anna: Participant = {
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

function note(authorId: string): Note {
  return {
    id: "c".repeat(32),
    columnId: "d".repeat(32),
    authorId,
    text: "Deploys are slow",
    order: 1,
    gifUrl: null,
    x: null,
    y: null,
    groupId: null,
    reactions: {},
  };
}

function view(props: {
  authorId: string;
  presenterId: string | null;
  unpresentedAuthorIds?: ReadonlySet<string> | null;
}) {
  const connection = {
    boardId: "a".repeat(32),
    send: (_command: ClientCommand) => {},
    mutate: (
      _command: ClientCommand,
      _optimistic: ServerEvent | ServerEvent[],
    ) => {},
  };
  return (
    <ConnectionProvider value={connection}>
      <NoteCard
        note={note(props.authorId)}
        roster={[anna, ben]}
        you={ben}
        phase="present"
        isAdmin={false}
        revealIndex={0}
        presenterId={props.presenterId}
        unpresentedAuthorIds={props.unpresentedAuthorIds ?? null}
        gifsEnabled={false}
        onDropNote={() => {}}
        onUngroup={() => {}}
      />
    </ConnectionProvider>
  );
}

test("the speaker's card is marked, the rest of the board is not", async () => {
  const spotlit = await render(
    view({ authorId: anna.id, presenterId: anna.id }),
  );
  await expect
    .element(spotlit.getByTestId("note-card"))
    .toHaveAttribute("data-presenting", "true");

  const other = await render(view({ authorId: ben.id, presenterId: anna.id }));
  expect(
    other
      .getByTestId("note-card")
      .elements()
      .at(-1)
      ?.getAttribute("data-presenting"),
  ).toBe(null);
});

// The card is sebaro's two-column board card (title and the handles' auto
// column). A picture or the reactions left in that auto column squeezed the
// title to a letter per line and stacked the reactions (owner, 2026-11-07).
test("a GIF and the reactions take the card's whole width", async () => {
  const connection = {
    boardId: "a".repeat(32),
    send: (_command: ClientCommand) => {},
    mutate: (
      _command: ClientCommand,
      _optimistic: ServerEvent | ServerEvent[],
    ) => {},
  };
  const screen = await render(
    <div className="sb-board" style={{ width: 280 }}>
      <ConnectionProvider value={connection}>
        <NoteCard
          note={{
            ...note(anna.id),
            text: "asdfsadfs",
            gifUrl:
              "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7",
          }}
          roster={[anna, ben]}
          you={ben}
          phase="discuss"
          isAdmin={false}
          revealIndex={0}
          presenterId={null}
          unpresentedAuthorIds={null}
          gifsEnabled={false}
          onDropNote={() => {}}
          onUngroup={() => {}}
        />
      </ConnectionProvider>
    </div>,
  );
  const card = screen.getByTestId("note-card").element();
  const width = card
    .querySelector(".sb-card__title")!
    .getBoundingClientRect().width;
  const img = card.querySelector("img")!;
  const reactions = card.querySelector(
    '[data-testid^="react-"]',
  )!.parentElement!;
  // the title keeps its width, and the picture and the reactions span the
  // whole card (both columns), so neither is narrower than the title
  expect(width).toBeGreaterThan(200);
  expect(img.getBoundingClientRect().width).toBeGreaterThanOrEqual(width);
  expect(reactions.getBoundingClientRect().width).toBeGreaterThanOrEqual(width);
});

test("your own reaction is readable on its fill", async () => {
  const connection = {
    boardId: "a".repeat(32),
    send: (_command: ClientCommand) => {},
    mutate: (
      _command: ClientCommand,
      _optimistic: ServerEvent | ServerEvent[],
    ) => {},
  };
  const screen = await render(
    <ConnectionProvider value={connection}>
      <span data-testid="probe" className="text-on-place-fill" />
      <NoteCard
        note={{ ...note(anna.id), reactions: { "👍": [ben.id] } }}
        roster={[anna, ben]}
        you={ben}
        phase="discuss"
        isAdmin={false}
        revealIndex={0}
        presenterId={null}
        unpresentedAuthorIds={null}
        gifsEnabled={false}
        onDropNote={() => {}}
        onUngroup={() => {}}
      />
    </ConnectionProvider>,
  );
  const mine = screen.getByTestId("react-👍");
  await expect.element(mine).toHaveAttribute("aria-pressed", "true");
  expect(getComputedStyle(mine.element()).color).toBe(
    getComputedStyle(screen.getByTestId("probe").element()).color,
  );
});

test("a card the room has not been shown is marked as pending", async () => {
  const pending = await render(
    view({
      authorId: anna.id,
      presenterId: null,
      unpresentedAuthorIds: new Set([anna.id]),
    }),
  );
  await expect
    .element(pending.getByTestId("note-card"))
    .toHaveAttribute("data-pending", "true");
  // Said in words with its glyph, not by a dashed edge alone.
  await expect
    .element(pending.getByTestId("note-pending"))
    .toHaveTextContent(/not presented yet|noch nicht vorgestellt/i);

  const shown = await render(
    view({
      authorId: anna.id,
      presenterId: null,
      unpresentedAuthorIds: new Set([ben.id]),
    }),
  );
  expect(
    shown
      .getByTestId("note-card")
      .elements()
      .at(-1)
      ?.getAttribute("data-pending"),
  ).toBe(null);
});

test("an anonymous board names nobody — not even you, on your own card", async () => {
  // Your own card is the one copy the server still sends with an author, and a
  // shared screen would otherwise show the room exactly which cards are yours.
  const named = await render(view({ authorId: ben.id, presenterId: null }));
  await expect.element(named.getByTestId("note-card")).toHaveTextContent("Ben");

  const config: BoardConfig = {
    anonymous: true,
    phasePlan: DEFAULT_PHASE_PLAN,
    votesPerPerson: 3,
    maxPerTarget: null,
    topN: 3,
    gifsEnabled: false,
    pickerStyle: "wheel",
    layout: "columns",
    cursorsEnabled: false,
    voterNamesEnabled: false,
    focusMode: false,
  };
  useBoardStore.setState((store) => ({ state: { ...store.state, config } }));
  try {
    const anonymous = await render(
      view({ authorId: ben.id, presenterId: null }),
    );
    const card = anonymous.getByTestId("note-card").elements().at(-1);
    expect(card?.textContent).toContain("Deploys are slow");
    expect(card?.textContent).not.toContain("Ben");
    // Nor by colour: no author, no ring (owner, 2026-11-20).
    expect(card?.querySelector("[data-sb-person]")).toBeNull();
  } finally {
    useBoardStore.getState().reset();
  }
});

// Editing a card is where a GIF gets added, swapped or dropped after the fact.
// The note.update contract: gifUrl omitted keeps the stored one, null clears
// it, a URL replaces it.
const GIF_A = "https://static.klipy.com/a.gif";
const GIF_B = "https://static.klipy.com/b.gif";

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

function editView(gifUrl: string | null, sent: ClientCommand[]) {
  const connection = {
    boardId: "a".repeat(32),
    send: () => {},
    mutate: (command: ClientCommand) => {
      sent.push(command);
    },
  };
  return (
    <ConnectionProvider value={connection}>
      <NoteCard
        note={{ ...note(ben.id), gifUrl }}
        roster={[anna, ben]}
        you={ben}
        phase="write"
        isAdmin={false}
        revealIndex={0}
        presenterId={null}
        gifsEnabled
        onDropNote={() => {}}
        onUngroup={() => {}}
      />
    </ConnectionProvider>
  );
}

test("editing a card can add a GIF it was written without", async () => {
  globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
    if (!String(input).includes("/gifs/search"))
      return realFetch(input as RequestInfo, init);
    return Promise.resolve(
      new Response(
        JSON.stringify({
          configured: true,
          gifs: [
            {
              id: "1",
              url: GIF_B,
              previewUrl: GIF_B,
              width: 200,
              height: 100,
            },
          ],
        }),
        { status: 200, headers: { "content-type": "application/json" } },
      ),
    );
  }) as typeof fetch;
  const sent: ClientCommand[] = [];
  const screen = await render(editView(null, sent));

  await screen.getByTestId("note-edit").click();
  await screen.getByTestId("note-edit-gif").click();
  await screen.getByTestId("gif-search").fill("ship it");
  await screen.getByTestId("gif-result").click();
  await screen.getByRole("button", { name: /^(save|sichern)$/i }).click();

  expect(sent).toEqual([
    expect.objectContaining({
      type: "note.update",
      text: "Deploys are slow",
      gifUrl: GIF_B,
    }),
  ]);
});

test("editing a card can drop its GIF, and never adds one to an emptied text", async () => {
  const sent: ClientCommand[] = [];
  const screen = await render(editView(GIF_A, sent));

  await screen.getByTestId("note-edit").click();
  // The existing GIF has to go before another can be picked.
  expect(screen.getByTestId("note-edit-gif").elements()).toHaveLength(0);
  await screen.getByTestId("note-edit-gif-remove").click();
  await expect.element(screen.getByTestId("note-edit-gif")).toBeInTheDocument();
  // No text, no GIF — the same rule as the composer.
  await screen.getByRole("textbox").fill("");
  await expect
    .element(screen.getByTestId("note-edit-gif"))
    .not.toBeInTheDocument();
  await screen.getByRole("textbox").fill("Deploys are slow");
  await screen.getByRole("button", { name: /^(save|sichern)$/i }).click();

  expect(sent).toEqual([
    expect.objectContaining({ type: "note.update", gifUrl: null }),
  ]);
});

test("a text-only edit leaves the stored GIF alone", async () => {
  const sent: ClientCommand[] = [];
  const screen = await render(editView(GIF_A, sent));

  await screen.getByTestId("note-edit").click();
  await screen.getByRole("textbox").fill("Deploys are painfully slow");
  await screen.getByRole("button", { name: /^(save|sichern)$/i }).click();

  expect(sent).toHaveLength(1);
  // Omitted, not re-sent: a board whose GIFs were switched off since would
  // otherwise have the server drop it.
  expect(sent[0]).not.toHaveProperty("gifUrl");
  expect(sent[0]).toMatchObject({ text: "Deploys are painfully slow" });
});

// sebaro v5 (parts/destructive-action): one entry goes at once, „Rückgängig“
// brings it back; a second deletion joins the message, the newest back first.
test("a card is deleted at once from its „More“, and „Rückgängig“ asks for it back", async () => {
  const sent: ClientCommand[] = [];
  const screen = await render(
    <>
      {editView(null, sent)}
      <UndoToast />
    </>,
  );
  await screen.getByTestId("note-menu").click();
  await screen.getByTestId("note-delete").click();
  expect(sent).toEqual([expect.objectContaining({ type: "note.delete" })]);
  const toast = screen.getByRole("status").filter({ hasText: /./ });
  await expect.element(toast).toHaveTextContent(i18n.t("undo.note"));

  await screen.getByTestId("note-menu").click();
  await screen.getByTestId("note-delete").click();
  await expect
    .element(toast)
    .toHaveTextContent(i18n.t("undo.many", { count: 2 }));
  await screen.getByRole("button", { name: i18n.t("undo.word") }).click();
  expect(sent.map((command) => command.type)).toEqual([
    "note.delete",
    "note.delete",
    "delete.undo",
    "delete.undo",
  ]);
  expect(useBoardStore.getState().deleted).toBeNull();
});

// The speaker's cards carry sebaro's place mark (aria-current), so a screen
// reader hears it too, not only the sighted room.
test("the speaker's card is the current one", async () => {
  const screen = await render(
    view({ authorId: anna.id, presenterId: anna.id }),
  );
  await expect
    .element(screen.getByTestId("note-card"))
    .toHaveAttribute("aria-current", "true");
});

// The group phase (owner, 2026-11-20): everyone may stack any card, as in the
// presenting round; once voting starts the topics hold still.
test("in the group phase anyone can stack a card; in the vote nobody can", async () => {
  const other: Note = { ...note(anna.id), id: "e".repeat(32), text: "CI" };
  const connection = {
    boardId: "a".repeat(32),
    send: (_command: ClientCommand) => {},
    mutate: (
      _command: ClientCommand,
      _optimistic: ServerEvent | ServerEvent[],
    ) => {},
  };
  const card = (phase: "group" | "vote") => (
    <ConnectionProvider value={connection}>
      <NoteCard
        note={note(anna.id)}
        roster={[anna, ben]}
        you={ben}
        phase={phase}
        isAdmin={false}
        revealIndex={0}
        presenterId={null}
        unpresentedAuthorIds={null}
        gifsEnabled={false}
        onDropNote={() => {}}
        onUngroup={() => {}}
        stackCandidates={[other]}
      />
    </ConnectionProvider>
  );
  const grouping = await render(card("group"));
  await grouping.getByTestId("note-arrange-toggle").click();
  await expect.element(grouping.getByTestId("note-stack-option")).toBeVisible();
  await grouping.unmount();

  const voting = await render(card("vote"));
  expect(voting.getByTestId("note-arrange-toggle").elements()).toHaveLength(0);
});

// The pencil sits on the card, not in „Mehr“ (owner, 2026-11-20): only on
// your own card, and only where it may be edited.
test("your own card has a pencil, and „Mehr“ no longer lists editing", async () => {
  const screen = await render(editView(null, []));
  await expect.element(screen.getByTestId("note-edit")).toBeVisible();
  await screen.getByTestId("note-menu").click();
  expect(
    screen.getByRole("menuitem", { name: /edit|bearbeiten/i }).elements(),
  ).toHaveLength(0);
});

test("someone else's card has no pencil", async () => {
  const screen = await render(view({ authorId: anna.id, presenterId: null }));
  await expect.element(screen.getByTestId("note-card")).toBeVisible();
  expect(screen.getByTestId("note-edit").elements()).toHaveLength(0);
});

// 800 characters since 2026-11-20; from 80 % the field says what is left.
test("the edit field takes 800 characters and says what is left near the end", async () => {
  const screen = await render(editView(null, []));
  await screen.getByTestId("note-edit").click();
  const field = screen.getByRole("textbox");
  await expect.element(field).toHaveAttribute("maxlength", "800");
  await field.fill("x".repeat(639));
  expect(screen.getByTestId("note-length").elements()).toHaveLength(0);
  await field.fill("x".repeat(700));
  const hint = screen.getByTestId("note-length");
  await expect.element(hint).toHaveTextContent(/100/);
  await expect
    .element(field)
    .toHaveAttribute("aria-describedby", hint.element().id);
});

// A long name wraps on the card; it used to be cut to „Maximiliane-Sophie
// Oberbürger…“.
test("a long author name wraps instead of being cut", async () => {
  const long = { ...anna, name: "Maximiliane-Sophie Oberbürgermeister" };
  const connection = {
    boardId: "a".repeat(32),
    send: () => {},
    mutate: () => {},
  };
  const screen = await render(
    <div style={{ width: 200 }}>
      <ConnectionProvider value={connection}>
        <NoteCard
          note={note(long.id)}
          roster={[long, ben]}
          you={ben}
          phase="present"
          isAdmin={false}
          revealIndex={0}
          presenterId={null}
          gifsEnabled={false}
          onDropNote={() => {}}
          onUngroup={() => {}}
        />
      </ConnectionProvider>
    </div>,
  );
  const name = screen.getByText(long.name);
  await expect.element(name).toBeVisible();
  const element = name.element() as HTMLElement;
  expect(element.scrollWidth).toBeLessThanOrEqual(element.clientWidth);
  expect(getComputedStyle(element).textOverflow).not.toBe("ellipsis");
});
