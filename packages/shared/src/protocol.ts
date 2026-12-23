// SPDX-FileCopyrightText: 2026 Sebastian Grundhöfer
// SPDX-License-Identifier: AGPL-3.0-or-later

import { z } from "zod";
import { hexIdSchema } from "./ids.js";
import {
  icebreakerIdSchema,
  workingAgreementsSchema,
} from "./domain/icebreakers.js";
import {
  CANVAS_HEIGHT_MAX,
  layoutModeSchema,
  zoneRectSchema,
} from "./domain/layout.js";
import { phasePlanSchema, phaseSchema } from "./domain/phases.js";
import {
  pickerStateSchema,
  pickerStyles,
  wheelSpinSchema,
} from "./domain/picker.js";
import { sessionKeySchema } from "./session-key.js";

export const rotiScoreSchema = z.number().int().min(1).max(5);

/** Bumped whenever a wire shape changes in a way an older bundle would get
 *  wrong. A deploy disconnects every socket, and the reconnecting tab is still
 *  running the OLD build — it is told the server's version in `sync` and can
 *  offer a reload rather than quietly misbehaving. Never used to refuse a
 *  connection: locking someone out mid-retro is worse than a stale tab. */
export const PROTOCOL_VERSION = 7;

/** How long the server keeps a deleted entry for „Rückgängig“.
 *  Longer than the message on screen (10 s, counted anew under the pointer or
 *  the focus); after it the copy is erased. */
export const UNDO_WINDOW_MS = 5 * 60_000;

/** The published ROTI result, persisted once when the poll closes so every
 *  later read reports the identical pair (see ROTI_MIN_ANONYMOUS). */
export const rotiReleaseSchema = z.object({
  count: z.number().int().min(0),
  average: z.number().nullable(),
});
export type RotiRelease = z.infer<typeof rotiReleaseSchema>;

// ---------------------------------------------------------------------------
// Entities
// ---------------------------------------------------------------------------

export const participantRoleSchema = z.enum(["facilitator", "member"]);
export type ParticipantRole = z.infer<typeof participantRoleSchema>;

export const participantSchema = z.object({
  id: z.string(),
  name: z.string(),
  /** sebaro's person tone, 1 to 12 (FAR-16), drawn as `data-sb-person`. */
  tone: z.number().int().min(1).max(12),
  /** @deprecated the colour a build before sebaro v3.1.2 drew; still sent so
   *  a tab open across that deploy keeps its rings. Remove once
   *  PROTOCOL_VERSION has moved on. */
  color: z.string().optional(),
  role: participantRoleSchema,
  online: z.boolean(),
});
export type Participant = z.infer<typeof participantSchema>;

export const boardInfoSchema = z.object({
  id: z.string(),
  name: z.string(),
  createdAt: z.number(),
});
export type BoardInfo = z.infer<typeof boardInfoSchema>;

export const pickerStyleSchema = z.enum(pickerStyles);
const legacyPickerStyleSchema = z.enum(["wheel", "slots"]);

export const boardConfigSchema = z.object({
  /** Nobody but the author sees who wrote a card — the facilitator included.
   *  Chosen at creation and never changed afterwards (see the create route). */
  anonymous: z.boolean(),
  phasePlan: phasePlanSchema,
  /** Once the room has left the lobby for the first time, its phase plan is
   *  immutable. The explicit flag keeps a later rewind to the lobby from
   *  making old controls look editable again. */
  phasePlanLocked: z.boolean().optional(),
  /** dot-voting budget per person (blind voting, product spec §6) */
  votesPerPerson: z.number().int().min(1).max(10),
  /** optional cap per card/stack; null = only the personal budget limits */
  maxPerTarget: z.number().int().min(1).max(10).nullable(),
  /** how many top-voted cards get crowned for discussion */
  topN: z.number().int().min(1).max(10),
  /** GIF search on notes/kudos; per-board opt-out for privacy-strict teams */
  gifsEnabled: z.boolean(),
  /** who-presents-next picker skin — pure presentation, same server draw.
   *  Defaulted so boards created before the field parse as the classic wheel. */
  // Kept to the two original wire values so an already-open older client can
  // still parse config updates when the new card picker is selected.
  pickerStyle: legacyPickerStyleSchema.default("wheel"),
  /** The third picker style is additive for old clients: they ignore this
   *  optional flag and safely fall back to the wheel. */
  pickerCards: z.boolean().optional(),
  /** board layout: classic columns or a freeform canvas of the same zones.
   *  Defaulted so boards created before the field parse as columns. */
  layout: layoutModeSchema.default("columns"),
  /** live cursors on the canvas — OFF by default (continuous presence streams
   *  eat the Cloudflare free tier; a facilitator opts in). Defaulted so older
   *  boards parse as off. Never on for an anonymous board: a named cursor
   *  parked where a card then appears attributes that card. */
  cursorsEnabled: z.boolean().default(false),
  /** Attach voter names to the revealed result, so the room can discuss a card
   *  with the people who picked it. Voting itself stays blind either way — the
   *  names only ever ride the post-vote reveal.
   *
   *  The zod default is FALSE and that is load-bearing: a board persisted
   *  before this field existed has no stored value, and de-blinding a round
   *  people already cast their dots in is the one thing this must never do.
   *  New boards are created with it ON (see the DO's initialize()) — that is
   *  where the product default lives. Always off on an anonymous board. */
  voterNamesEnabled: z.boolean().default(false),
  /** Presentation mode: cards that are NOT on stage are hidden rather than
   *  dimmed, so a shared screen shows the room one card at a time. Purely a
   *  rendering flag — the server delivers the identical note set either way,
   *  because there is no un-reveal event and nothing the room has already read
   *  may be taken back off its screens. Defaulted so older boards parse as off. */
  focusMode: z.boolean().default(false),
  /** The canvas world's height as a multiple of the base (1 … 2): it grows
   *  when a new card fits nowhere. Optional, so a client or server from
   *  before the field parses the config as the base height. */
  canvasHeight: z.number().min(1).max(CANVAS_HEIGHT_MAX).optional(),
});
export type BoardConfig = z.infer<typeof boardConfigSchema>;

export const gifUrlSchema = z.string().url().max(500);

export const DEFAULT_VOTE_CONFIG = {
  votesPerPerson: 3,
  maxPerTarget: null,
  topN: 3,
} as const;

export const actionTextSchema = z.string().trim().min(1).max(300);

export const actionStatusSchema = z.enum(["open", "done"]);

// How many open Action Items a follow-up retro carries over, oldest first. A
// real retro ends with a handful; the cap only bounds what one request can
// write into a fresh board (rows written are the free tier's binding cost).
// Shared so the results page's hint counts exactly what will arrive.
export const FOLLOW_UP_ACTION_CAP = 50;
export const actionSchema = z.object({
  id: hexIdSchema,
  text: z.string(),
  /** owning participant; null = unassigned */
  ownerId: z.string().nullable(),
  status: actionStatusSchema,
  /** set on an item carried into a follow-up retro: the previous board's NAME,
   *  a label only. Never its id — the id is a capability, and a copy's members
   *  must not be handed a way into the old board. null = captured here. */
  carriedFrom: z.string().nullable().default(null),
});
export type Action = z.infer<typeof actionSchema>;

export const columnSchema = z.object({
  id: hexIdSchema,
  name: z.string(),
  order: z.number(),
  /** staged column: withheld from members (with its notes) until the
   *  facilitator reveals it. Defaulted so pre-M6 payloads parse as visible. */
  hidden: z.boolean().default(false),
  /** freeform canvas placement (normalized [0,1] of the world); null = auto
   *  row layout. Only used to draw the zone on a canvas board. Defaulted so
   *  pre-canvas payloads parse. */
  rect: zoneRectSchema.nullable().default(null),
});
export type Column = z.infer<typeof columnSchema>;

export const noteSchema = z.object({
  id: hexIdSchema,
  columnId: hexIdSchema,
  // null = anonymized for this viewer (anonymous boards). Own notes always
  // carry the viewer's id so the client knows they are editable.
  authorId: z.string().nullable(),
  text: z.string(),
  gifUrl: gifUrlSchema.nullable(),
  // numbered per (column, author); 0 on a foreign note of an anonymous board,
  // where the per-author sequence would link one person's cards together
  order: z.number(),
  // canvas position: normalized [0,1] fraction WITHIN the note's own zone
  // (columnId stays authoritative). null = unplaced; ignored in column mode.
  // Defaulted so pre-canvas payloads parse.
  x: z.number().min(0).max(1).nullable().default(null),
  y: z.number().min(0).max(1).nullable().default(null),
  // notes sharing a groupId form a stack (merged duplicates)
  groupId: hexIdSchema.nullable(),
  // emoji -> participant ids
  reactions: z.record(z.string(), z.array(z.string())),
});
export type Note = z.infer<typeof noteSchema>;

// A write-phase canvas placeholder. It deliberately carries neither a note id,
// author nor content: teammates can avoid occupied space without learning who
// wrote what (or linking a placeholder to the later reveal).
export const canvasOccupancySchema = z.object({
  columnId: hexIdSchema,
  x: z.number().min(0).max(1),
  y: z.number().min(0).max(1),
});
export type CanvasOccupancy = z.infer<typeof canvasOccupancySchema>;

// Appreciation wall (product spec §7): Management-3.0-style kudo cards
// addressed to a named teammate — or to the whole room (KUDO_EVERYONE) —
// revealed as the closing finale. Never to the sender themselves.
export const KUDO_CARD_TYPES = [
  "thank-you",
  "great-job",
  "well-done",
  "congratulations",
  "totally-awesome",
] as const;
export const kudoCardTypeSchema = z.enum(KUDO_CARD_TYPES);
export type KudoCardType = z.infer<typeof kudoCardTypeSchema>;

/** Sentinel recipient for a kudo addressed to the whole room ("thanks to all").
 *  Safe as a magic string BECAUSE participant ids are server-minted 32-char hex
 *  — "everyone" can never be one, so it cannot collide with a roster row.
 *  Chosen over a nullable toId (the DO stores to_id as TEXT NOT NULL and
 *  migrate() can only ADD columns) and over a new boolean field: a new required
 *  key in kudoSchema makes a stale tab's parseServerEvent drop every frame that
 *  carries a kudo — including every sync — for a purely cosmetic gain. */
export const KUDO_EVERYONE = "everyone";

export const kudoTextSchema = z.string().trim().max(300);

export const kudoSchema = z.object({
  id: hexIdSchema,
  cardType: kudoCardTypeSchema,
  // a participant id, or KUDO_EVERYONE
  toId: z.string(),
  // null = anonymous sender. The sender's own choice on every board, an
  // anonymous one included: a kudo is addressed appreciation, not a card's
  // authorship, so the live wire carries a signed sender as signed.
  fromId: z.string().nullable(),
  text: z.string(),
  gifUrl: gifUrlSchema.nullable(),
});
export type Kudo = z.infer<typeof kudoSchema>;

export const timerSchema = z.object({
  endsAt: z.number().nullable(),
  pausedRemainingMs: z.number().nullable(),
});
export type Timer = z.infer<typeof timerSchema>;

export const IDLE_TIMER: Timer = { endsAt: null, pausedRemainingMs: null };

// ---------------------------------------------------------------------------
// Validation shared by both ends
// ---------------------------------------------------------------------------

export const displayNameSchema = z.string().trim().min(1).max(40);
export const boardNameSchema = z.string().trim().min(1).max(60);
export const columnNameSchema = z.string().trim().min(1).max(60);

// 800 since 2026-11-20 (owner: a little more room per card; was 500). The
// web's fields take their limit from here, and say what is left from 80 %.
export const NOTE_TEXT_MAX = 800;
export const noteTextSchema = z.string().trim().min(1).max(NOTE_TEXT_MAX);

// The fixed reaction row (product spec §5); the full picker arrives in M4.
export const REACTION_EMOJI = ["👍", "❤️", "😂", "🎉", "👀"] as const;
export const reactionEmojiSchema = z.enum(REACTION_EMOJI);
export type ReactionEmoji = z.infer<typeof reactionEmojiSchema>;

// ---------------------------------------------------------------------------
// Client → Server. Three families, and the difference matters for recovery:
//
//  1. ENTITY MUTATIONS carry a client-minted `opId` and are idempotent — the id
//     comes from the client and the payload is absolute, never a delta — so the
//     socket layer can replay one whose ack never arrived. These are acked or
//     rejected by opId.
//  2. CONTROL COMMANDS (phase, timer, picker, board settings, ready) carry no
//     opId. They are not replayable: re-applying "advance the phase" after a
//     reconnect could step the room twice. Their recovery is the blanket
//     resync, and a refusal reaches the sender as a reject with no opId.
//  3. PRESENCE (editing, cursor) is fire-and-forget, never persisted, and never
//     replayed — it describes *now*, so a delayed copy is worse than nothing.
// ---------------------------------------------------------------------------

// The canvas height a canvas position was measured on. The canvas may grow
// while a command is on its way (a teammate's card, or the sender's own
// growth whose sync has not arrived), and a y is a fraction of the zone; the
// server moves a y placed on a lower canvas like it moved every stored card.
const canvasPlacement = z.number().min(1).max(CANVAS_HEIGHT_MAX).optional();

export const clientCommandSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("join"),
    name: displayNameSchema,
    sessionKey: sessionKeySchema.optional(),
    adminToken: z.string().optional(),
  }),
  z.object({ type: z.literal("leave") }),
  z.object({ type: z.literal("resync") }),

  z.object({
    type: z.literal("presence.editing"),
    columnId: hexIdSchema.nullable(),
  }),
  // Live cursor on the canvas (normalized world position). Fire-and-forget,
  // never persisted; the server drops it entirely unless cursors are enabled.
  z.object({
    type: z.literal("presence.cursor"),
    x: z.number().min(0).max(1),
    y: z.number().min(0).max(1),
  }),
  z.object({ type: z.literal("ready.set"), ready: z.boolean() }),

  z.object({
    type: z.literal("note.create"),
    opId: hexIdSchema,
    noteId: hexIdSchema,
    columnId: hexIdSchema,
    text: noteTextSchema,
    gifUrl: gifUrlSchema.nullable().optional(),
    // canvas placement (omitted in column mode)
    x: z.number().min(0).max(1).optional(),
    y: z.number().min(0).max(1).optional(),
    /** canvas only: the card fits nowhere at the canvas's height, so the
     *  canvas grows to this height first (x/y are already placed there) */
    growCanvasTo: z.number().min(1).max(CANVAS_HEIGHT_MAX).optional(),
    /** canvas only: the canvas height x/y were placed for; the server moves
     *  y along when the canvas has grown since (canvasPlacement) */
    atCanvasHeight: canvasPlacement,
  }),
  z.object({
    type: z.literal("note.update"),
    opId: hexIdSchema,
    noteId: hexIdSchema,
    text: noteTextSchema,
    gifUrl: gifUrlSchema.nullable().optional(),
  }),
  z.object({
    type: z.literal("note.delete"),
    opId: hexIdSchema,
    noteId: hexIdSchema,
  }),
  // „Rückgängig“ after deleting one note, action item or kudo: only for the
  // person who deleted it, within UNDO_WINDOW_MS. The
  // answer is a fresh snapshot for everyone, because votes, reactions and the
  // stack come back with it.
  z.object({
    type: z.literal("delete.undo"),
    opId: hexIdSchema,
    id: hexIdSchema,
  }),
  z.object({
    type: z.literal("note.react"),
    opId: hexIdSchema,
    noteId: hexIdSchema,
    emoji: reactionEmojiSchema,
    on: z.boolean(),
  }),
  // Stacking duplicates: the group id is deterministic (the target's existing
  // group or the target note's own id) so optimistic echoes match the server.
  z.object({
    type: z.literal("note.group"),
    opId: hexIdSchema,
    noteId: hexIdSchema,
    targetNoteId: hexIdSchema,
  }),
  z.object({
    type: z.literal("note.ungroup"),
    opId: hexIdSchema,
    noteId: hexIdSchema,
  }),
  z.object({
    type: z.literal("note.move"),
    opId: hexIdSchema,
    noteId: hexIdSchema,
    columnId: hexIdSchema,
    // present = a canvas reposition (persist x,y); absent = a column-mode move
    // (position is cleared). Same-zone drops with x set keep the stack.
    x: z.number().min(0).max(1).optional(),
    y: z.number().min(0).max(1).optional(),
    atCanvasHeight: canvasPlacement,
  }),
  // Tidy / arrange-all on the canvas: reposition many cards in ONE message
  // (never a loop of note.move — every inbound frame is billed). Each move is
  // a canvas reposition within the card's zone; invalid moves are skipped.
  z.object({
    type: z.literal("note.moveMany"),
    opId: hexIdSchema,
    moves: z
      .array(
        z.object({
          noteId: hexIdSchema,
          columnId: hexIdSchema,
          x: z.number().min(0).max(1),
          y: z.number().min(0).max(1),
        }),
      )
      .min(1)
      .max(300),
  }),

  z.object({ type: z.literal("admin.phase.set"), phase: phaseSchema }),
  z.object({
    type: z.literal("admin.phasePlan.set"),
    phasePlan: phasePlanSchema,
  }),
  z.object({
    type: z.literal("admin.timer.start"),
    durationSec: z.number().int().min(10).max(3600),
  }),
  z.object({ type: z.literal("admin.timer.pause") }),
  z.object({ type: z.literal("admin.timer.resume") }),
  z.object({
    type: z.literal("admin.timer.extend"),
    addSec: z.number().int().min(10).max(600),
  }),
  z.object({ type: z.literal("admin.timer.stop") }),

  z.object({
    type: z.literal("admin.column.create"),
    opId: hexIdSchema,
    columnId: hexIdSchema,
    name: columnNameSchema,
  }),
  z.object({
    type: z.literal("admin.column.rename"),
    opId: hexIdSchema,
    columnId: hexIdSchema,
    name: columnNameSchema,
  }),
  z.object({
    type: z.literal("admin.column.delete"),
    opId: hexIdSchema,
    columnId: hexIdSchema,
  }),
  z.object({
    type: z.literal("admin.column.setHidden"),
    opId: hexIdSchema,
    columnId: hexIdSchema,
    hidden: z.boolean(),
  }),
  // Move/resize a zone on the canvas (facilitator). Pure layout over the same
  // notes; committed once on drop (never per-frame).
  z.object({
    type: z.literal("admin.column.setRect"),
    opId: hexIdSchema,
    columnId: hexIdSchema,
    rect: zoneRectSchema,
  }),

  // Voting targets are "votables": ungrouped notes or stacks (group ids).
  z.object({
    type: z.literal("vote.cast"),
    opId: hexIdSchema,
    targetId: hexIdSchema,
    /** Absolute number of dots this voter wants on this target (0 clears it).
     *  Absolute, not relative, so the command is idempotent: resending it after
     *  a reconnect cannot double-count, which is what lets the client replay
     *  unacked operations at all. */
    count: z.number().int().min(0).max(10).optional(),
    /** @deprecated relative form. Accepted for one release so a tab still open
     *  across a deploy keeps working; the server prefers `count` when both are
     *  present. Remove once PROTOCOL_VERSION has moved on. */
    delta: z.union([z.literal(1), z.literal(-1)]).optional(),
  }),
  z.object({
    type: z.literal("admin.vote.config"),
    votesPerPerson: z.number().int().min(1).max(10),
    maxPerTarget: z.number().int().min(1).max(10).nullable(),
    topN: z.number().int().min(1).max(10),
  }),
  z.object({
    type: z.literal("admin.discuss.focus"),
    targetId: hexIdSchema.nullable(),
  }),

  z.object({
    type: z.literal("action.create"),
    opId: hexIdSchema,
    actionId: hexIdSchema,
    text: actionTextSchema,
    ownerId: z.string().nullable(),
  }),
  z.object({
    type: z.literal("action.update"),
    opId: hexIdSchema,
    actionId: hexIdSchema,
    text: actionTextSchema.optional(),
    ownerId: z.string().nullable().optional(),
    status: actionStatusSchema.optional(),
  }),
  z.object({
    type: z.literal("action.delete"),
    opId: hexIdSchema,
    actionId: hexIdSchema,
  }),

  z.object({
    type: z.literal("admin.picker.spin"),
    /** The face-down position selected in card mode. The server still draws
     *  the person randomly; this only synchronizes the visual reveal. */
    cardIndex: z.number().int().nonnegative().optional(),
  }),
  z.object({ type: z.literal("admin.picker.skip") }),
  // The facilitator puts presenters back into the rotation (owner,
  // 2026-11-09): one person who has presented (or is presenting), or, without
  // an id, the whole round. Cards already shown stay shown.
  z.object({
    type: z.literal("admin.picker.reset"),
    participantId: z.string().optional(),
  }),
  // Facilitator hand-picks the next presenter directly (no wheel) — same
  // rotation bookkeeping as a spin, just a targeted draw.
  z.object({
    type: z.literal("admin.picker.pick"),
    participantId: z.string(),
  }),
  // The person currently presenting marks themselves done (member OR
  // facilitator). In focus mode, the staged card id guards against stale
  // clicks and a null id asks to start the walkthrough from a cleared stage.
  z.object({
    type: z.literal("picker.done"),
    cardId: z.string().nullable().optional(),
  }),
  // The facilitator walks the presenter's cards one at a time and every screen
  // follows — they share a screen in the call, but a remote participant must
  // not be left behind. A TARGET ID, never an index: a member's copy of the
  // board is not the facilitator's, so the same ordinal would land on a
  // different card on a different screen.
  z.object({
    type: z.literal("admin.spotlight.set"),
    targetId: hexIdSchema.nullable(),
  }),
  z.object({
    type: z.literal("admin.picker.style"),
    style: pickerStyleSchema,
  }),
  // Switch the board between classic columns and the freeform canvas — pure
  // presentation over the same zones/notes (mirrors admin.picker.style).
  z.object({
    type: z.literal("admin.layout.set"),
    layout: layoutModeSchema,
  }),
  z.object({
    type: z.literal("admin.picker.exclude"),
    participantId: z.string(),
  }),
  z.object({
    type: z.literal("admin.picker.include"),
    participantId: z.string(),
  }),
  z.object({
    type: z.literal("admin.role.set"),
    participantId: z.string(),
    role: participantRoleSchema,
  }),

  // Appreciation wall — created and shown only in the close phase.
  z.object({
    type: z.literal("kudo.create"),
    opId: hexIdSchema,
    kudoId: hexIdSchema,
    cardType: kudoCardTypeSchema,
    // a participant id, or KUDO_EVERYONE
    toId: z.string(),
    text: kudoTextSchema,
    gifUrl: gifUrlSchema.nullable().optional(),
    anonymous: z.boolean(),
  }),
  z.object({
    type: z.literal("kudo.delete"),
    opId: hexIdSchema,
    kudoId: hexIdSchema,
  }),

  z.object({ type: z.literal("admin.gifs.set"), enabled: z.boolean() }),
  z.object({ type: z.literal("admin.cursors.set"), enabled: z.boolean() }),
  // Whether the post-vote reveal carries voter names. Refused on an anonymous
  // board, and refused once voting has closed — nobody may be de-blinded after
  // the fact, in a round they cast their dots believing was secret.
  z.object({ type: z.literal("admin.voterNames.set"), enabled: z.boolean() }),
  // The one switch the facilitator flips to go from "everything on screen" to
  // "one card at a time" — during presenting and during the discussion of the
  // crowned cards. It changes what every screen RENDERS, never what the server
  // has already sent.
  z.object({ type: z.literal("admin.focus.set"), enabled: z.boolean() }),
  // Retention: keep the board (clear the 90-day auto-delete), let it delete
  // itself again (a fresh 90 days from now), or delete it now.
  z.object({ type: z.literal("admin.board.keep") }),
  z.object({ type: z.literal("admin.board.autoDelete") }),
  z.object({ type: z.literal("admin.board.delete") }),

  // Check-in warm-up.
  z.object({ type: z.literal("admin.checkin.shuffle") }),
  z.object({
    type: z.literal("admin.checkin.question.set"),
    icebreakerId: icebreakerIdSchema.nullable(),
  }),
  z.object({
    type: z.literal("admin.agreements.set"),
    text: workingAgreementsSchema,
  }),
  // ROTI closing poll — anonymous 1-5 "was this worth your time?".
  z.object({ type: z.literal("roti.set"), score: rotiScoreSchema }),
]);
export type ClientCommand = z.infer<typeof clientCommandSchema>;

// ---------------------------------------------------------------------------
// Server → Client. `sync` is the full per-recipient-FILTERED snapshot sent on
// every (re)join and on request — the snapshot goes through the same visibility
// filter as live events (the classic leak path).
//
// `seq` is a BOARD-GLOBAL ordering stamp, not a per-recipient sequence, and it
// is deliberately not usable for gap detection. The privacy filter drops events
// per recipient by design — a member is never sent another author's write-phase
// note, or anything inside a staged column — so holes in one participant's
// stream are correct, not evidence of loss. A few events carry no seq at all
// (the private vote.progress / roti.you frames, board.deleted, error), for the
// same reason: they are not part of the board's shared timeline. Recovery is
// blanket: on a reject, on a refused frame, or on reconnect, ask for a fresh
// snapshot. That is cheap because the snapshot is small.
// ---------------------------------------------------------------------------

export const rejectCodeSchema = z.enum([
  "PHASE_LOCKED",
  "NOT_ADMIN",
  "NOT_AUTHOR",
  "NOT_FOUND",
  "CONFLICT",
  "INVALID",
  "VOTE_BUDGET",
]);
export type RejectCode = z.infer<typeof rejectCodeSchema>;

export const serverEventSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("sync"),
    seq: z.number(),
    serverNow: z.number(),
    board: boardInfoSchema,
    config: boardConfigSchema,
    phase: phaseSchema,
    timer: timerSchema,
    you: participantSchema.extend({ sessionKey: z.string() }),
    /** The server's wire version; a client whose own PROTOCOL_VERSION is lower
     *  is running a bundle from before the last deploy. Optional so a snapshot
     *  from an older server still parses. */
    protocolVersion: z.number().optional(),
    roster: z.array(participantSchema),
    readyIds: z.array(z.string()),
    columns: z.array(columnSchema),
    notes: z.array(noteSchema),
    /** write-phase privacy relaxation: the TOTAL note count per column (no
     *  author, no text). Clients subtract their own notes to show an
     *  anonymized "N cards from the team" placeholder. Defaulted so older
     *  snapshots parse. */
    columnCounts: z.record(z.string(), z.number()).default({}),
    /** positions of foreign write-phase cards, stripped of ids and content */
    canvasOccupancy: z.array(canvasOccupancySchema).default([]),
    picker: pickerStateSchema.nullable(),
    /** the spin currently animating, if any — survives reconnect syncs */
    lastSpin: wheelSpinSchema.nullable(),
    votes: z.object({
      /** the recipient's OWN votes: targetId -> count (blind voting: nobody
       *  else's votes ever appear here) */
      mine: z.record(z.string(), z.number()),
      /** anonymous progress: how many online participants used their budget */
      votersDone: z.number(),
      votersTotal: z.number(),
      /** revealed tallies — null during (and before) the vote phase */
      tallies: z.record(z.string(), z.number()).nullable(),
      topTargetIds: z.array(z.string()),
      /** who spent which dots, per target (targetId -> participantId -> count).
       *  null whenever the board is blind: before the reveal, on an anonymous
       *  board, and on any board whose facilitator turned names off. `null`
       *  rather than `{}` so "blind" stays distinguishable from "revealed, and
       *  nobody voted". When non-null, sum(voters[t]) === tallies[t]. */
      voters: z
        .record(z.string(), z.record(z.string(), z.number()))
        .nullable()
        .default(null),
    }),
    discussFocusId: hexIdSchema.nullable(),
    /** the card the facilitator has on stage in the presenting round; null when
     *  nothing is staged AND for any viewer who may not see that card.
     *  Defaulted so a snapshot from an older server still parses. */
    spotlightId: hexIdSchema.nullable().default(null),
    actions: z.array(actionSchema),
    // Kudos are only populated in the close/done phases (staged reveal).
    kudos: z.array(kudoSchema),
    /** epoch-ms when the board auto-deletes; null once the admin kept it */
    retentionAt: z.number().nullable(),
    /** how many people had joined when the retro finished — fixed at the
     *  "done" transition, so someone opening the finished board to read it
     *  is not counted as having taken part. null before "done", and on a
     *  board finished before this was recorded. Defaulted so a snapshot from
     *  an older server still parses. */
    headcount: z.number().nullable().default(null),
    /** current check-in icebreaker (null until check-in has run) */
    icebreakerId: icebreakerIdSchema.nullable(),
    workingAgreements: z.string(),
    /** ROTI closing poll: anonymous aggregate + the recipient's own score.
     *  average is null until enough people respond to keep it anonymous. */
    roti: z.object({
      count: z.number(),
      average: z.number().nullable(),
      yourScore: z.number().nullable(),
      /** the poll has been closed and its result published; no further scores
       *  are accepted, and `average` will not change again. */
      released: z.boolean(),
    }),
  }),

  z.object({ type: z.literal("ack"), opId: hexIdSchema, seq: z.number() }),
  z.object({
    type: z.literal("reject"),
    opId: hexIdSchema.optional(),
    code: rejectCodeSchema,
    reason: z.string(),
  }),

  z.object({
    type: z.literal("presence.join"),
    seq: z.number(),
    participant: participantSchema,
  }),
  z.object({
    type: z.literal("presence.leave"),
    seq: z.number(),
    participantId: z.string(),
  }),
  z.object({
    type: z.literal("presence.editing"),
    participantId: z.string(),
    columnId: hexIdSchema.nullable(),
  }),
  // Broadcast to others only while cursors are enabled; ephemeral (not in sync).
  z.object({
    type: z.literal("presence.cursor"),
    participantId: z.string(),
    x: z.number(),
    y: z.number(),
  }),
  z.object({
    type: z.literal("ready.changed"),
    seq: z.number(),
    participantId: z.string(),
    ready: z.boolean(),
  }),

  z.object({
    type: z.literal("note.created"),
    seq: z.number(),
    note: noteSchema,
  }),
  z.object({
    type: z.literal("note.updated"),
    seq: z.number(),
    note: noteSchema,
  }),
  z.object({
    type: z.literal("note.deleted"),
    seq: z.number(),
    noteId: hexIdSchema,
  }),
  z.object({
    type: z.literal("notes.revealed"),
    seq: z.number(),
    notes: z.array(noteSchema),
  }),
  // Anonymized per-column note totals, broadcast during the write phase so
  // members see that cards exist (count only — never author or text).
  z.object({
    type: z.literal("board.columnCounts"),
    seq: z.number(),
    counts: z.record(z.string(), z.number()),
    canvasOccupancy: z.array(canvasOccupancySchema).default([]),
  }),

  z.object({
    type: z.literal("phase.changed"),
    seq: z.number(),
    phase: phaseSchema,
    /** only on the change INTO "done": the sync's `headcount`, in the same
     *  message, so the results page never draws a count it then corrects */
    headcount: z.number().optional(),
  }),
  z.object({
    type: z.literal("timer.changed"),
    seq: z.number(),
    timer: timerSchema,
    serverNow: z.number(),
  }),
  z.object({ type: z.literal("timer.ended"), seq: z.number() }),

  // A spin: every client replays the identical wheel animation over `pool`
  // (segment layout order) from `seed`, landing on `winnerId` at
  // `startAt + durationMs` (server clock).
  z.object({
    type: z.literal("picker.spun"),
    seq: z.number(),
    picker: pickerStateSchema,
    pool: z.array(z.string()),
    winnerId: z.string(),
    seed: z.number(),
    startAt: z.number(),
    durationMs: z.number(),
    cardIndex: z.number().int().nonnegative().optional(),
  }),
  z.object({
    type: z.literal("picker.changed"),
    seq: z.number(),
    picker: pickerStateSchema,
  }),
  z.object({
    type: z.literal("config.changed"),
    seq: z.number(),
    config: boardConfigSchema,
  }),
  /** unicast to the caster after an accepted vote — authoritative own votes */
  z.object({
    type: z.literal("vote.progress"),
    yourVotes: z.record(z.string(), z.number()),
  }),
  z.object({
    type: z.literal("vote.meter"),
    seq: z.number(),
    votersDone: z.number(),
    votersTotal: z.number(),
  }),
  z.object({
    type: z.literal("votes.revealed"),
    seq: z.number(),
    tallies: z.record(z.string(), z.number()),
    topTargetIds: z.array(z.string()),
    /** see sync.votes.voters. Re-broadcast (with null) when a facilitator
     *  turns names off, so names already on screen are withdrawn live. */
    voters: z
      .record(z.string(), z.record(z.string(), z.number()))
      .nullable()
      .default(null),
  }),
  z.object({
    type: z.literal("discuss.focus"),
    seq: z.number(),
    targetId: hexIdSchema.nullable(),
  }),
  // Which of the presenter's cards is on stage. Fanned out PER RECIPIENT like
  // every other note-bearing frame: a viewer who may not see that card is told
  // null, never handed an id for a card they were not sent.
  z.object({
    type: z.literal("spotlight.changed"),
    seq: z.number(),
    targetId: hexIdSchema.nullable(),
  }),
  z.object({
    type: z.literal("action.created"),
    seq: z.number(),
    action: actionSchema,
  }),
  z.object({
    type: z.literal("action.updated"),
    seq: z.number(),
    action: actionSchema,
  }),
  z.object({
    type: z.literal("action.deleted"),
    seq: z.number(),
    actionId: hexIdSchema,
  }),
  z.object({
    type: z.literal("roster.updated"),
    seq: z.number(),
    participant: participantSchema,
  }),

  z.object({
    type: z.literal("column.created"),
    seq: z.number(),
    column: columnSchema,
  }),
  z.object({
    type: z.literal("column.renamed"),
    seq: z.number(),
    column: columnSchema,
  }),
  // Facilitator-only view of a hide/reveal (carries the new hidden flag);
  // members instead receive column.deleted (hide) or column.created (reveal).
  z.object({
    type: z.literal("column.updated"),
    seq: z.number(),
    column: columnSchema,
  }),
  z.object({
    type: z.literal("column.deleted"),
    seq: z.number(),
    columnId: hexIdSchema,
  }),

  z.object({
    type: z.literal("kudo.created"),
    seq: z.number(),
    kudo: kudoSchema,
  }),
  z.object({
    type: z.literal("kudo.deleted"),
    seq: z.number(),
    kudoId: hexIdSchema,
  }),
  z.object({
    type: z.literal("retention.changed"),
    seq: z.number(),
    retentionAt: z.number().nullable(),
  }),
  z.object({
    type: z.literal("checkin.shuffled"),
    seq: z.number(),
    icebreakerId: icebreakerIdSchema,
  }),
  z.object({
    type: z.literal("checkin.question.changed"),
    seq: z.number(),
    icebreakerId: icebreakerIdSchema.nullable(),
  }),
  z.object({
    type: z.literal("agreements.changed"),
    seq: z.number(),
    text: z.string(),
  }),
  // Anonymous ROTI aggregate broadcast to everyone; individual scores never
  // leave the server (the caster learns only their own via roti.you).
  //
  // `average` is null for the entire life of the poll and is published exactly
  // ONCE, when the board leaves the closing phase (`released: true`). A running
  // mean re-broadcast per submission is differenceable: from the third
  // respondent on, n*avg(n) - (n-1)*avg(n-1) recovers an individual 1-5 score
  // exactly, and one-decimal rounding does not blur it at team scale. It stays
  // null on release when fewer than ROTI_MIN_ANONYMOUS people answered.
  z.object({
    type: z.literal("roti.aggregate"),
    seq: z.number(),
    count: z.number(),
    average: z.number().nullable(),
    released: z.boolean(),
  }),
  z.object({ type: z.literal("roti.you"), yourScore: rotiScoreSchema }),
  // The board was deleted (retention expiry or admin delete-now) — the client
  // shows a closing screen; the DO is about to be garbage-collected.
  z.object({ type: z.literal("board.deleted") }),

  z.object({
    type: z.literal("error"),
    code: z.enum([
      "BAD_MESSAGE",
      "NOT_JOINED",
      "BOARD_NOT_FOUND",
      "RATE_LIMIT",
      "CURSOR_BUDGET",
      // the requested name is already someone else's in this board
      "NAME_TAKEN",
    ]),
    message: z.string(),
  }),
]);
export type ServerEvent = z.infer<typeof serverEventSchema>;

export function parseClientCommand(raw: unknown): ClientCommand | null {
  if (typeof raw !== "string") return null;
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return null;
  }
  const result = clientCommandSchema.safeParse(json);
  return result.success ? result.data : null;
}

export function parseServerEvent(raw: unknown): ServerEvent | null {
  if (typeof raw !== "string") return null;
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return null;
  }
  const result = serverEventSchema.safeParse(json);
  return result.success ? result.data : null;
}
