// SPDX-FileCopyrightText: 2026 Sebastian Grundhöfer
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from "vitest";
import {
  exportContentType,
  renderExport,
  summarizeExport,
  toCsv,
  toHtml,
  toJson,
  toMarkdown,
  withoutGifs,
  type BoardExport,
} from "../src/domain/export.js";

const sample: BoardExport = {
  boardName: "Sprint 42",
  createdAt: Date.UTC(2026, 6, 18),
  columns: [
    {
      name: "Went well",
      notes: [
        {
          text: "Great teamwork",
          gifUrl: null,
          authorName: null,
          votes: 4,
          crownedRank: 1,
          groupId: null,
          voterNames: null,
        },
        {
          text: "Line one\nline two",
          gifUrl: "https://cdn.example/g.gif",
          authorName: null,
          votes: 0,
          crownedRank: null,
          groupId: null,
          voterNames: null,
        },
        // Crowned, and deliberately AFTER rank 1 in the array so the summary's
        // rank sort is actually exercised rather than accidentally satisfied.
        {
          text: "Demo went smoothly",
          gifUrl: null,
          authorName: null,
          votes: 1,
          crownedRank: 3,
          groupId: null,
          voterNames: null,
        },
      ],
    },
    { name: "To improve", notes: [] },
  ],
  actions: [
    {
      text: "Automate deploys",
      ownerName: "Ben",
      done: false,
      carriedFrom: null,
    },
    {
      text: "Write more tests",
      ownerName: null,
      done: true,
      carriedFrom: "Sprint 47",
    },
  ],
  kudos: [
    {
      cardType: "great-job",
      toName: "Anna",
      fromName: null,
      text: "shipped the picker",
    },
  ],
};

describe("toMarkdown", () => {
  const md = toMarkdown(sample);

  it("has the board title and the ISO date", () => {
    expect(md).toContain("# Sprint 42");
    expect(md).toContain("2026-07-18");
  });

  it("crowns and vote counts appear; newlines are flattened", () => {
    expect(md).toContain("👑1 Great teamwork _(4 votes)_");
    expect(md).toContain("Line one line two");
    expect(md).toContain("![gif](https://cdn.example/g.gif)");
  });

  it("empty columns are marked, actions are checkboxes, kudos render", () => {
    expect(md).toContain("_(no notes)_");
    expect(md).toContain("- [ ] Automate deploys — **Ben**");
    expect(md).toContain("- [x] Write more tests (from “Sprint 47”)");
    expect(md).toContain("- [ ] Automate deploys — **Ben**\n");
    expect(md).toContain("**Great job** → Anna: shipped the picker");
  });

  it("never leaks author names when they were excluded (null)", () => {
    expect(md).not.toContain("Anna's");
  });
});

describe("toHtml", () => {
  const html = toHtml(sample);

  it("has the title, the date, the columns and the crowns", () => {
    expect(html).toContain("<h1>Sprint 42</h1>");
    expect(html).toContain("2026-07-18");
    expect(html).toContain("<h2>Went well</h2>");
    expect(html).toContain("<li>👑1 Great teamwork <em>(4 votes)</em></li>");
    expect(html).toContain("Line one line two");
    expect(html).toContain('<img src="https://cdn.example/g.gif" alt="GIF">');
    expect(html).toContain("<p><em>(no notes)</em></p>");
  });

  it("puts the action items in a table, with owner and carried origin", () => {
    expect(html).toContain(
      "<tr><td></td><td>Automate deploys</td><td>Ben</td></tr>",
    );
    expect(html).toContain(
      "<tr><td>✓</td><td>Write more tests (from “Sprint 47”)</td><td></td></tr>",
    );
    expect(html).toContain(
      "<li><strong>Great job</strong> → Anna: shipped the picker</li>",
    );
  });

  it("keeps typed text as text, never markup", () => {
    const typed = '<img src=x onerror="alert(1)"> & <b>';
    const hostile: BoardExport = {
      ...sample,
      boardName: typed,
      columns: [
        {
          name: typed,
          notes: [
            {
              ...sample.columns[0]!.notes[0]!,
              text: typed,
              authorName: typed,
              gifUrl: "javascript:alert(1)",
            },
          ],
        },
      ],
      actions: [
        { text: typed, ownerName: typed, done: false, carriedFrom: typed },
      ],
      kudos: [
        { cardType: "great-job", toName: typed, fromName: typed, text: typed },
      ],
    };
    const out = toHtml(hostile);
    expect(out).not.toContain("<img src=x");
    expect(out).not.toContain("<b>");
    expect(out).not.toContain("javascript:");
    expect(out).toContain(
      "&lt;img src=x onerror=&quot;alert(1)&quot;&gt; &amp; &lt;b&gt;",
    );
  });

  it("says so when a summary has nothing crowned and no action items", () => {
    const out = toHtml(
      { ...sample, columns: [], actions: [], kudos: [] },
      "summary",
    );
    expect(out).toContain("Summary (top cards &amp; action items)");
    expect(out).toContain("No top cards yet.");
    expect(out).toContain("(no action items)");
  });
});

describe("withoutGifs", () => {
  it("drops every GIF address and keeps the rest", () => {
    const out = withoutGifs(sample);
    expect(
      out.columns.flatMap((c) => c.notes).every((n) => n.gifUrl === null),
    ).toBe(true);
    expect(toMarkdown(out)).not.toContain("g.gif");
    expect(toMarkdown(out)).toContain("Line one line two");
    expect(sample.columns[0]!.notes[1]!.gifUrl).not.toBeNull(); // not mutated
  });
});

describe("toCsv", () => {
  const csv = toCsv(sample);
  it("has a header and quotes cells with commas/newlines", () => {
    expect(csv.split("\r\n")[0]).toBe(
      "section,column,text,votes,rank,author,gif,voters,carried_from",
    );
    expect(csv).toContain('"Line one\nline two"');
  });
  it("includes actions and kudos rows", () => {
    expect(csv).toContain("action,");
    expect(csv).toContain("kudo,");
  });
  it("appends carried_from as the last column, filled only on carried items", () => {
    const rows = csv.trimEnd().split("\r\n");
    expect(rows[0]?.endsWith(",voters,carried_from")).toBe(true);
    // every row keeps the header's width, so a reader by position still works
    const width = rows[0]?.split(",").length;
    for (const row of rows.filter((r) => !r.includes('"'))) {
      expect(row.split(",").length).toBe(width);
    }
    expect(rows.find((r) => r.includes("Write more tests"))).toMatch(
      /,Sprint 47$/,
    );
    expect(rows.find((r) => r.includes("Automate deploys"))).toMatch(/,$/);
  });

  it("neutralizes spreadsheet formulas typed into a note", () => {
    const note = (text: string) => ({
      ...sample,
      columns: [
        {
          name: "Went well",
          notes: [
            {
              text,
              gifUrl: null,
              authorName: null,
              votes: null,
              crownedRank: null,
              groupId: null,
              voterNames: null,
            },
          ],
        },
      ],
      actions: [],
      kudos: [],
    });
    for (const payload of [
      '=HYPERLINK("http://evil.example","click")',
      "+1+1",
      "-2+3",
      "@SUM(A1:A9)",
    ]) {
      const row = toCsv(note(payload)).split("\r\n")[1] ?? "";
      expect(row).not.toContain(`,${payload}`);
      expect(row).toContain(`'${payload.slice(0, 1)}`);
    }
  });

  it("quotes a bare carriage return so it cannot split the row", () => {
    const csv = toCsv({
      ...sample,
      columns: [
        {
          name: "Went well",
          notes: [
            {
              text: "before\rafter",
              gifUrl: null,
              authorName: null,
              votes: null,
              crownedRank: null,
              groupId: null,
              voterNames: null,
            },
          ],
        },
      ],
      actions: [],
      kudos: [],
    });
    expect(csv).toContain('"before\rafter"');
    // header + one note row + trailing terminator
    expect(csv.split("\r\n")).toHaveLength(3);
  });
});

describe("toJson", () => {
  it("round-trips the structure", () => {
    expect(JSON.parse(toJson(sample))).toEqual(sample);
  });
});

describe("renderExport / content types", () => {
  it("dispatches by format", () => {
    expect(renderExport("md", sample)).toBe(toMarkdown(sample));
    expect(renderExport("csv", sample)).toBe(toCsv(sample));
    expect(renderExport("json", sample)).toBe(toJson(sample));
  });
  it("maps to sensible content types", () => {
    expect(exportContentType("md")).toContain("text/markdown");
    expect(exportContentType("csv")).toContain("text/csv");
    expect(exportContentType("json")).toContain("application/json");
  });
});

describe("summarizeExport", () => {
  const out = summarizeExport(sample);

  it("keeps a crowned stack's merged duplicates", () => {
    // The crown and the tally sit on the anchor, but the board shows the whole
    // stack — a summary that kept only the anchor would say less than the board.
    const anchor = "a".repeat(32);
    const stacked = summarizeExport({
      ...sample,
      columns: [
        {
          name: "Went well",
          notes: [
            {
              text: "anchor idea",
              gifUrl: null,
              authorName: null,
              votes: 3,
              crownedRank: 1,
              groupId: anchor,
              voterNames: null,
            },
            {
              text: "duplicate idea",
              gifUrl: null,
              authorName: null,
              votes: null,
              crownedRank: null,
              groupId: anchor,
              voterNames: null,
            },
            {
              text: "unrelated and uncrowned",
              gifUrl: null,
              authorName: null,
              votes: null,
              crownedRank: null,
              groupId: null,
              voterNames: null,
            },
          ],
        },
      ],
    });
    expect(stacked.columns[0]?.notes.map((n) => n.text)).toEqual([
      "anchor idea",
      "duplicate idea",
    ]);
  });

  it("keeps each crowned stack's members immediately after its own anchor in rank order", () => {
    const stack1 = "1".repeat(32);
    const stack2 = "2".repeat(32);
    const stacked = summarizeExport({
      ...sample,
      columns: [
        {
          name: "Went well",
          notes: [
            {
              text: "rank 2 member",
              gifUrl: null,
              authorName: null,
              votes: null,
              crownedRank: null,
              groupId: stack2,
              voterNames: null,
            },
            {
              text: "rank 2 anchor",
              gifUrl: null,
              authorName: null,
              votes: 2,
              crownedRank: 2,
              groupId: stack2,
              voterNames: null,
            },
            {
              text: "rank 1 member a",
              gifUrl: null,
              authorName: null,
              votes: null,
              crownedRank: null,
              groupId: stack1,
              voterNames: null,
            },
            {
              text: "rank 1 anchor",
              gifUrl: null,
              authorName: null,
              votes: 5,
              crownedRank: 1,
              groupId: stack1,
              voterNames: null,
            },
            {
              text: "rank 1 member b",
              gifUrl: null,
              authorName: null,
              votes: null,
              crownedRank: null,
              groupId: stack1,
              voterNames: null,
            },
          ],
        },
      ],
    });
    expect(stacked.columns[0]?.notes.map((n) => n.text)).toEqual([
      "rank 1 anchor",
      "rank 1 member a",
      "rank 1 member b",
      "rank 2 anchor",
      "rank 2 member",
    ]);
  });

  it("keeps only crowned cards, in crown order", () => {
    expect(out.columns.map((c) => c.name)).toEqual(["Went well"]);
    expect(out.columns[0]?.notes.map((n) => n.text)).toEqual([
      "Great teamwork",
      "Demo went smoothly",
    ]);
  });

  it("drops columns with nothing crowned, and the appreciation wall", () => {
    expect(out.columns.map((c) => c.name)).not.toContain("To improve");
    expect(out.kudos).toEqual([]);
    expect(out.actions).toEqual(sample.actions);
  });

  it("does not mutate the snapshot it projects", () => {
    // The same snapshot is rendered again when a second format is fetched; a
    // mutating sort would silently shrink the second file.
    expect(sample.columns[0]?.notes).toHaveLength(3);
    expect(sample.columns[0]?.notes[0]?.text).toBe("Great teamwork");
  });
});

describe("summary scope", () => {
  const md = renderExport("md", sample, "summary");

  it("says on its face that it is a summary", () => {
    expect(md).toContain("Summary (top cards & action items)");
  });

  it("carries the crowned cards in rank order and nothing else", () => {
    expect(md).toContain("👑1 Great teamwork _(4 votes)_");
    expect(md.indexOf("👑1")).toBeLessThan(md.indexOf("👑3"));
    expect(md).not.toContain("Line one line two");
    expect(md).not.toContain("## To improve");
    expect(md).not.toContain("## Appreciation");
  });

  it("still carries the action items", () => {
    expect(md).toContain("## Action items");
    expect(md).toContain("Automate deploys");
  });

  it("reads as intentional when nothing was crowned", () => {
    const empty = renderExport(
      "md",
      { ...sample, columns: [], actions: [] },
      "summary",
    );
    expect(empty).toContain("_No top cards yet._");
    expect(empty).toContain("## Action items");
    expect(empty).toContain("_(no action items)_");
    expect(renderExport("md", sample, "summary")).not.toContain(
      "_(no action items)_",
    );
  });

  it("reuses the CSV row shape unchanged, minus the kudo rows", () => {
    const csv = renderExport("csv", sample, "summary");
    expect(csv.split("\r\n")[0]).toBe(
      "section,column,text,votes,rank,author,gif,voters,carried_from",
    );
    expect(csv).not.toContain("kudo,");
    // header + 2 crowned notes + 2 actions + trailing terminator
    expect(csv.split("\r\n")).toHaveLength(6);
  });

  it("keeps the JSON keys stable across scopes", () => {
    const json = JSON.parse(renderExport("json", sample, "summary")) as {
      kudos: unknown[];
      columns: { notes: unknown[] }[];
    };
    expect(json.kudos).toEqual([]);
    expect(json.columns).toHaveLength(1);
    expect(json.columns[0]?.notes).toHaveLength(2);
  });

  it("leaves the full export unchanged", () => {
    // The scope argument defaults, so every caller that predates it keeps its
    // behaviour…
    expect(renderExport("md", sample, "all")).toBe(renderExport("md", sample));
    expect(renderExport("csv", sample, "all")).toBe(toCsv(sample));
    expect(renderExport("json", sample, "all")).toBe(toJson(sample));
    // …and the full document still carries the plain subtitle and everything
    // the summary drops. Comparing the two scopes to each other would only
    // prove they differ, not that the full one is still the old one.
    const full = renderExport("md", sample, "all");
    expect(full).toContain("_Retrospective · 2026-07-18_");
    expect(full).not.toContain("Summary");
    expect(full).toContain("Line one line two"); // uncrowned
    expect(full).toContain("## To improve"); // crownless column
    expect(full).toContain("## Appreciation"); // kudos
  });
});
