// SPDX-FileCopyrightText: 2026 Sebastian Grundhöfer
// SPDX-License-Identifier: AGPL-3.0-or-later

import { useId, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import {
  CURSORS_ACTIVATABLE,
  layoutModes,
  type LayoutMode,
  type Phase,
} from "@retrobeam/shared";
import { setLanguage } from "../i18n.js";
import {
  isOn,
  LEFT_HAND,
  LIGHT_OFF,
  MOTION_REDUCED,
  setOn,
  setThemeChoice,
  THEME_CHOICES,
  useThemeChoice,
} from "../lib/appearance.js";
import { useConnection } from "../lib/connection.js";
import { LEGAL_PATHS } from "../lib/legalPaths.js";
import {
  playTimerSound,
  setTimerSoundEnabled,
  timerSoundEnabled,
} from "../lib/timerSound.js";
import { Icon } from "./Icon.js";
import { SwitchField } from "./SwitchField.js";

// The board's settings view (sebaro parts/settings-view): a view of the app's
// own shell, not a dialog. A heading over each group, its controls in one
// tile: what each person sets for this browser, what the facilitator sets for
// the board, and where the data is. Every choice applies at once, so there is
// no action zone and no primary action. The head's „Mehr“ leads here; „Zurück
// zum Board“ above the heading leads back.
export function BoardSettings({
  isAdmin,
  gifsEnabled,
  cursorsEnabled,
  voterNamesEnabled,
  anonymous,
  phase,
  layout,
  retentionAt,
  boardPath,
}: {
  isAdmin: boolean;
  gifsEnabled: boolean;
  cursorsEnabled: boolean;
  voterNamesEnabled: boolean;
  anonymous: boolean;
  phase: Phase;
  layout: LayoutMode;
  retentionAt: number | null;
  /** The board, which „Zurück zum Board“ leads back to. */
  boardPath: string;
}) {
  const { t, i18n } = useTranslation();
  const { send } = useConnection();
  const language = i18n.language.startsWith("de") ? "de" : "en";
  const languageName = useId();
  const themeName = useId();
  const theme = useThemeChoice();
  const layoutName = useId();
  // §6.1 c: never on an anonymous board, and once voting has started it can
  // only be switched off — the lock is one-way, exactly like the server's.
  const voterNamesBlocked =
    anonymous || (voterNamesLocked(phase) && !voterNamesEnabled);
  const [timerSound, setTimerSound] = useState(timerSoundEnabled);

  return (
    <div data-testid="board-settings" className="sb-container sb-section">
      {/* One column at the reading measure, so a switch stays near its
          label on a wide screen. */}
      <div className="sb-stack sb-stack--group max-w-(--sb-size-measure-prose)">
        <div>
          <Link
            to={boardPath}
            className="sb-text-action"
            data-testid="settings-back"
          >
            <Icon name="arrow-left" size={20} />
            {t("settings.back")}
          </Link>
        </div>
        <h1>{t("settings.title")}</h1>
        <Group title={t("settings.groupYou")}>
          <fieldset className="sb-choice-row">
            <legend>{t("site.language")}</legend>
            <div className="sb-choice-row__options">
              {(["de", "en"] as const).map((lang) => (
                <label key={lang} className="sb-radio">
                  <input
                    type="radio"
                    name={languageName}
                    value={lang}
                    checked={language === lang}
                    onChange={() => setLanguage(lang)}
                  />
                  <span lang={lang}>{t(`settings.languageName.${lang}`)}</span>
                </label>
              ))}
            </div>
          </fieldset>
          {/* The same stored choice as in the head's „Mehr“. */}
          <fieldset className="sb-choice-row" data-testid="theme-choice">
            <legend>{t("site.theme")}</legend>
            <div className="sb-choice-row__options">
              {THEME_CHOICES.map(({ choice, label }) => (
                <label key={choice} className="sb-radio">
                  <input
                    type="radio"
                    name={themeName}
                    value={choice}
                    checked={theme === choice}
                    onChange={() => setThemeChoice(choice)}
                    data-testid={`theme-${choice}`}
                  />
                  <span>{t(label)}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <RootSwitchField
            choice={LIGHT_OFF}
            inverted
            label={t("settings.light")}
            help={t("settings.lightHelp")}
            testId="light-toggle"
          />
          <RootSwitchField
            choice={LEFT_HAND}
            label={t("settings.leftHand")}
            help={t("settings.leftHandHelp")}
            testId="left-hand-toggle"
          />
          <RootSwitchField
            choice={MOTION_REDUCED}
            label={t("settings.motion")}
            help={t("settings.motionHelp")}
            testId="motion-toggle"
          />
          {/* The timer sound (owner, 2026-11-20): off unless chosen.
              Switching it on is a click, the one moment the browser lets
              audio start, so it plays once there: the person hears what to
              listen for, and the audio is ready. */}
          <SwitchField
            label={t("settings.timerSound")}
            checked={timerSound}
            help={t("settings.timerSoundHelp")}
            testId="timer-sound-toggle"
            onChange={(enabled) => {
              setTimerSound(enabled);
              setTimerSoundEnabled(enabled);
              if (enabled) playTimerSound();
            }}
          />
        </Group>

        {isAdmin ? (
          <Group title={t("settings.groupBoard")}>
            <SwitchField
              label={t("menu.gifsEnabled")}
              checked={gifsEnabled}
              help={t("menu.gifsEnabledHelp")}
              testId="gifs-toggle"
              onChange={(enabled) => send({ type: "admin.gifs.set", enabled })}
            />
            {/* Disabled rather than hidden once voting has closed: the lock is
              part of the promise — nobody may be de-blinded in a round they
              already voted in — and a control that silently vanishes teaches
              nothing. The server refuses it either way. */}
            <SwitchField
              label={t("menu.voterNamesEnabled")}
              checked={voterNamesEnabled && !anonymous}
              disabled={voterNamesBlocked}
              help={
                anonymous
                  ? t("menu.voterNamesAnonymous")
                  : voterNamesBlocked
                    ? t("menu.voterNamesLocked")
                    : t("menu.voterNamesHelp")
              }
              testId="voter-names-toggle"
              onChange={(enabled) =>
                send({ type: "admin.voterNames.set", enabled })
              }
            />
            {/* Kept behind one emergency feature gate even though the 1 Hz
              client throttle and daily server budget normally make it safe.
              Refused by the server on an anonymous board, like voter names —
              disabled with the reason rather than hidden. */}
            {CURSORS_ACTIVATABLE ? (
              <SwitchField
                label={t("menu.cursorsEnabled")}
                checked={cursorsEnabled && !anonymous}
                disabled={anonymous}
                help={
                  anonymous ? t("menu.cursorsAnonymous") : t("menu.cursorsHelp")
                }
                testId="cursors-toggle"
                onChange={(enabled) =>
                  send({ type: "admin.cursors.set", enabled })
                }
              />
            ) : null}
            <fieldset className="sb-segmented">
              <legend>{t("menu.layout")}</legend>
              <div className="sb-segmented__options">
                {layoutModes.map((mode) => (
                  <label key={mode} className="sb-segmented__option">
                    <input
                      type="radio"
                      name={layoutName}
                      value={mode}
                      checked={layout === mode}
                      data-testid={`layout-${mode}`}
                      onChange={() =>
                        send({ type: "admin.layout.set", layout: mode })
                      }
                    />
                    <span className="sb-segmented__face">
                      <Icon name="check" size={16} />
                      {t(`menu.layoutMode.${mode}`)}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            {/* A switch, both ways (owner, 2026-11-07): kept boards may
                delete themselves again, a fresh 90 days from then. Its
                sentence says what happens now. */}
            <SwitchField
              label={t("menu.keepBoard")}
              checked={retentionAt === null}
              testId="keep-board"
              help={
                retentionAt === null
                  ? t("menu.retentionKept")
                  : t("menu.retentionNotice", {
                      date: formatDate(retentionAt),
                    })
              }
              onChange={(keep) =>
                send({
                  type: keep ? "admin.board.keep" : "admin.board.autoDelete",
                })
              }
            />
          </Group>
        ) : null}

        <Group title={t("settings.groupData")}>
          <p>{t("settings.dataDevice")}</p>
          <p>{t("settings.dataBoard")}</p>
          <p>
            <Link
              to={LEGAL_PATHS.privacy[language]}
              target="_blank"
              rel="noreferrer"
            >
              {t("legal.privacy")}
            </Link>
          </p>
        </Group>
      </div>
    </div>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="sb-stack">
      <h2 id={id} className="sb-list-header">
        {title}
      </h2>
      <div className="sb-card">
        <div className="sb-stack sb-stack--group">{children}</div>
      </div>
    </section>
  );
}

// „Licht am Hauptknopf“ is on by default and stored while it is off, hence
// `inverted`.
function RootSwitchField({
  choice,
  inverted = false,
  ...field
}: {
  choice: Parameters<typeof isOn>[0];
  inverted?: boolean;
  label: string;
  help: string;
  testId: string;
}) {
  const [checked, setChecked] = useState(() => isOn(choice) !== inverted);
  return (
    <SwitchField
      {...field}
      checked={checked}
      onChange={(on) => {
        setChecked(on);
        setOn(choice, on !== inverted);
      }}
    />
  );
}

// Once voting has started, the setting is frozen: turning names on afterwards
// would attribute dots that were cast under the blind promise, and nobody can
// take a dot back. The server draws the line at the first dot; the settings
// draw it one step earlier, at the vote phase itself, so the control never
// offers a click the server would refuse.
function voterNamesLocked(phase: Phase): boolean {
  return (
    phase === "vote" ||
    phase === "discuss" ||
    phase === "close" ||
    phase === "done"
  );
}

function formatDate(epochMs: number): string {
  return new Date(epochMs).toISOString().slice(0, 10);
}
