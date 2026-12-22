// SPDX-FileCopyrightText: 2026 Sebastian Grundhöfer
// SPDX-License-Identifier: AGPL-3.0-or-later

// Colour roles in apps/web/src, outside sebaro's own folder: surfaces are told
// apart by sebaro's surface roles, never by a status colour or a "-subtle"
// tint, which are for sebaro's own parts. So `bg-accent`, `bg-link`,
// `bg-success`/`-warning`/`-danger`/`-info` and any `*-subtle` class may not
// appear; `text-text-subtle` is sebaro's quiet text role and stays allowed.
// The app colour stands in the sign and in the one Spur only (sebaro v5), so
// `data-sb-product`, which brings it, may appear in RoundSpur.tsx alone.
//
//   node scripts/check-colour-roles.mjs   fail on any hit

import { readdirSync, readFileSync, statSync } from "node:fs";
import { basename, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SOURCES = join(ROOT, "apps/web/src");

export const PATTERN =
  /bg-(?:accent|link|success|warning|danger|info)|-subtle|data-sb-product/g;
export const ALLOWED = new Set(["text-text-subtle"]);
const SPUR = "RoundSpur.tsx";

// The class-like token around a match, to test it against ALLOWED.
function tokenAt(line, index) {
  const before = line.slice(0, index).match(/[\w:\-()[\]/.]*$/)?.[0] ?? "";
  const after = line.slice(index).match(/^[\w:\-()[\]/.]*/)?.[0] ?? "";
  return (before + after).replace(/^(?:[a-z0-9-]+:)*/, "");
}

export function scanText(text, file = "") {
  const hits = [];
  for (const [index, line] of text.split("\n").entries()) {
    // One hit per token: bg-success-subtle matches both parts of the pattern.
    const tokens = new Set(
      [...line.matchAll(PATTERN)].map((match) => tokenAt(line, match.index)),
    );
    for (const token of tokens)
      if (
        !ALLOWED.has(token) &&
        !(token === "data-sb-product" && file === SPUR)
      )
        hits.push({ line: index + 1, token });
  }
  return hits;
}

function files(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory())
      return name === "sebaro" ? [] : files(path);
    return /\.(tsx?|css)$/.test(name) ? [path] : [];
  });
}

function main() {
  const hits = files(SOURCES).flatMap((path) =>
    scanText(readFileSync(path, "utf8"), basename(path)).map(
      (hit) => `${relative(ROOT, path)}:${hit.line}  ${hit.token}`,
    ),
  );
  if (hits.length > 0) {
    console.error(
      "colour roles: a status or accent colour as a fill, a -subtle tint, or the app colour outside the Spur:",
    );
    for (const hit of hits) console.error(`  ${hit}`);
    return 1;
  }
  console.log("colour roles: none");
  return 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) process.exit(main());
