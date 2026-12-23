// SPDX-FileCopyrightText: 2026 Sebastian Grundhöfer
// SPDX-License-Identifier: AGPL-3.0-or-later

import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  actionTextSchema,
  generateHexId,
  type Action,
  type Participant,
} from "@retrobeam/shared";
import { useConnection } from "../lib/connection.js";
import { ENTRY, useDelete } from "../lib/useDelete.js";
import { useMissingField } from "../lib/useMissingField.js";
import { Icon } from "./Icon.js";

export interface ActionsPanelProps {
  actions: Action[];
  roster: Participant[];
  you: Participant;
  readOnly: boolean;
}

// Action items: the retro's lasting output. First-class objects, not notes —
// captured while discussing, each with an owner.
export function ActionsPanel({
  actions,
  roster,
  you,
  readOnly,
}: ActionsPanelProps) {
  const { t } = useTranslation();
  const { mutate } = useConnection();
  const remove = useDelete();
  const [text, setText] = useState("");
  const [ownerId, setOwnerId] = useState<string>(you.id);
  // "Add" stays pressable on an empty field and says at the field what is
  // missing (sebaro STA-03), like the create and join forms.
  const textField = useMissingField();
  const id = useId();

  function add(event: React.FormEvent) {
    event.preventDefault();
    const parsed = actionTextSchema.safeParse(text);
    if (!parsed.success) {
      textField.report();
      return;
    }
    const actionId = generateHexId();
    const owner = ownerId === "" ? null : ownerId;
    mutate(
      {
        type: "action.create",
        opId: generateHexId(),
        actionId,
        text: parsed.data,
        ownerId: owner,
      },
      {
        type: "action.created",
        seq: 0,
        action: {
          id: actionId,
          text: parsed.data,
          ownerId: owner,
          status: "open",
          carriedFrom: null,
        },
      },
    );
    setText("");
  }

  function update(
    action: Action,
    patch: Partial<Pick<Action, "ownerId" | "status">>,
  ) {
    mutate(
      {
        type: "action.update",
        opId: generateHexId(),
        actionId: action.id,
        ...(patch.ownerId !== undefined ? { ownerId: patch.ownerId } : {}),
        ...(patch.status !== undefined ? { status: patch.status } : {}),
      },
      { type: "action.updated", seq: 0, action: { ...action, ...patch } },
    );
  }

  // sebaro (plan stage 5f): a section of the side column, the form with
  // labelled fields — the item's words, „Verantwortlich (optional)“ with
  // „Keine“ — and „Hinzufügen“ never locked, saying at the field what is
  // missing; the items as list rows with their check, the owner by name
  // only (F6), and deleting at once with „Rückgängig“.
  return (
    <aside
      data-testid="actions-panel"
      className="sb-stack w-80 shrink-0"
      aria-labelledby={`${id}-title`}
    >
      <h2 id={`${id}-title`} className="sb-section__title">
        {t("action.title")}
      </h2>

      {!readOnly ? (
        <form
          onSubmit={add}
          data-sb-action-area="action-items"
          className="sb-stack"
        >
          <div className="sb-field">
            <label
              className="sb-field__label"
              htmlFor={textField.fieldProps.id}
            >
              {t("action.label")}
            </label>
            <div className="sb-field__control">
              <input
                {...textField.fieldProps}
                value={text}
                data-sb-private=""
                data-testid="action-input"
                onChange={(event) => {
                  setText(event.target.value);
                  textField.typed(event.target.value);
                }}
                maxLength={300}
              />
            </div>
            {textField.missing ? (
              <p className="sb-field__error" id={textField.messageId}>
                <Icon name="error--filled-16" size={16} />
                {t("action.textMissing")}
              </p>
            ) : null}
            <p role="status" className="sb-visually-hidden">
              {textField.spoken ? t("action.textMissing") : ""}
            </p>
          </div>
          <div className="sb-field">
            <label htmlFor={`${id}-owner`} className="sb-field__label">
              {t("action.owner")} {t("form.optional")}
            </label>
            <div className="sb-field__control sb-select">
              <select
                id={`${id}-owner`}
                data-sb-private=""
                value={ownerId}
                data-testid="action-owner"
                onChange={(event) => setOwnerId(event.target.value)}
              >
                <option value="">{t("action.ownerNone")}</option>
                {roster.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <Icon name="chevron-down" />
            </div>
          </div>
          <p>
            <button
              type="submit"
              data-testid="action-add"
              className="sb-secondary-action"
            >
              <Icon name="plus" size={20} />
              {t("action.add")}
            </button>
          </p>
        </form>
      ) : null}

      {actions.length === 0 ? (
        <p className="sb-field__help">{t("action.empty")}</p>
      ) : (
        // on the panel's own edge, as its form; inline, sebaro has no layer
        <ul className="sb-list" style={{ marginInline: 0 }}>
          {actions.map((action) => {
            const owner =
              action.ownerId === null
                ? null
                : roster.find((p) => p.id === action.ownerId);
            const done = action.status === "done";
            return (
              <li
                key={action.id}
                data-testid="action-item"
                {...{ [ENTRY]: action.id }}
                className={
                  done ? "sb-list-row sb-list-row--done" : "sb-list-row"
                }
              >
                <span className="sb-list-row__lead">
                  <label className="sb-checkbox">
                    <input
                      type="checkbox"
                      checked={done}
                      disabled={readOnly}
                      onChange={() =>
                        update(action, { status: done ? "open" : "done" })
                      }
                      aria-label={t("action.toggle")}
                    />
                  </label>
                </span>
                <div className="sb-list-row__main">
                  <p
                    className="sb-list-row__title break-words"
                    data-sb-private=""
                  >
                    {done ? (
                      <span className="sb-visually-hidden">
                        {t("lobby.carried.done")}:{" "}
                      </span>
                    ) : null}
                    {action.text}
                  </p>
                  {owner ? (
                    <p className="sb-list-row__meta" data-sb-private="">
                      {owner.name}
                    </p>
                  ) : null}
                  {/* Carried in by a follow-up retro: the previous board's
                      name, so the room can tell last time's promises from
                      today's. */}
                  {action.carriedFrom !== null ? (
                    <p
                      data-testid="action-carried"
                      className="sb-list-row__meta"
                      data-sb-private=""
                    >
                      {t("action.carriedFrom", { name: action.carriedFrom })}
                    </p>
                  ) : null}
                </div>
                {!readOnly ? (
                  <span className="sb-list-row__trail">
                    <button
                      type="button"
                      aria-label={t("action.delete")}
                      onClick={() => remove("action", action.id)}
                      className="sb-icon-button"
                    >
                      <Icon name="trash" />
                    </button>
                  </span>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </aside>
  );
}
