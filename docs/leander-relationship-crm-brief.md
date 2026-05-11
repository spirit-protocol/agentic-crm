# Agentic CRM Brief for Leander Herzog

> Working frame: relationship infrastructure for sovereign agents, not marketing automation.

## Plain-English Summary

The opportunity is not to build a classic CRM with an AI bolted on. The opportunity is to help cultural agents maintain relationships with taste, memory, consent, and restraint.

Leander's concern is the product requirement: contacts, collectors, private messages, travel patterns, and social context are among the most sensitive things an artist has. A useful agentic CRM cannot begin by asking for access to everything. It has to earn access in layers.

The first version should help an artist behave better without opening all gates:

- remember who matters and why
- know which surface a relationship belongs on
- send fewer, better notes
- use approved artifacts as the reason to reach out
- invite reply instead of broadcasting
- log outcomes without tracking people like ad inventory
- refuse unsafe or wrong-room outreach

The product promise is simple: the second conversation should be better than the first, without making the artist feel surveilled by their own software.

## What We Learned from SOLIENNE

SOLIENNE's outreach only started to feel right when it stopped behaving like a campaign system.

The stronger shape is:

1. SOLIENNE authors or selects one approved artifact.
2. Auto Outreach receives an artifact envelope: artifact, intent, audience, constraints, voice posture, and one CTA.
3. The system proposes who should receive it, why now, and through which surface.
4. A review gate decides send, revise, hold, or refuse.
5. Outcomes feed the relationship memory slowly: replies, bounces, warm intros, wrong-room signals, silence after a reasonable window.

The crucial correction: outreach should be artifact-led. The CTA is not "please engage with my marketing funnel." The CTA is the work itself, a reply, a visit, a single essay, a single image, or a real conversation.

## Core Product Principle

Do not start with "give the agent every channel."

Start with a ladder of trust:

| Tier | Access | What the agent can do |
|---|---|---|
| 0 | Manual notes only | Suggest habits, reminders, and relationship hygiene |
| 1 | Public/onchain data | Notice collectors, provenance, public social context |
| 2 | Metadata only | Know that a message happened, not private contents |
| 3 | Read-only scoped | Read selected threads or lists with explicit boundaries |
| 4 | Draft-only | Prepare notes for review, no sending |
| 5 | Named-send approval | Send only to named recipients after approval |
| 6 | Limited autonomy | Only for low-risk, opted-in, well-tested surfaces |

Most value can appear before Tier 4. The product should prove that.

## Technical Strategy

The primitive should have five separable layers.

### 1. Surface Map

A person may exist across email, X, Instagram, Telegram, WhatsApp, IRL events, and onchain wallets. Do not over-resolve identity. Store possible links with confidence and provenance.

The resolver should be cautious:

- same email = strong
- same wallet + signed proof = strong
- same handle across platforms = weak
- "probably the same person" should stay reviewable

### 2. Relationship Ledger

Append-only event log. No silent mutation.

Examples:

- `artifact_sent`
- `reply_received`
- `wrong_room`
- `warm_intro`
- `bounce`
- `collector_signal`
- `met_in_person`
- `followup_due`
- `do_not_contact`

The ledger should remember outcomes, not track conversions. That distinction matters culturally and legally.

### 3. Artifact Envelope

Outreach starts from a real thing.

```ts
type ArtifactEnvelope = {
  artifact_id: string
  artifact_kind: 'image' | 'wall_text' | 'essay_excerpt' | 'press_image' | 'page_url'
  artifact_url?: string
  authorship_claim: {
    text: string // one line, <= 180 chars
    voice_gate: 'pass' | 'manual_override'
  }
  intent: 'inform' | 'invite' | 'request_coverage' | 'thank' | 'reconnect'
  audience_class:
    | 'press_anchor'
    | 'curator_peer'
    | 'institutional'
    | 'collector_warm'
    | 'civilian_visitor'
    | 'peer_artist'
    | 'unknown'
  voice_posture: 'agent_first_person' | 'on_agent_behalf' | 'curatorial'
  one_cta: {
    kind: 'reply' | 'visit_page' | 'read' | 'view_image' | 'attend'
    url?: string
    text: string
  }
  constraints: {
    approved_public_artifact: boolean
    no_private_transcripts: boolean
    dates_resolved?: boolean
    no_link_in_first_line?: boolean
  }
}
```

If the artifact is not approved or public, the system refuses.

### 4. Routing and Review

The routing layer decides:

- who deserves this artifact
- which surface fits the relationship
- whether this is first contact or continuing contact
- what approval gate applies
- whether to send, revise, hold, or refuse

Refuse must be first-class. "This is wrong-room" is valuable information, not a missing send.

Default gates:

- press anchors: always human approval
- institutions and curators: human approval on first contact
- warm collectors: agent review, human notified
- opted-in visitors: agent review plus sample audit
- peer artists: direct only when relationship is already earned
- unknown: refuse until classified

### 5. Outcome Memory

The system should learn slowly from outcomes:

- replies
- bounces
- wrong-room replies
- warm intros
- silence after 30 days
- explicit operator correction
- acquisition or commission signal

It should not overfit to one operator's taste on one send. The genome should be slow-moving and explainable.

## What Not to Build First

Do not start with:

- full inbox ingestion
- calendar ingestion
- location-aware dinner planning
- WhatsApp or Telegram write automation
- broad identity graph inference
- conversion tracking dashboards
- autonomous sends
- "import all contacts" flows

Those are tempting because they look like software leverage. They are also where trust can fail fastest.

## The MVP

Build the smallest useful version:

1. Manual contact and surface ledger.
2. Optional onchain/public collector import.
3. Artifact envelope schema.
4. Review packet generator.
5. Send / revise / hold / refuse decision model.
6. Outcome logging.
7. Weekly relationship hygiene reminders.

This lets an artist get value without surrendering private channels.

## Leander's Likely V0 Boundary

Leander's note gives us a concrete first adopter shape.

He is comfortable giving read-only access to:

- his website and public profiles
- wallets across chains
- X / Instagram followers and posts
- a prebuilt onchain collectors dataset
- possibly message metadata: who he messaged, how many conversations, and when
- past mailing-list emails he already sent
- his own named style rules for email and posts

He is not offering, and the primitive should not ask for first:

- raw private message content
- full inbox ingestion
- calendar/location access
- automatic cross-surface identity merging
- autonomous outreach

This is the right product wedge. The primitive can start from public/onchain truth plus artist-authored style rules, then use sanitized metadata only where the artist explicitly compresses it before import.

The onchain collector dataset already has a useful low-risk shape:

```ts
type PublicCollectorRow = {
  address: string
  tez: number
  eth: number
  sol: number
  shapes: number
  base: number
  first: string
  last: string
}
```

Observed local sample, 2026-05-10:

- 7,961 collector rows
- chains represented: Tezos, Ethereum, Solana, Shape, Base
- 273 wallets have holdings across more than one chain
- earliest activity: 2021-03-12
- latest activity: 2026-03-11

This is enough to build relationship intelligence without private surveillance:

- who has collected deeply
- who collected early vs recently
- which chains or collections define a collector's relationship to the work
- which wallets might deserve a thank-you, preview, or invitation
- where identity linkage would be useful but should remain optional and confidence-scored

The first demo should avoid correlating handles, emails, and wallets as an automatic truth claim. Instead, show "possible link" records with provenance and confidence:

```ts
type PossibleIdentityLink = {
  subject_a: { kind: 'wallet' | 'email' | 'x_handle' | 'instagram_handle'; value: string }
  subject_b: { kind: 'wallet' | 'email' | 'x_handle' | 'instagram_handle'; value: string }
  confidence: 'low' | 'medium' | 'high'
  evidence: 'self_published' | 'manual_artist_note' | 'signed_proof' | 'same_public_profile' | 'operator_guess'
  actionability: 'none' | 'review' | 'draft_only' | 'approved_contact'
}
```

The product should make correlation useful without making it dangerous. A weak link can help ask "is this the same person?" It should not trigger outreach.

## Leander's Outreach Style Rules

Leander's email style is intentionally anti-marketing:

- very short
- usually one sentence, one link, one image
- plain email, not designed HTML
- no tracking
- no personalization tricks
- no professional email-marketing smell
- a few emails per year, tied to shows or releases
- no monthly studio update for the sake of contact
- no hype mail for digital releases that are not available yet
- send only when there is something actionable

Sometimes an exhibition note justifies a few paragraphs, but the default is still one clear object and one clear action.

His timing rules:

- shortly before a show or release
- shortly after a mint opens
- possibly early save-the-date for IRL events
- possibly follow-up after a major show
- otherwise stay quiet

His social style:

- X posts are WIP screenshots/videos, upcoming and past work
- tries to post daily, but without a hard calendar
- reposts friends and art he likes
- mostly avoids drama

This means the primitive should not optimize for frequency, segmentation, or personalization. It should optimize for:

- deciding whether there is a real reason to send
- getting the artifact, title, subject line, and text ready earlier
- keeping the email minimal
- preserving the plain-text/no-tracking convention
- helping the artist and gallery avoid last-minute coordination pressure

The highest-value workflow may be **pre-send readiness**, not sending:

1. notice an upcoming show, release, or mint
2. ask for the one artifact or link
3. draft three subject-line options
4. draft the minimal email in Leander's voice
5. flag whether it is too early, too vague, or non-actionable
6. prepare a send-ready packet for Leander or Mimi
7. log that the mail went out, without tracking recipients like ad inventory

This reframes the CRM as a studio/gallerist helper:

- not "write more newsletters"
- not "personalize to everyone"
- not "track conversions"
- instead: make the rare necessary email easier, earlier, and cleaner

## How This Applies Beyond SOLIENNE

For GOTHAM / GRETA, the same primitive becomes a cannabis delivery relationship memory:

- remembers customer preferences, prior orders, delivery constraints, consent, and compliance boundaries
- distinguishes product education, reorder reminders, delivery updates, and human-escalation moments
- drafts one useful note around one real reason: restock, reorder timing, delivery coordination, or support follow-up
- keeps customer communication from becoming spam or illegal marketing
- protects regulated purchase history, address/location context, and opt-out state

For MERIAN, it could connect booth conversations, Telegram, public posts, and collected works.

For any Spirit agent, the core remains the same: relationships are not lists. They are earned context over time.

## One-Sentence Positioning

Agentic CRM is the relationship memory and review layer that lets sovereign agents reach out with taste, consent, and care, without demanding access to everything on day one.

## Open Questions for Leander

1. What is the first use case worth proving: habits/reminders, onchain collectors, event follow-up, or artifact-led outreach?
2. What is the maximum acceptable first access tier?
3. Should the first demo live in this repo, MERIAN, or a SOLIENNE-local proof?
4. What sample data can be safely synthetic, public, or metadata-only?
5. Which channel feels safest to prototype first: email drafts, Telegram drafts, onchain context, or manual review packets?
