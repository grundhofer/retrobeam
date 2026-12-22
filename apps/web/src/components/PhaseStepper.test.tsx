// SPDX-FileCopyrightText: 2026 Sebastian Grundhöfer
// SPDX-License-Identifier: AGPL-3.0-or-later

import { expect, test } from "vitest";
import { render } from "vitest-browser-react";
import { page } from "vitest/browser";
import {
  DEFAULT_PHASE_PLAN,
  type ClientCommand,
  type Participant,
  type ServerEvent,
} from "@retrobeam/shared";
import "../i18n.js";
import "../index.css";
import { ConnectionProvider } from "../lib/connection.js";
import type { RoundProgress } from "../lib/roundProgress.js";
import { PhaseStepper } from "./PhaseStepper.js";

// A phase step is a round trip and the target is derived from the phase we
// currently believe we are in. Two clicks before `phase.changed` lands would
// derive the SAME target twice; the server refuses the self-transition, the
// rejection costs a full resync, and the room silently misses a step. This is
// what made the m3 e2e spec flaky on a loaded machine.
function harness() {
  const sent: ClientCommand[] = [];
  const connection = {
    boardId: "a".repeat(32),
    send: (command: ClientCommand) => sent.push(command),
    mutate: (
      command: ClientCommand,
      _optimistic: ServerEvent | ServerEvent[],
    ) => sent.push(command),
  };
  const view = (
    phase: "write" | "present" | "discuss" | "close" | "done",
    progress: RoundProgress | null = null,
    youId: string | null = null,
  ) => (
    <ConnectionProvider value={connection}>
      <PhaseStepper
        phase={phase}
        phasePlan={DEFAULT_PHASE_PLAN}
        isAdmin
        progress={progress}
        youId={youId}
      />
    </ConnectionProvider>
  );
  return { sent, view };
}

test("a double click sends exactly one phase step", async () => {
  const { sent, view } = harness();
  const screen = await render(view("write"));

  const next = screen.getByTestId("phase-next");
  await next.click();
  expect(sent).toEqual([{ type: "admin.phase.set", phase: "present" }]);

  // The button is locked until the server confirms, so the second click cannot
  // re-send "present" (nor land on a stale target).
  await expect.element(next).toBeDisabled();
  await expect.element(screen.getByTestId("phase-back")).toBeDisabled();
  expect(sent).toHaveLength(1);
});

test("the controls unlock and retarget once the server confirms the phase", async () => {
  const { sent, view } = harness();
  const screen = await render(view("write"));

  await screen.getByTestId("phase-next").click();
  await expect.element(screen.getByTestId("phase-next")).toBeDisabled();

  await screen.rerender(view("present"));

  const next = screen.getByTestId("phase-next");
  await expect.element(next).toBeEnabled();
  await next.click();
  expect(sent).toEqual([
    { type: "admin.phase.set", phase: "present" },
    { type: "admin.phase.set", phase: "group" },
  ]);
});

test("the finished retro offers no step forward", async () => {
  const { sent } = harness();
  const screen = await render(
    <ConnectionProvider
      value={{
        boardId: "a".repeat(32),
        send: (c: ClientCommand) => sent.push(c),
        mutate: () => {},
      }}
    >
      <PhaseStepper phase="done" phasePlan={DEFAULT_PHASE_PLAN} isAdmin />
    </ConnectionProvider>,
  );

  // Nothing comes after "done"; the one way out is back (next test).
  expect(screen.getByTestId("phase-next").elements()).toHaveLength(0);
});

test("members get no phase controls at all", async () => {
  const { sent } = harness();
  const screen = await render(
    <ConnectionProvider
      value={{
        boardId: "a".repeat(32),
        send: (c: ClientCommand) => sent.push(c),
        mutate: () => {},
      }}
    >
      <PhaseStepper
        phase="write"
        phasePlan={DEFAULT_PHASE_PLAN}
        isAdmin={false}
      />
    </ConnectionProvider>,
  );

  expect(screen.getByTestId("phase-next").elements()).toHaveLength(0);
  expect(screen.getByTestId("phase-back").elements()).toHaveLength(0);
});

// On a phone there is no room for eight phases: sebaro's steps say
// „Phase 3 von 8“ and the name instead, within the width.
test("a phone gets the position and the phase's name within its width", async () => {
  const { view } = harness();
  await page.viewport(390, 844);
  const screen = await render(view("present"));

  const steps = screen.getByTestId("phase-steps");
  await expect.element(steps).toBeVisible();
  await expect.element(steps).toHaveTextContent(/Phase 3 (of|von) 8/);
  expect(steps.element().getBoundingClientRect().right).toBeLessThanOrEqual(
    390,
  );
  const items = steps.element().querySelectorAll("li");
  expect(items).toHaveLength(8);
  expect(
    steps.element().querySelector('[aria-current="step"]')?.textContent,
  ).toMatch(/present|vorstellen/i);
  // The controls are not squeezed out by it.
  await expect.element(screen.getByTestId("phase-next")).toBeVisible();
});

// While others are still at it the light stays calm, and moving on asks first
// (owner, 2026-12). Whoever moves on does not keep the room waiting.
test("with people still open the light is calm and moving on asks first", async () => {
  const { sent, view } = harness();
  const person = (id: string): Participant => ({
    id,
    name: id,
    tone: 1,
    role: "member",
    online: true,
  });
  const progress = (open: string[]): RoundProgress => ({
    kind: "ready",
    done: 3 - open.length,
    total: 3,
    open: open.map(person),
  });
  const screen = await render(view("write", progress(["Anna", "Ben"]), "Anna"));
  const next = screen.getByTestId("phase-next");
  await expect.element(next).toHaveAttribute("data-sb-light", "calm");

  await next.click();
  const dialog = screen.getByTestId("continue-dialog");
  await expect.element(dialog).toHaveTextContent(/Ben/);
  await expect.element(dialog).not.toHaveTextContent(/Anna/);
  // No main action in a dialog.
  expect(dialog.element().querySelector(".sb-primary-action")).toBeNull();
  await screen.getByTestId("continue-wait").click();
  expect(sent).toEqual([]);

  await next.click();
  await screen.getByTestId("continue-anyway").click();
  expect(sent).toEqual([{ type: "admin.phase.set", phase: "present" }]);
  await screen.unmount();

  // Only the facilitator is open: ready, and no question.
  const alone = await render(view("write", progress(["Anna"]), "Anna"));
  const ready = alone.getByTestId("phase-next");
  await expect.element(ready).not.toHaveAttribute("data-sb-light");
  await ready.click();
  expect(sent).toHaveLength(2);
});

// Finishing is the natural next step and can be taken back (owner,
// 2026-11-07, replacing F5b's danger action and dialog): the facilitator's
// primary action finishes at once, and the finished retro offers the step
// back to the closing phase.
test("finishing is the primary action and finishes at once", async () => {
  const { sent, view } = harness();
  const screen = await render(view("close"));

  const next = screen.getByTestId("phase-next");
  await expect.element(next).toHaveAccessibleName(/finish|beenden/i);
  await expect.element(next).toHaveClass(/sb-primary-action/);
  await next.click();
  expect(sent).toEqual([{ type: "admin.phase.set", phase: "done" }]);
});

test("a finished retro opens again one step back", async () => {
  const { sent, view } = harness();
  const screen = await render(view("done"));

  await expect
    .element(screen.getByTestId("phase-next"))
    .not.toBeInTheDocument();
  const back = screen.getByTestId("phase-back");
  await expect.element(back).toHaveAccessibleName(/close|abschluss/i);
  await back.click();
  expect(sent).toEqual([{ type: "admin.phase.set", phase: "close" }]);
});

test("every other step still goes in one click, from the bottom block", async () => {
  const { sent, view } = harness();
  const screen = await render(view("discuss"));
  const next = screen.getByTestId("phase-next");
  await expect.element(next).toHaveClass(/sb-primary-action/);
  expect(next.element().closest(".sb-bottom-block")).not.toBeNull();
  await next.click();
  expect(sent).toEqual([{ type: "admin.phase.set", phase: "close" }]);
});
