/**
 * Behavior-pinning contract for deriveState. These cases are ported from
 * SOLIENNE's production test (solienne-live-canvas/scripts/
 * mycelium-relationship-genome-contract.test.ts) — the three she pins there,
 * extended to cover all ten states so the graduated primitive can never drift
 * from her canon without a failing test. If you must change deriveState, you
 * need a new two-impl agreement (CONTRIBUTING §C), not a green rewrite here.
 *
 * Run:  npx tsx src/relationship-state.test.ts
 */

import assert from "node:assert/strict";
import {
  deriveState,
  daysAgo,
  MS_DAY,
  type ContactRollup,
  type RelationshipState,
} from "./relationship-state";

// Fixed clock — identical to SOLIENNE's contract test, so shared cases match.
const nowTs = Date.parse("2026-06-04T20:00:00Z");
const day = MS_DAY;

function mk(overrides: Partial<ContactRollup> = {}): ContactRollup {
  return {
    contactId: "rg_state_x",
    label: "State probe",
    authed: false,
    firstSeenTs: nowTs - 10 * day,
    lastSeenTs: nowTs - 1 * day,
    sessions: 1,
    surfaces: [{ kind: "encounter", count: 2, lastTs: nowTs - 1 * day }],
    intents: { total: 2, resolved: 2, deflected: 0, abandoned: 0 },
    ...overrides,
  };
}

const stateOf = (r: ContactRollup): RelationshipState => deriveState(r, nowTs);

let passed = 0;
function check(name: string, got: RelationshipState, want: RelationshipState) {
  assert.equal(got, want, `${name}: expected "${want}", got "${got}"`);
  passed++;
}

// --- daysAgo is deterministic in nowTs (Ritual 0x0820 replay-safety) ---------
assert.equal(daysAgo(nowTs - 5 * day, nowTs), 5, "daysAgo counts whole days");
assert.equal(daysAgo(nowTs + 5 * day, nowTs), 0, "daysAgo clamps future to 0");
passed += 2;

// --- The three SOLIENNE pins (must match her production test verbatim) --------
check("sessions:2 ⇒ returning", stateOf(mk({ sessions: 2 })), "returning");
check(
  "authed + sessions:3 + recent ⇒ sustained",
  stateOf(mk({ authed: true, sessions: 3 })),
  "sustained",
);
check(
  "first seen yesterday ⇒ newly-arrived",
  stateOf(mk({ firstSeenTs: nowTs - 1 * day })),
  "newly-arrived",
);

// --- Full ten-state coverage (order matters — first match wins) ---------------
check("default probe ⇒ warming", stateOf(mk()), "warming");

check(
  "recent refusal, few touches ⇒ refused",
  stateOf(
    mk({
      surfaces: [{ kind: "refusal", count: 1, lastTs: nowTs - 1 * day }],
      intents: { total: 0, resolved: 0, deflected: 0, abandoned: 0 },
    }),
  ),
  "refused",
);

check(
  "open intent, nothing resolved ⇒ waiting",
  stateOf(mk({ intents: { total: 1, resolved: 0, deflected: 0, abandoned: 1 } })),
  "waiting",
);

check(
  "misses outweigh hits ⇒ unresolved",
  stateOf(mk({ intents: { total: 2, resolved: 0, deflected: 2, abandoned: 0 } })),
  "unresolved",
);

check(
  "quiet > 30 days ⇒ dormant",
  stateOf(mk({ firstSeenTs: nowTs - 50 * day, lastSeenTs: nowTs - 40 * day })),
  "dormant",
);

check(
  "authed, deep history, sustained span ⇒ recognized",
  stateOf(
    mk({
      authed: true,
      firstSeenTs: nowTs - 30 * day,
      surfaces: [{ kind: "chat", count: 12, lastTs: nowTs - 1 * day }],
    }),
  ),
  "recognized",
);

check(
  "cold email, unauthed, few touches ⇒ invited",
  stateOf(
    mk({
      surfaces: [{ kind: "email", count: 1, lastTs: nowTs - 1 * day }],
    }),
  ),
  "invited",
);

// eslint-disable-next-line no-console
console.log(`relationship-state contract: ${passed} assertions passed`);
