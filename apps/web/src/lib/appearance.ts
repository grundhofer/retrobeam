// SPDX-FileCopyrightText: 2026 Sebastian Grundhöfer
// SPDX-License-Identifier: AGPL-3.0-or-later

import { useSyncExternalStore } from "react";

// The choices about how RetroBeam looks and moves, with sebaro's keys and
// root attributes, which theme-init.js applies before the first paint. The
// board's More menu and its settings view show the same stored choice. On the
// website's header theme-button.js writes „Hell oder Dunkel“, with the same
// storage and the same event.

export type ThemeChoice = "system" | "light" | "dark";

/** The three choices in their order, each with its word's i18n key. */
export const THEME_CHOICES = [
  { choice: "system", label: "settings.themeSystem" },
  { choice: "light", label: "settings.themeLight" },
  { choice: "dark", label: "settings.themeDark" },
] as const;

const root = () => document.documentElement;

function subscribe(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(root(), {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}

function themeNow(): ThemeChoice {
  const theme = root().dataset.theme;
  return theme === "light" || theme === "dark" ? theme : "system";
}

export function useThemeChoice(): ThemeChoice {
  return useSyncExternalStore(subscribe, themeNow, () => "system");
}

// Only what differs from the standard is stored; `null` removes the entry.
function store(key: string, value: string | null): void {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // storage refused (a private window): the choice still applies now
  }
}

export function setThemeChoice(choice: ThemeChoice): void {
  store("sb-theme", choice === "system" ? null : choice);
  if (choice === "system") delete root().dataset.theme;
  else root().dataset.theme = choice;
  document.dispatchEvent(
    new CustomEvent("sb-theme-change", { detail: { theme: choice } }),
  );
}

/** A switch of the settings view that theme-init.js reads from storage and
 *  sebaro.css from the root: `stored` and `value` stand only while it departs
 *  from the standard. */
interface RootSwitch {
  key: string;
  stored: string;
  attribute: "sbMotion" | "sbLight" | "sbHand";
  value: string;
}
export const MOTION_REDUCED: RootSwitch = {
  key: "sb-motion",
  stored: "reduce",
  attribute: "sbMotion",
  value: "reduce",
};
export const LIGHT_OFF: RootSwitch = {
  key: "sb-light",
  stored: "off",
  attribute: "sbLight",
  value: "off",
};
export const LEFT_HAND: RootSwitch = {
  key: "sb-left-hand",
  stored: "true",
  attribute: "sbHand",
  value: "left",
};

export const isOn = ({ attribute, value }: RootSwitch): boolean =>
  root().dataset[attribute] === value;

export function setOn(choice: RootSwitch, on: boolean): void {
  store(choice.key, on ? choice.stored : null);
  if (on) root().dataset[choice.attribute] = choice.value;
  else delete root().dataset[choice.attribute];
}
