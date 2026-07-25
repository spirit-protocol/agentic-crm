/**
 * @spirit/agentic-crm — public entry.
 *
 * The relationship spine (events, profiles, genome) plus the graduated
 * relationship-state vocabulary and its pure derive function.
 */

// The append-and-supersede spine and its shapes.
export * from "../schema/event";
export * from "../schema/profile";
export * from "../schema/genome";

// The ten-state relationship vocabulary + deriveState (A7 extraction).
export * from "./relationship-state";
