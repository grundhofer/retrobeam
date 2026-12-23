// SPDX-FileCopyrightText: 2026 Sebastian Grundhöfer
// SPDX-License-Identifier: AGPL-3.0-or-later

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import {
  canTransition,
  enabledPhases,
  nextPhase,
  previousPhase,
  type Phase,
  type PhasePlan,
} from "@retrobeam/shared";
import { useConnection } from "../lib/connection.js";
import type { RoundProgress } from "../lib/roundProgress.js";
import { useDoneLight } from "../lib/useDoneLight.js";
import { Steps } from "../sebaro/react/Steps.js";
import { ContinueDialog } from "./ContinueDialog.js";
import { Icon } from "./Icon.js";

export interface PhaseStepperProps {
  phase: Phase;
  phasePlan: PhasePlan;
  isAdmin: boolean;
  /** Where the bottom block goes: the end of the board's view. */
  actionSlot?: HTMLElement | null;
  /** How far the room is, in the phases that wait for everyone. While others
   *  are still at it the light stays calm and moving on asks first. */
  progress?: RoundProgress | null;
  youId?: string | null;
}

// The always-visible answer to "where are we in the retro?" — plus the one
// big button the facilitator drives the session with (product spec §12).
export function PhaseStepper({
  phase,
  phasePlan,
  isAdmin,
  actionSlot = null,
  progress = null,
  youId = null,
}: PhaseStepperProps) {
  const { t } = useTranslation();
  const { send } = useConnection();
  const sequence = enabledPhases(phasePlan);
  const currentIndex = sequence.indexOf(phase);
  // Offer only steps the server's own transition table would accept, so the UI
  // cannot present a control that is guaranteed to be rejected (a rejection
  // also costs a full resync). From "done" the way back is one step, which
  // reopens the retro.
  const step0 = nextPhase(phase, phasePlan);
  const back0 = previousPhase(phase, phasePlan);
  const next =
    step0 !== null && canTransition(phase, step0, phasePlan) ? step0 : null;
  const previous =
    back0 !== null && canTransition(phase, back0, phasePlan) ? back0 : null;

  // A phase step is a round trip: the target is derived from the phase we
  // currently believe we are in. A second click before `phase.changed` lands
  // would re-derive the SAME target, which the server rejects as an illegal
  // self-transition (and the rejection costs a full resync) — so the room
  // silently misses a step. Lock the controls until the server confirms.
  const [pending, setPending] = useState<Phase | null>(null);
  const lastPhase = useRef(phase);
  useEffect(() => {
    if (lastPhase.current !== phase) {
      lastPhase.current = phase;
      setPending(null);
    }
  }, [phase]);
  // Release valve: a refused step (or a dropped socket) never produces a
  // phase.changed, and the facilitator must not be left with dead controls.
  useEffect(() => {
    if (pending === null) return;
    const timeout = setTimeout(() => setPending(null), 4000);
    return () => clearTimeout(timeout);
  }, [pending]);

  // Whoever moves on is done: only the others keep the room waiting.
  const waitingFor = (progress?.open ?? []).filter((p) => p.id !== youId);
  // Asked in one phase, the question is gone in the next, whoever moved on.
  const [askedIn, setAskedIn] = useState<Phase | null>(null);
  const moved = useDoneLight(phase, true);

  function step(target: Phase) {
    setAskedIn(null);
    if (pending !== null) return;
    setPending(target);
    send({ type: "admin.phase.set", phase: target });
  }

  const withSlot = (action: ReactNode) =>
    actionSlot ? (
      createPortal(action, actionSlot)
    ) : (
      <div className="sb-bottom-block">
        <div className="sb-primary-action-bar">{action}</div>
      </div>
    );

  return (
    <>
      <div className="flex flex-wrap items-start gap-3">
        <div data-testid="phase-steps" className="min-w-0 flex-[1_1_24rem]">
          <Steps
            words={sequence.map((step) => t(`phase.${step}`))}
            current={currentIndex}
            stepOf={t("phase.stepOf", {
              current: currentIndex + 1,
              total: sequence.length,
            })}
            doneWord={t("phase.doneWord")}
          />
        </div>
        {isAdmin && previous !== null ? (
          // as tall as the steps, so its words stand on their line
          <div className="flex min-h-11 items-center">
            <button
              type="button"
              data-testid="phase-back"
              disabled={pending !== null}
              onClick={() => step(previous)}
              className="sb-text-action sb-text-action--compact"
            >
              <Icon name="arrow-left" size={20} />
              {t(`phase.${previous}`)}
            </button>
          </div>
        ) : null}
      </div>
      {/* The facilitator's primary action is the phase change (F5), in the
          board's action zone (ActionZone), or in a bottom block of its own
          when there is no slot (a test). Finishing too: it is the natural next
          step and can be taken back from the results (owner, 2026-11-07,
          replacing F5b's danger action and dialog). */}
      {isAdmin && next !== null
        ? withSlot(
            <button
              type="button"
              data-testid="phase-next"
              data-sb-light={
                moved ? "done" : waitingFor.length > 0 ? "calm" : undefined
              }
              disabled={pending !== null}
              onClick={() =>
                waitingFor.length > 0 ? setAskedIn(phase) : step(next)
              }
              className="sb-primary-action"
            >
              {phase === "lobby"
                ? t("phase.startRetro")
                : next === "done"
                  ? t("phase.finish")
                  : `${t("phase.next")}: ${t(`phase.${next}`)}`}
            </button>,
          )
        : null}
      {isAdmin && next !== null && progress !== null ? (
        <ContinueDialog
          kind={progress.kind}
          open={askedIn === phase ? waitingFor : []}
          onContinue={() => step(next)}
          onClose={() => setAskedIn(null)}
        />
      ) : null}
    </>
  );
}
