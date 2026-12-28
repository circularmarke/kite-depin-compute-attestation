/**
 * Public entrypoint for the Kite DePIN compute attestation SDK.
 *
 * Re-exports the protocol's public API surface so consumers can import
 * everything from the package root:
 *
 * ```ts
 * import { DepinClient, evaluateSlashing } from "kite-depin-compute-attestation";
 * ```
 */

/** Hardware fingerprinting utilities used to attest edge device identity. */
export * from "./hardware-fingerprint";
/** Client for interacting with the x402 node staking and attestation endpoints. */
export * from "./depin-client";
/** Slashing evaluation logic for verifying node stake and compute commitments. */
export * from "./slashing-evaluator";
/** Capacity scheduling helpers for allocating edge AI compute jobs. */
export * from "./capacity-scheduler";
/** Proof-of-Physical-Compute (PoPC) challenge generation and verification. */
export * from "./popc-challenge";
/** Telemetry collection types and helpers for reporting node health. */
export * from "./telemetry-collector";
/** Streaming ledger primitives for recording attested compute sessions. */
export * from "./streaming-ledger";
