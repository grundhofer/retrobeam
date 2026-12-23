// SPDX-FileCopyrightText: 2026 Sebastian Grundhöfer
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { CSSProperties } from "react";
import { useTranslation } from "react-i18next";
import type { RoundProgress } from "../lib/roundProgress.js";

// „1 von 3 fertig“ over the board's one Spur, beside the main action: the
// only place in RetroBeam, besides its sign, with the app colour.
export function RoundSpur({ progress }: { progress: RoundProgress }) {
  const { t } = useTranslation();
  const { kind, done, total } = progress;
  return (
    <div
      data-sb-product="retrobeam"
      className="mb-2 flex flex-none items-center gap-3 sm:mb-0 sm:min-w-36 sm:flex-col sm:items-stretch sm:gap-1 sm:text-end"
    >
      <p
        role="status"
        data-testid="ready-count"
        className="flex-none text-body-strong whitespace-nowrap tabular-nums"
      >
        {t(kind === "ready" ? "ready.count" : "present.round.count", {
          done,
          total,
        })}
      </p>
      <div
        data-testid="round-spur"
        aria-hidden="true"
        className="sb-spur__line"
        style={
          {
            "--sb-value": total === 0 ? 0 : done / total,
            marginBlock: 0,
          } as CSSProperties
        }
      />
    </div>
  );
}
