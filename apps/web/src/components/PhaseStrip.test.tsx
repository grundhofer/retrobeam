// SPDX-FileCopyrightText: 2026 Sebastian Grundhöfer
// SPDX-License-Identifier: AGPL-3.0-or-later

import { afterEach, expect, test } from "vitest";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import {
  DEFAULT_PHASE_PLAN,
  type BoardConfig,
  type ClientCommand,
  type Participant,
  type ServerEvent,
} from "@retrobeam/shared";
import i18n from "../i18n.js";
import "../index.css";
import { ConnectionProvider } from "../lib/connection.js";
import { roundProgress, type RoundProgress } from "../lib/roundProgress.js";
import { useBoardStore } from "../store/boardStore.js";
import { FocusToggle } from "./FocusToggle.js";
import { RoundSpur } from "./RoundSpur.js";
import { RoundStatus } from "./RoundStatus.js";
import { VoteBar, VoteSettings } from "./VoteBar.js";

// The phase strip's parts in sebaro (plan stage 5c): the round's ready key and
// status (RoundStatus), the vote's
// sentence and set-up, and the focus switch. Checked by role, state and the
// words' numbers, not by the UI language.

const config: BoardConfig = {
  anonymous: false,
  phasePlan: DEFAULT_PHASE_PLAN,
  votesPerPerson: 3,
  maxPerTarget: null,
  topN: 3,
  gifsEnabled: true,
  pickerStyle: "wheel",
  layout: "columns",
  cursorsEnabled: false,
  voterNamesEnabled: false,
  focusMode: false,
};

function connected(sent: ClientCommand[], node: React.ReactNode) {
  const connection = {
    boardId: "a".repeat(32),
    send: (command: ClientCommand) => sent.push(command),
    mutate: (
      command: ClientCommand,
      _optimistic: ServerEvent | ServerEvent[],
    ) => sent.push(command),
  };
  return <ConnectionProvider value={connection}>{node}</ConnectionProvider>;
}

afterEach(() => useBoardStore.getState().reset());

const person = (id: string, online = true): Participant => ({
  id,
  name: id,
  tone: 1,
  role: "member",
  online,
});

test("ready: one key with a fixed label, its state pressed", async () => {
  const sent: ClientCommand[] = [];
  const roster = [person("a"), person("b"), person("c", false)];
  const screen = await render(
    connected(
      sent,
      <RoundStatus
        readyIds={["a"]}
        roster={roster}
        you={roster[0] as Participant}
      />,
    ),
  );
  const key = screen.getByTestId("ready-toggle");
  await expect.element(key).toHaveAttribute("aria-pressed", "true");
  await expect.element(key).toHaveAccessibleName(i18n.t("ready.imDone"));
  await key.click();
  expect(sent).toEqual([{ type: "ready.set", ready: false }]);
});

// The board's one Spur: how many are done, in words and as a line in the app
// colour. Online people only.
test("the Spur counts who is done among those online", async () => {
  const roster = [person("a"), person("b"), person("c", false)];
  const progress = roundProgress({
    phase: "write",
    roster,
    readyIds: ["a", "c"],
    picker: null,
    anonymous: false,
  });
  expect(progress?.open.map((p) => p.id)).toEqual(["b"]);
  const screen = await render(
    <RoundSpur progress={progress as RoundProgress} />,
  );
  await expect
    .element(screen.getByTestId("ready-count"))
    .toHaveTextContent(/1 \S+ 2/);
  const line = screen.getByTestId("round-spur").element() as HTMLElement;
  expect(line.style.getPropertyValue("--sb-value")).toBe("0.5");
});

// A draw still turning is passed as null by the page, an anonymous board
// counts nobody, and the other phases wait for nobody.
test("nobody is counted where nobody is waited for", () => {
  const roster = [person("a"), person("b")];
  const base = { roster, readyIds: [], picker: null, anonymous: false };
  const picker = {
    remaining: [],
    presented: ["a"],
    current: "b",
    excluded: [],
    revealed: [],
    revealedAll: false,
  };
  expect(roundProgress({ ...base, phase: "discuss" })).toBeNull();
  expect(roundProgress({ ...base, phase: "present" })).toBeNull();
  expect(
    roundProgress({ ...base, phase: "present", picker, anonymous: true }),
  ).toBeNull();
  expect(roundProgress({ ...base, phase: "present", picker })).toMatchObject({
    kind: "presented",
    done: 1,
    total: 2,
  });
});

// The round names who is still open, in full (owner, 2026-11-08, B2a): the
// thing initials could not say. The finished are counted; the whole list is
// one key away; offline people are not waited for.
test("the round names the people still open, and lists everyone on request", async () => {
  const roster = [
    person("Anna"),
    person("Ben"),
    person("Cara"),
    person("Dirk", false),
  ];
  const screen = await render(
    connected(
      [],
      <RoundStatus
        readyIds={["Ben"]}
        roster={roster}
        you={roster[0] as Participant}
      />,
    ),
  );
  const open = screen.getByTestId("round-open");
  await expect.element(open).toHaveTextContent(/Anna/);
  await expect.element(open).toHaveTextContent(/Cara/);
  await expect.element(open).not.toHaveTextContent(/Ben/);
  await expect.element(open).not.toHaveTextContent(/Dirk/);
  const all = screen.getByTestId("round-all");
  await expect.element(all).toHaveAttribute("aria-expanded", "false");
  await all.click();
  await expect.element(all).toHaveAttribute("aria-expanded", "true");
  expect(screen.getByTestId("round-person").elements()).toHaveLength(3);
});

test("the round says so when everyone is done", async () => {
  const roster = [person("Anna"), person("Ben")];
  const screen = await render(
    connected(
      [],
      <RoundStatus
        readyIds={["Anna", "Ben"]}
        roster={roster}
        you={roster[0] as Participant}
      />,
    ),
  );
  await expect.element(screen.getByTestId("round-all-done")).toBeVisible();
  expect(screen.getByTestId("round-open").elements()).toHaveLength(0);
});

test("votes: what is left is a sentence, the privacy line stands for everyone", async () => {
  useBoardStore.setState((store) => ({
    state: {
      ...store.state,
      votes: { ...store.state.votes, mine: { x: 1 } },
    },
  }));
  const member = await render(connected([], <VoteBar config={config} />));
  await expect
    .element(member.getByTestId("votes-remaining"))
    .toHaveTextContent(/2\D+3/);
  await expect.element(member.getByTestId("vote-privacy")).toBeVisible();
  // the set-up is the facilitator's, in the „Moderation“ group (VoteSettings)
  expect(member.getByTestId("vote-settings").elements()).toHaveLength(0);
  await member.unmount();

  useBoardStore.setState((store) => ({
    state: {
      ...store.state,
      votes: { ...store.state.votes, mine: { x: 2, y: 1 } },
    },
  }));
  const spent = await render(connected([], <VoteBar config={config} />));
  await expect
    .element(spent.getByTestId("votes-remaining"))
    .toHaveTextContent(
      i18n.t("vote.allGiven", { total: 3 }).replace(/\u00a0/g, " "),
    );
});

test("votes: the facilitator sets the vote up in a dialog, empty means no cap", async () => {
  const sent: ClientCommand[] = [];
  const screen = await render(
    connected(sent, <VoteSettings config={config} />),
  );
  await screen.getByTestId("vote-settings").click();
  const max = screen.getByLabelText(new RegExp(i18n.t("vote.maxPerTarget")));
  await expect.element(max).toHaveValue(null);
  await userEvent.fill(max, "12");
  await screen.getByTestId("vote-settings-apply").click();
  expect(sent).toEqual([
    {
      type: "admin.vote.config",
      votesPerPerson: 3,
      maxPerTarget: 10,
      topN: 3,
    },
  ]);
  await expect.element(screen.getByTestId("vote-settings")).toHaveFocus();
});

test("focus: a switch for the facilitator, a tag for everyone else", async () => {
  const sent: ClientCommand[] = [];
  const admin = await render(
    connected(sent, <FocusToggle focusMode={false} isAdmin />),
  );
  const toggle = admin.getByTestId("focus-mode-toggle");
  await expect.element(toggle).toHaveAttribute("role", "switch");
  await expect.element(toggle).toHaveAttribute("aria-checked", "false");
  await toggle.click();
  expect(sent).toEqual([{ type: "admin.focus.set", enabled: true }]);
  await admin.unmount();

  const member = await render(
    connected([], <FocusToggle focusMode isAdmin={false} />),
  );
  await expect.element(member.getByTestId("focus-mode-state")).toBeVisible();
  expect(member.getByRole("switch").elements()).toHaveLength(0);
});
