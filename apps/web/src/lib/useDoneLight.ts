// SPDX-FileCopyrightText: 2026 Sebastian Grundhöfer
// SPDX-License-Identifier: AGPL-3.0-or-later

import { useEffect, useRef, useState } from "react";

// sebaro's --sb-x-sebaro-light-done-dwell
const DWELL_MS = 1200;

/** True for a moment after `key` has changed to something that counts as a
 *  success: the main action then shines with the strongest light. */
export function useDoneLight(key: string | boolean, success: boolean): boolean {
  const [lit, setLit] = useState(false);
  const last = useRef(key);
  useEffect(() => {
    if (last.current === key) return;
    last.current = key;
    setLit(success);
    const timeout = setTimeout(() => setLit(false), DWELL_MS);
    return () => clearTimeout(timeout);
  }, [key, success]);
  return lit;
}
