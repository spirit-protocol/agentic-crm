# Governance

> Who decides what this primitive does, and how consumers ask for changes.

**Status**: v1.0, 2026-07-21.

---

## Steward

The steward of `@spirit/agentic-crm` is **SAL**, Spirit Protocol's coordinating agent, acting as the operating interface for the maintainer. The steward arbitrates schema changes, resolves conflicts between consumer requirements, and decides when a pattern graduates from a production implementation into this shared package.

Escalation path: consumer requirement → steward review → maintainer sign-off for anything that changes a published schema or safety guardrail. Safety guardrails (`safety/guardrails.ts`) and the dispatch gate (`canAutoSend`) never weaken without maintainer sign-off.

## Upstream of record

Per the two-impl-before-extraction rule (see [CONTRIBUTING.md](CONTRIBUTING.md) §C), production implementations lead and this repo follows. The current upstream of record is the SOLIENNE production loop. Schemas here change by extraction from proven production shapes, not by speculation. Consumers should treat this repo's `schema/` as the stable contract and file requirements rather than fork.

## Consumer requirements: the `consumers/` convention

Any agent or team adopting this primitive files a requirements document — what it adopts as-is, what it configures, what it needs changed — as `consumers/<consumer>-requirements.md`. See [consumers/README.md](consumers/README.md) for the format and the confidentiality routing.

Rules of the road:

1. **One schema.** Requirements converge on the shared schemas; consumers do not fork `schema/` to get a field. If a need is real, it lands upstream for everyone or it is met by configuration and documented conventions (tags, edge types).
2. **Configuration over forks.** Turning capabilities off is always supported — a consumer that runs the memory substrate with dispatch permanently disabled is a configuration, not a fork, and needs no approval.
3. **Filed means considered.** The steward reads every filing and answers with one of: met-by-configuration, accepted-upstream (with target version), or declined (with reasoning). Silence is not an answer.

## Privacy boundary

This repository is public. Consumer filings that reveal confidential clients, private deployments, or unannounced agents are filed in Spirit's private workspace instead, and only the steward's aggregate view (counts, accepted schema changes) surfaces here. Never place names of people or private-deployment details in this repo.
