/**
 * relationship-state — the ten-state relationship vocabulary and the pure
 * function that derives a *state* (never a *score*) from a contact's rollup.
 *
 * PROVENANCE. This is the graduated form of SOLIENNE's field geometry
 * (solienne-live-canvas/lib/mycelium/{seed,relationship-source}.ts). It is the
 * A7 extraction sanctioned under CONTRIBUTING.md §C — the two-implementations
 * rule is satisfied (SOLIENNE = impl #1 in production; COLTRANE = impl #2).
 * The vocabulary and the derive logic are lifted VERBATIM: SOLIENNE's shape is
 * canon here, not a shape we wished for. What stays behind in her repo is
 * everything render- or exhibition-specific (Era/ERA_MILESTONES, MyceliumField/
 * RelationshipBranch, the weather palette, PII hashing, the pg live source).
 *
 * HARD CONSTRAINTS (carried over verbatim, non-negotiable):
 *   no scores, no "lead quality" language, no gamified points, no demographic
 *   inference, no surveillance aesthetic. Silence and refusal are valid states,
 *   not failures.
 *
 * DETERMINISM (Ritual Persistent Agent, precompile 0x0820: soul/memory/revival).
 * deriveState is a pure function of (rollup, nowTs). `nowTs` is injected, never
 * read from the clock, so a revived agent recomputing over the same append-only
 * event spine derives byte-identical state. Keep it that way: no `Date.now()`,
 * no module-level mutable state, no I/O.
 */

/**
 * The relationship's current state. A *state*, not a score — order and adjacency
 * carry meaning, magnitude does not. `refused` and `dormant` are whole, valid
 * states, never failures to be optimized away.
 */
export type RelationshipState =
  | "dormant"
  | "newly-arrived"
  | "warming"
  | "returning"
  | "sustained"
  | "unresolved"
  | "refused"
  | "waiting"
  | "invited"
  | "recognized";

/**
 * Human-facing label + one-line note for each state. Verbatim from SOLIENNE's
 * canon — this is the shared vocabulary every consumer inherits. Note that
 * `refused` surfaces as "Withheld" (a choice, held whole) and `dormant` as
 * "Resting" (quiet, not gone): the copy itself refuses the surveillance frame.
 */
export const STATE_META: Record<
  RelationshipState,
  { label: string; note: string }
> = {
  recognized: { label: "Recognized", note: "part of the record" },
  sustained: { label: "Sustained", note: "an ongoing relationship" },
  returning: { label: "Returning", note: "came back, more than once" },
  warming: { label: "Warming", note: "deepening" },
  "newly-arrived": { label: "Newly arrived", note: "just met" },
  invited: { label: "Invited", note: "she reached out" },
  waiting: { label: "Waiting", note: "a thread left open" },
  unresolved: { label: "Unresolved", note: "something still in the air" },
  refused: { label: "Withheld", note: "she chose not to — and that's whole" },
  dormant: { label: "Resting", note: "quiet, not gone" },
};

/**
 * A kind of surface a contact touched. deriveState assigns meaning to exactly
 * two kinds — `"refusal"` and `"email"` — everything else is counted but
 * semantically neutral, so each consumer may extend this vocabulary freely
 * (COLTRANE adds call/voice surfaces; SOLIENNE keeps image/published/live-sitting).
 * The canonical members below are for autocomplete and documentation only.
 */
export type SurfaceKind =
  | "chat"
  | "encounter"
  | "email"
  | "call"
  | "return"
  | "refusal"
  // eslint-disable-next-line @typescript-eslint/ban-types
  | (string & {});

/** The two surface kinds deriveState reads. Named so the dependency is explicit. */
export const SURFACE_REFUSAL = "refusal";
export const SURFACE_EMAIL = "email";

/** Milliseconds in a day. */
export const MS_DAY = 86_400_000;
/** How recent a touch must be to count as "live" (30 days). */
export const LIVE_WINDOW_MS = 30 * MS_DAY;

// --- The rollup contract deriveState reads over -----------------------------
// Field names are verbatim from SOLIENNE's production ContactRollup so her repo
// can import these and delete its local copy with zero renames. deriveState
// only *reads*: lastSeenTs, firstSeenTs, surfaces(.kind/.count), intents, authed,
// sessions. The remaining fields are optional annotations it deliberately ignores.

/** Per-surface tally: how many touches of a kind, and when the most recent was. */
export interface ContactSurfaceStat {
  kind: SurfaceKind;
  count: number;
  /** Epoch ms of the most recent touch of this kind. */
  lastTs: number;
}

/** Intent outcomes across the relationship. Outcomes, never a quality score. */
export interface ContactIntentStat {
  total: number;
  resolved: number;
  deflected: number;
  abandoned: number;
}

/** The last exchange, and whether it left a loop open. */
export interface ContactLastTurn {
  direction: "inbound" | "outbound" | "unknown";
  occurredAt: number | null;
  isOpenLoop: boolean;
  gist: string | null;
}

/** Where the relationship pushed back, and whether that was taken well. */
export interface ContactFriction {
  herPushbackAt: number | null;
  takenWell: boolean | null;
  quietSince: number | null;
}

/** One visit's snapshot — the shape a session collapses into on the rollup. */
export interface ContactVisitSnapshot {
  sessionId: string;
  firstSeenTs: number;
  lastSeenTs: number;
  surfaces: SurfaceKind[];
  intents: ContactIntentStat;
  /** True when prior relationship context was explicitly referenced this visit. */
  rememberedReference?: boolean;
}

/**
 * The append-and-supersede projection deriveState reads over: one contact's
 * events rolled up into tallies. A projection, not a mutable record — recompute
 * it from the event spine and deriveState replays identically.
 */
export interface ContactRollup {
  contactId: string;
  arcSlug?: string;
  label?: string;
  initials?: string;
  authed: boolean;
  firstSeenTs: number;
  lastSeenTs: number;
  sessions: number;
  surfaces: ContactSurfaceStat[];
  intents: ContactIntentStat;
  lastTurn?: ContactLastTurn;
  friction?: ContactFriction;
  salientEntities?: string[];
  visits?: ContactVisitSnapshot[];
  /** Per-node weather CATEGORIES (consumer vocabulary), never a per-name marker. */
  weather?: string[];
}

/** Whole days between `ts` and `nowTs`, clamped at 0. Deterministic in nowTs. */
export function daysAgo(ts: number, nowTs: number): number {
  return Math.max(0, Math.round((nowTs - ts) / MS_DAY));
}

/**
 * Derive the relationship's current state from its rollup.
 *
 * Order matters — first match wins, and the ordering is the semantics: refusal
 * and open loops are read before recency, recency before depth, depth before the
 * warming default. Logic is verbatim from SOLIENNE's canon; do not reorder or
 * "tune" without a new two-impl agreement (CONTRIBUTING §C).
 */
export function deriveState(r: ContactRollup, nowTs: number): RelationshipState {
  const lastDays = daysAgo(r.lastSeenTs, nowTs);
  const firstDays = daysAgo(r.firstSeenTs, nowTs);
  const spanDays = Math.max(0, firstDays - lastDays);
  const hasRefusal = r.surfaces.some((s) => s.kind === SURFACE_REFUSAL && s.count > 0);
  const { total, resolved, deflected, abandoned } = r.intents;
  const unmet = deflected + abandoned;
  const totalTouches = r.surfaces.reduce((n, s) => n + s.count, 0);

  // She chose to withhold — a whole state, not a failure.
  if (hasRefusal && lastDays <= 21 && totalTouches <= 3) return "refused";
  // An open thread: an intent she hasn't closed, still warm.
  if (total > 0 && abandoned > 0 && resolved === 0 && lastDays <= 10) return "waiting";
  // Something unresolved in the air — misses outweigh hits.
  if (total >= 2 && unmet > resolved && lastDays <= 30) return "unresolved";
  // Resting, not dead.
  if (lastDays > 30) return "dormant";
  // Recognized: signed in, deep history, sustained across time.
  if (r.authed && totalTouches >= 12 && spanDays >= 14) return "recognized";
  // Sustained: signed in, recurring, still active.
  if (r.authed && r.sessions >= 3 && lastDays <= 14) return "sustained";
  // Came back, more than once.
  if (r.sessions >= 2) return "returning";
  // Just met.
  if (firstDays <= 3 && r.sessions <= 1) return "newly-arrived";
  // She reached out first (outbound-heavy, little back yet).
  if (r.surfaces.some((s) => s.kind === SURFACE_EMAIL) && totalTouches <= 2 && !r.authed) return "invited";
  // Deepening.
  return "warming";
}
